"""
AGB-HR-SYSTEM: система для сотрудников на испытательном сроке.
Админ создаёт пользователей и задачи; пользователь сдаёт отчёты (текст + скриншоты + статус).
"""
import os
import re
from datetime import datetime, date, timedelta
from io import BytesIO
from flask import Flask, request, jsonify, send_from_directory, send_file
from flask_cors import CORS
from flask_login import LoginManager, current_user, login_required
from flask_wtf.csrf import CSRFProtect
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash

from config import Config
from models import db, User, Task, WorkReport, ReportFile
from auth import auth_bp, admin_required
from utils.logger import logger

app = Flask(__name__)
app.config.from_object(Config)
db.init_app(app)
CORS(app, supports_credentials=True, origins=app.config.get('CORS_ORIGINS', ['http://localhost:3000']))
csrf = CSRFProtect(app)
csrf.exempt(auth_bp)

login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'auth.login'
login_manager.login_message = 'Войдите в систему.'
login_manager.session_protection = 'strong'


@login_manager.user_loader
def load_user(user_id):
    return db.session.get(User, int(user_id))


@login_manager.unauthorized_handler
def unauthorized():
    if request.path.startswith('/api/'):
        return jsonify({'error': 'Требуется авторизация', 'requires_auth': True}), 401
    from flask import redirect, url_for
    return redirect(url_for('auth.login'))


app.register_blueprint(auth_bp)

UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'uploads', 'reports')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


# ——— Пользователи (админ создаёт и просматривает) ———
@app.route('/api/users', methods=['GET'])
@login_required
def list_users():
    if not current_user.is_admin():
        return jsonify({'error': 'Доступ только для администратора'}), 403
    deleted = request.args.get('deleted') == '1'
    users = User.query.filter_by(is_active=not deleted).all()
    users.sort(key=lambda u: (0 if u.role == 'admin' else 1, (u.full_name or '').lower()))
    return jsonify([u.to_dict() for u in users])


