"""
AGB-HR-SYSTEM: система для сотрудников на испытательном сроке.
Админ создаёт пользователей и задачи; пользователь сдаёт отчёты (текст + скриншоты + статус).
"""
import os
from datetime import datetime
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_login import LoginManager, current_user, login_required
from flask_wtf.csrf import CSRFProtect
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash

from config import Config
from models import db, User, Task, WorkReport, ReportFile
from auth import auth_bp, admin_required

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
    users = User.query.order_by(User.full_name).all()
    return jsonify([u.to_dict() for u in users])


@app.route('/api/users', methods=['POST'])
@admin_required
def create_user():
    data = request.get_json()
    if not data or not all(k in data for k in ('username', 'email', 'password', 'fullName')):
        return jsonify({'error': 'Нужны поля: username, email, password, fullName'}), 400
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'error': 'Пользователь с таким логином уже есть'}), 400
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Пользователь с таким email уже есть'}), 400
    if len(data['password']) < 8:
        return jsonify({'error': 'Пароль не менее 8 символов'}), 400
    user = User(
        username=data['username'],
        email=data['email'],
        password_hash=generate_password_hash(data['password']),
        full_name=data['fullName'],
        role=data.get('role', 'user')
    )
    db.session.add(user)
    db.session.commit()
    return jsonify(user.to_dict()), 201


@app.route('/api/users/<int:user_id>', methods=['PUT'])
@admin_required
def update_user(user_id):
    user = User.query.get_or_404(user_id)
    data = request.get_json()
    if data.get('fullName'):
        user.full_name = data['fullName']
    if data.get('email'):
        user.email = data['email']
    if data.get('isActive') is not None:
        user.is_active = bool(data['isActive'])
    if data.get('password'):
        if len(data['password']) >= 8:
            user.password_hash = generate_password_hash(data['password'])
    db.session.commit()
    return jsonify(user.to_dict())


@app.route('/api/users/<int:user_id>', methods=['DELETE'])
@admin_required
def delete_user(user_id):
    user = User.query.get_or_404(user_id)
    if user.id == current_user.id:
        return jsonify({'error': 'Нельзя удалить себя'}), 400
    db.session.delete(user)
    db.session.commit()
    return jsonify({'message': 'Пользователь удалён'}), 200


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
@admin_required
def update_task(task_id):
    task = Task.query.get_or_404(task_id)
    data = request.get_json()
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
    task.updated_at = datetime.utcnow()
    db.session.commit()
    return jsonify(task.to_dict())


@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
@admin_required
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
        reports = WorkReport.query.order_by(WorkReport.created_at.desc()).all()
    else:
        reports = WorkReport.query.filter_by(user_id=current_user.id).order_by(WorkReport.created_at.desc()).all()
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


if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=int(os.environ.get('PORT', 5000)))