@app.route('/api/users', methods=['POST'])
@admin_required
@csrf.exempt
def create_user():
    data = request.get_json() or {}
    logger.info('create_user: запрос от admin id=%s, ключи=%s', current_user.id, list(data.keys()))
    if not data or not all(k in data for k in ('username', 'password', 'fullName')):
        logger.warning('create_user: не хватает полей (нужны username, password, fullName)')
        return jsonify({'error': 'Нужны поля: username, password, fullName'}), 400
    username = (data.get('username') or '').strip()
    full_name = (data.get('fullName') or '').strip()
    password = data.get('password') or ''
    email_raw = (data.get('email') or '').strip()
    if not username:
        logger.warning('create_user: пустой username')
        return jsonify({'error': 'Укажите логин'}), 400
    if not full_name:
        logger.warning('create_user: пустое fullName')
        return jsonify({'error': 'Укажите полное имя'}), 400
    if len(password) < 8:
        logger.warning('create_user: пароль короче 8 символов')
        return jsonify({'error': 'Пароль не менее 8 символов'}), 400
    if User.query.filter_by(username=username).first():
        logger.warning('create_user: логин уже занят: %s', username)
        return jsonify({'error': 'Пользователь с таким логином уже есть'}), 400
    email = None
    if email_raw:
        if not re.match(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$', email_raw):
            logger.warning('create_user: неверный формат email: %s', email_raw)
            return jsonify({'error': 'Неверный формат email'}), 400
        if User.query.filter_by(email=email_raw).first():
            logger.warning('create_user: email уже занят: %s', email_raw)
            return jsonify({'error': 'Пользователь с таким email уже есть'}), 400
        email = email_raw
    role = (data.get('role') or 'user').strip()
    if role not in ('admin', 'user'):
        role = 'user'
    employment_start_date = None
    probation_end_date = None
    if data.get('employmentStartDate'):
        try:
            employment_start_date = datetime.strptime(data['employmentStartDate'][:10], '%Y-%m-%d').date()
        except (ValueError, TypeError):
            pass
    if data.get('probationEndDate'):
        try:
            probation_end_date = datetime.strptime(data['probationEndDate'][:10], '%Y-%m-%d').date()
        except (ValueError, TypeError):
            pass
    if employment_start_date and not probation_end_date and data.get('probationDurationMonths'):
        try:
            from calendar import monthrange
            months = int(data['probationDurationMonths'])
            if 1 <= months <= 24:
                y, m, d = employment_start_date.year, employment_start_date.month, employment_start_date.day
                m += months
                while m > 12:
                    m -= 12
                    y += 1
                _, maxday = monthrange(y, m)
                probation_end_date = date(y, m, min(d, maxday))
        except (ValueError, TypeError):
            pass
    try:
        user = User(
            username=username,
            email=email,
            password_hash=generate_password_hash(password),
            full_name=full_name,
            role=role,
            employment_start_date=employment_start_date,
            probation_end_date=probation_end_date,
        )
        db.session.add(user)
        db.session.commit()
        logger.info('create_user: создан user id=%s username=%s', user.id, user.username)
        return jsonify(user.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        logger.exception('create_user: ошибка при создании пользователя: %s', e)
        return jsonify({'error': 'Ошибка сохранения. Проверьте логи сервера.'}), 500


@app.route('/api/users/<int:user_id>', methods=['PUT'])
@admin_required
@csrf.exempt
def update_user(user_id):
    user = User.query.get_or_404(user_id)
    data = request.get_json() or {}
    logger.info('update_user: user_id=%s, ключи=%s', user_id, list(data.keys()))
    if 'username' in data:
        uname = (data.get('username') or '').strip()
        if uname:
            if not re.match(r'^[a-zA-Z0-9_@.-]+$', uname):
                return jsonify({'error': 'Логин содержит недопустимые символы'}), 400
            other = User.query.filter_by(username=uname).first()
            if other and other.id != user.id:
                return jsonify({'error': 'Пользователь с таким логином уже есть'}), 400
            user.username = uname
    if data.get('fullName'):
        user.full_name = (data['fullName'] or '').strip() or user.full_name
    if 'role' in data and data['role'] in ('admin', 'user'):
        user.role = data['role']
    if 'email' in data:
        email_val = (data.get('email') or '').strip()
        if email_val:
            if not re.match(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$', email_val):
                logger.warning('update_user: неверный формат email: %s', email_val)
                return jsonify({'error': 'Неверный формат email'}), 400
            other = User.query.filter_by(email=email_val).first()
            if other and other.id != user.id:
                logger.warning('update_user: email уже занят: %s', email_val)
                return jsonify({'error': 'Пользователь с таким email уже есть'}), 400
            user.email = email_val
            logger.info('update_user: установлен email для user_id=%s', user_id)
        else:
            user.email = None
    if data.get('isActive') is not None:
        user.is_active = bool(data['isActive'])
    if data.get('probationPassed') is not None:
        user.probation_passed = bool(data['probationPassed'])
        if user.probation_passed:
            user.probation_failed_at = None
            user.probation_comment = None
        elif data.get('probationComment') is not None:
            user.probation_failed_at = datetime.utcnow()
            user.probation_comment = (data.get('probationComment') or '').strip() or None
    if data.get('password'):
        if len(data['password']) >= 8:
            user.password_hash = generate_password_hash(data['password'])
    if 'employmentStartDate' in data:
        if data.get('employmentStartDate'):
            try:
                user.employment_start_date = datetime.strptime(data['employmentStartDate'][:10], '%Y-%m-%d').date()
            except (ValueError, TypeError):
                user.employment_start_date = None
        else:
            user.employment_start_date = None
    if 'probationEndDate' in data:
        if data.get('probationEndDate'):
            try:
                user.probation_end_date = datetime.strptime(data['probationEndDate'][:10], '%Y-%m-%d').date()
            except (ValueError, TypeError):
                user.probation_end_date = None
        else:
            user.probation_end_date = None
    if data.get('probationDurationMonths') and user.employment_start_date and not data.get('probationEndDate'):
        try:
            from calendar import monthrange
            months = int(data['probationDurationMonths'])
            if 1 <= months <= 24:
                y, m, d = user.employment_start_date.year, user.employment_start_date.month, user.employment_start_date.day
                m += months
                while m > 12:
                    m -= 12
                    y += 1
                _, maxday = monthrange(y, m)
                user.probation_end_date = date(y, m, min(d, maxday))
        except (ValueError, TypeError):
            pass
    try:
        db.session.commit()
        return jsonify(user.to_dict())
    except Exception as e:
        db.session.rollback()
        logger.exception('update_user: ошибка: %s', e)
        return jsonify({'error': 'Ошибка сохранения'}), 500


@app.route('/api/users/candidates', methods=['GET'])
@admin_required
def list_candidates():
    """Кандидаты на выбывание: пользователи (не админы), отсортированы по сумме баллов по задачам (сначала с наименьшим баллом)."""
    users = User.query.filter_by(role='user', is_active=True).all()
    result = []
    for u in users:
        total = 0
        count = 0
        for t in u.assigned_tasks:
            if t.admin_rating is not None:
                total += t.admin_rating
                count += 1
        result.append({
            'userId': u.id,
            'fullName': u.full_name,
            'username': u.username,
            'totalStars': total,
            'tasksRatedCount': count,
            'tasksTotalCount': len(u.assigned_tasks),
            'probationPassed': u.probation_passed,
            'probationFailedAt': u.probation_failed_at.isoformat() if u.probation_failed_at else None,
            'probationComment': u.probation_comment or '',
            'employmentStartDate': u.employment_start_date.isoformat() if u.employment_start_date else None,
            'probationEndDate': u.probation_end_date.isoformat() if u.probation_end_date else None,
        })
    result.sort(key=lambda x: (x['totalStars'], -x['tasksRatedCount']))
    return jsonify(result)


@app.route('/api/candidates/not-passed/export', methods=['GET'])
@admin_required
def export_not_passed_word():
    """Экспорт списка кандидатов «Не прошёл» в Word: задача, выполнение, комментарий проверяющего."""
    try:
        from docx import Document
        from docx.shared import Pt
    except ImportError:
        return jsonify({'error': 'Модуль python-docx не установлен'}), 500
    users = User.query.filter_by(role='user', is_active=True).filter(User.probation_failed_at.isnot(None)).all()
    doc = Document()
    doc.add_heading('Кандидаты, не прошедшие испытательный срок', 0)
    for u in users:
        doc.add_heading(f'{u.full_name} ({u.username})', level=1)
        doc.add_paragraph()
        p = doc.add_paragraph()
        p.add_run('Комментарий проверяющего (почему не прошёл): ').bold = True
        doc.add_paragraph(u.probation_comment or '—')
        doc.add_paragraph()
        for t in u.assigned_tasks:
            p = doc.add_paragraph()
            p.add_run('Задача: ').bold = True
            p.add_run(t.title or '—')
            doc.add_paragraph(f'Срок: {(t.due_date.strftime("%d.%m.%Y") if t.due_date else "—")}')
            for r in t.reports:
                doc.add_paragraph(f'Отчёт ({r.created_at.strftime("%d.%m.%Y %H:%M") if r.created_at else ""}):')
                doc.add_paragraph(r.report_text or '—')
                status_label = {'completed': 'Выполнил', 'not_completed': 'Не выполнил', 'in_progress': 'В процессе'}.get(r.status, r.status)
                doc.add_paragraph(f'Статус: {status_label}')
                if t.admin_comment:
                    pp = doc.add_paragraph()
                    pp.add_run('Комментарий проверяющего по задаче: ').bold = True
                    doc.add_paragraph(t.admin_comment)
            if t.reports:
                doc.add_paragraph()
        doc.add_paragraph('—' * 30)
    buffer = BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    return send_file(
        buffer,
        as_attachment=True,
        download_name='candidates_not_passed.docx',
        mimetype='application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    )


def _build_candidate_doc(u, heading_title=None):
    """Формирует Word-документ по одному кандидату (задачи, отчёты, комментарии)."""
    from docx import Document
    doc = Document()
    if heading_title:
        doc.add_heading(heading_title, 0)
    doc.add_heading(f'{u.full_name} ({u.username})', level=1)
    if u.employment_start_date or u.probation_end_date:
        p = doc.add_paragraph()
        p.add_run('Дата приёма: ').bold = True
        p.add_run(u.employment_start_date.strftime('%d.%m.%Y') if u.employment_start_date else '—')
        p.add_run('  |  Окончание испытательного срока: ')
        p.add_run(u.probation_end_date.strftime('%d.%m.%Y') if u.probation_end_date else '—')
    if u.probation_failed_at:
        doc.add_paragraph()
        pp = doc.add_paragraph()
        pp.add_run('Комментарий проверяющего (почему не прошёл): ').bold = True
        doc.add_paragraph(u.probation_comment or '—')
    doc.add_paragraph()
    for t in u.assigned_tasks:
        p = doc.add_paragraph()
        p.add_run('Задача: ').bold = True
        p.add_run(t.title or '—')
        doc.add_paragraph(f'Срок: {(t.due_date.strftime("%d.%m.%Y") if t.due_date else "—")}')
        for r in t.reports:
            doc.add_paragraph(f'Отчёт ({r.created_at.strftime("%d.%m.%Y %H:%M") if r.created_at else ""}):')
            doc.add_paragraph(r.report_text or '—')
            status_label = {'completed': 'Выполнил', 'not_completed': 'Не выполнил', 'in_progress': 'В процессе'}.get(r.status, r.status)
            doc.add_paragraph(f'Статус: {status_label}')
            if t.admin_comment:
                pp = doc.add_paragraph()
                pp.add_run('Комментарий проверяющего по задаче: ').bold = True
                doc.add_paragraph(t.admin_comment)
        if t.reports:
            doc.add_paragraph()
    return doc


@app.route('/api/candidates/<int:user_id>/export', methods=['GET'])
@admin_required
def export_candidate_word(user_id):
    """Экспорт отчёта по одному кандидату в Word."""
    try:
        from docx import Document
    except ImportError:
        return jsonify({'error': 'Модуль python-docx не установлен'}), 500
    user = User.query.get_or_404(user_id)
    if user.role != 'user' or not user.is_active:
        return jsonify({'error': 'Пользователь не найден или не является кандидатом'}), 404
    doc = _build_candidate_doc(user, heading_title='Отчёт по кандидату')
    buffer = BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    safe_name = re.sub(r'[^\w\s-]', '', (user.full_name or user.username or 'candidate'))[:50]
    return send_file(
        buffer,
        as_attachment=True,
        download_name=f'candidate_{safe_name}_{user_id}.docx',
        mimetype='application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    )


@app.route('/api/users/<int:user_id>', methods=['DELETE'])
@admin_required
@csrf.exempt
def delete_user(user_id):
    user = User.query.get_or_404(user_id)
    if user.id == current_user.id:
        return jsonify({'error': 'Нельзя удалить себя'}), 400
    user.is_active = False
    db.session.commit()
    logger.info('delete_user: пользователь id=%s переведён в корзину', user_id)
    return jsonify({'message': 'Пользователь перемещён в корзину'}), 200


@app.route('/api/users/trash', methods=['DELETE'])
@admin_required
@csrf.exempt
def empty_trash():
    """Окончательное удаление всех пользователей из корзины."""
    deleted = User.query.filter_by(is_active=False).delete()
    db.session.commit()
    logger.info('empty_trash: удалено пользователей: %s', deleted)
    return jsonify({'message': 'Корзина очищена', 'count': deleted}), 200


# ——— Задачи (админ создаёт и назначает, пользователь видит свои) ———
@app.route('/api/tasks', methods=['GET'])
@login_required
def list_tasks():
    if current_user.is_admin():
        tasks = Task.query.order_by(Task.created_at.desc()).all()
    else:
        tasks = Task.query.filter_by(assignee_id=current_user.id).order_by(Task.created_at.desc()).all()
    return jsonify([t.to_dict() for t in tasks])


@app.route('/api/tasks', methods=['POST'])
@admin_required
@csrf.exempt
def create_task():
    data = request.get_json()
    if not data or not all(k in data for k in ('title', 'description', 'assigneeId', 'setDate', 'dueDate')):
        return jsonify({'error': 'Нужны: title, description, assigneeId, setDate, dueDate'}), 400
    try:
        set_date = datetime.fromisoformat(data['setDate'].replace('Z', '+00:00'))
        due_date = datetime.fromisoformat(data['dueDate'].replace('Z', '+00:00'))
    except (ValueError, TypeError):
        return jsonify({'error': 'Неверный формат дат setDate/dueDate'}), 400
    task = Task(
        title=data['title'],
        description=data['description'],
        set_date=set_date,
        due_date=due_date,
        assignee_id=int(data['assigneeId']),
        created_by=current_user.id
    )
    db.session.add(task)
    db.session.commit()
    return jsonify(task.to_dict()), 201


@app.route('/api/tasks/<int:task_id>', methods=['GET'])
@login_required
def get_task(task_id):
    task = Task.query.get_or_404(task_id)
    if not current_user.is_admin() and task.assignee_id != current_user.id:
        return jsonify({'error': 'Нет доступа'}), 403
    return jsonify(task.to_dict())


@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
@csrf.exempt
@admin_required
def update_task(task_id):
    task = Task.query.get(task_id)
    if not task:
        return jsonify({'error': 'Задача не найдена'}), 404
    data = request.get_json()
    if data is None:
        return jsonify({'error': 'Требуется JSON в теле запроса'}), 400
    data = data or {}
    logger.info('update_task: task_id=%s, ключи=%s', task_id, list(data.keys()))
    if data.get('title'):
        task.title = data['title']
    if data.get('description') is not None:
        task.description = data['description']
    if data.get('setDate'):
        try:
            task.set_date = datetime.fromisoformat(data['setDate'].replace('Z', '+00:00'))
        except (ValueError, TypeError):
            pass
    if data.get('dueDate'):
        try:
            task.due_date = datetime.fromisoformat(data['dueDate'].replace('Z', '+00:00'))
        except (ValueError, TypeError):
            pass
    if data.get('assigneeId') is not None:
        task.assignee_id = int(data['assigneeId'])
    if 'adminRating' in data:
        r = data.get('adminRating')
        try:
            task.admin_rating = int(r) if r in (1, 2, 3, 4, 5) else None
        except (TypeError, ValueError):
            task.admin_rating = None
        logger.info('update_task: установлен admin_rating=%s', task.admin_rating)
    if 'adminComment' in data:
        task.admin_comment = (data.get('adminComment') or '').strip() or None
        logger.info('update_task: установлен admin_comment (длина=%s)', len(task.admin_comment or ''))
    task.updated_at = datetime.utcnow()
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        logger.exception('update_task: ошибка commit: %s', e)
        return jsonify({'error': 'Ошибка сохранения в БД'}), 500
    return jsonify(task.to_dict())


@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
@admin_required
@csrf.exempt
def delete_task(task_id):
    task = Task.query.get_or_404(task_id)
    for report in task.reports:
        for f in report.screenshots:
            path = os.path.join(UPLOAD_FOLDER, f.file_path)
            if os.path.exists(path):
                try:
                    os.remove(path)
                except OSError:
                    pass
    db.session.delete(task)
    db.session.commit()
    return jsonify({'message': 'Задача удалена'}), 200


# ——— Отчёты о работе (пользователь отправляет, админ видит все) ———
@app.route('/api/reports', methods=['GET'])
@login_required
def list_reports():
    if current_user.is_admin():
        archived_param = request.args.get('archived')
        q = WorkReport.query
        if archived_param == '1':
            q = q.filter_by(archived=True)
        elif archived_param == '0':
            q = q.filter_by(archived=False)
        reports = q.order_by(WorkReport.created_at.desc()).all()
    else:
        reports = WorkReport.query.filter_by(user_id=current_user.id, archived=False).order_by(WorkReport.created_at.desc()).all()
    return jsonify([r.to_dict() for r in reports])


@app.route('/api/tasks/<int:task_id>/reports', methods=['GET'])
@login_required
def list_task_reports(task_id):
    task = Task.query.get_or_404(task_id)
    if not current_user.is_admin() and task.assignee_id != current_user.id:
        return jsonify({'error': 'Нет доступа'}), 403
    reports = WorkReport.query.filter_by(task_id=task_id).order_by(WorkReport.created_at.desc()).all()
    return jsonify([r.to_dict() for r in reports])


@app.route('/api/tasks/<int:task_id>/reports', methods=['POST'])
@login_required
@csrf.exempt
def submit_report(task_id):
    task = Task.query.get_or_404(task_id)
    if task.assignee_id != current_user.id:
        return jsonify({'error': 'Можно сдавать отчёт только по своей задаче'}), 403
    report_text = request.form.get('reportText', '').strip()
    comment = request.form.get('comment', '').strip()
    status = request.form.get('status', 'in_progress')
    if status not in ('completed', 'not_completed', 'in_progress'):
        status = 'in_progress'
    if not report_text:
        return jsonify({'error': 'Опишите, что сделано'}), 400
    files = request.files.getlist('screenshots')
    if not files or not any(f.filename for f in files):
        return jsonify({'error': 'Обязательно прикрепите хотя бы один скриншот'}), 400
    report = WorkReport(
        task_id=task_id,
        user_id=current_user.id,
        report_text=report_text,
        comment=comment,
        status=status
    )
    db.session.add(report)
    db.session.flush()
    saved = 0
    for file in files:
        if not file or not file.filename:
            continue
        if not allowed_file(file.filename):
            continue
        fn = secure_filename(file.filename)
        unique = f"{report.id}_{datetime.utcnow().strftime('%Y%m%d%H%M%S')}_{fn}"
        path = os.path.join(UPLOAD_FOLDER, unique)
        file.save(path)
        rf = ReportFile(
            work_report_id=report.id,
            filename=unique,
            original_filename=fn,
            file_path=unique,
            file_size=os.path.getsize(path),
            mime_type=file.content_type or 'application/octet-stream'
        )
        db.session.add(rf)
        saved += 1
    if saved == 0:
        db.session.rollback()
        return jsonify({'error': 'Нужен хотя бы один файл изображения (png, jpg, jpeg, gif, webp)'}), 400
    db.session.commit()
    return jsonify(report.to_dict()), 201


@app.route('/api/reports/<int:report_id>', methods=['GET'])
@login_required
def get_report(report_id):
    report = WorkReport.query.get_or_404(report_id)
    if not current_user.is_admin() and report.user_id != current_user.id:
        return jsonify({'error': 'Нет доступа'}), 403
    return jsonify(report.to_dict())


@app.route('/api/reports/<int:report_id>', methods=['PATCH'])
@login_required
@admin_required
@csrf.exempt
def update_report(report_id):
    """Архивировать или вернуть отчёт из архива (только админ)."""
    report = WorkReport.query.get_or_404(report_id)
    data = request.get_json() or {}
    if 'archived' in data:
        report.archived = bool(data['archived'])
    db.session.commit()
    return jsonify(report.to_dict())


@app.route('/api/reports/<int:report_id>', methods=['DELETE'])
@login_required
@admin_required
@csrf.exempt
def delete_report(report_id):
    """Удалить отчёт и файлы скриншотов (только админ)."""
    report = WorkReport.query.get_or_404(report_id)
    for f in report.screenshots:
        path = os.path.join(UPLOAD_FOLDER, f.file_path)
        if os.path.isfile(path):
            try:
                os.remove(path)
            except OSError:
                pass
    db.session.delete(report)
    db.session.commit()
    return jsonify({'message': 'Отчёт удалён'}), 200


@app.route('/api/reports/<int:report_id>/export', methods=['GET'])
@login_required
def export_report_word(report_id):
    """Экспорт отчёта в Word: подпись (кто сделал), текст, скриншоты."""
    report = WorkReport.query.get_or_404(report_id)
    if not current_user.is_admin() and report.user_id != current_user.id:
        return jsonify({'error': 'Нет доступа'}), 403
    try:
        from docx import Document
        from docx.shared import Inches
        from docx.enum.text import WD_ALIGN_PARAGRAPH
    except ImportError:
        return jsonify({'error': 'Модуль python-docx не установлен'}), 500
    doc = Document()
    # Заголовок и подпись сверху
    doc.add_heading('Отчёт о работе', 0)
    p = doc.add_paragraph()
    p.add_run('Выполнил: ').bold = True
    p.add_run(report.user.full_name if report.user else '—')
    doc.add_paragraph('Дата: ' + (report.created_at.strftime('%d.%m.%Y %H:%M') if report.created_at else '—'))
    doc.add_paragraph()
    # Задача
    doc.add_paragraph()
    p = doc.add_paragraph()
    p.add_run('Задача: ').bold = True
    p.add_run(report.task.title if report.task else '—')
    doc.add_paragraph()
    # Что сделано
    p = doc.add_paragraph()
    p.add_run('Что сделано:').bold = True
    doc.add_paragraph(report.report_text or '—')
    if report.comment:
        p = doc.add_paragraph()
        p.add_run('Комментарий:').bold = True
        doc.add_paragraph(report.comment)
    status_label = {'completed': 'Выполнил', 'not_completed': 'Не выполнил', 'in_progress': 'В процессе'}.get(report.status, report.status)
    p = doc.add_paragraph()
    p.add_run('Статус: ').bold = True
    p.add_run(status_label)
    # Скриншоты
    if report.screenshots:
        doc.add_paragraph()
        p = doc.add_paragraph()
        p.add_run('Скриншоты:').bold = True
        for f in report.screenshots:
            path = os.path.join(UPLOAD_FOLDER, f.file_path)
            if os.path.isfile(path):
                try:
                    doc.add_paragraph(f.original_filename)
                    doc.add_picture(path, width=Inches(5))
                except Exception:
                    doc.add_paragraph(f.original_filename + ' (файл не удалось вставить)')
    buffer = BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    safe_name = f"report_{report.id}.docx"
    return send_file(
        buffer,
        as_attachment=True,
        download_name=safe_name,
        mimetype='application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    )


# ——— Раздача загруженных файлов отчётов ———
@app.route('/api/uploads/reports/<path:filename>', methods=['GET'])
@login_required
def serve_report_file(filename):
    safe = os.path.basename(filename)
    path = os.path.join(UPLOAD_FOLDER, safe)
    if not os.path.isfile(path):
        return jsonify({'error': 'Файл не найден'}), 404
    return send_from_directory(UPLOAD_FOLDER, safe)


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'timestamp': datetime.utcnow().isoformat()})


# ——— Раздача фронта (один контейнер: Flask отдаёт статику и SPA)
STATIC_DIR = os.path.join(os.path.dirname(__file__), 'static')
if os.environ.get('FLASK_SERVE_STATIC') and os.path.isdir(STATIC_DIR) and os.path.isfile(os.path.join(STATIC_DIR, 'index.html')):
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve_frontend(path):
        file_path = os.path.join(STATIC_DIR, path)
        if path and os.path.isfile(file_path):
            return send_from_directory(STATIC_DIR, path)
        return send_from_directory(STATIC_DIR, 'index.html')


if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    # По умолчанию 5001 — совпадает с proxy фронта при локальной разработке; в Docker задают PORT=5000
    app.run(debug=True, host='0.0.0.0', port=int(os.environ.get('PORT', 5001)))
