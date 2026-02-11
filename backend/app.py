from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from flask_admin import Admin
from flask_admin.contrib.sqla import ModelView
from flask_login import LoginManager, login_required, current_user
from flask_wtf.csrf import CSRFProtect
from wtforms import PasswordField
from wtforms.validators import Length
from datetime import datetime
import os
import uuid
from werkzeug.utils import secure_filename
from config import Config
from models import db, Task, TaskFile, User
from auth import auth_bp, admin_required, manager_or_admin_required, init_limiter

app = Flask(__name__)
app.config.from_object(Config)

# Initialize extensions
db.init_app(app)
CORS(app, supports_credentials=True, origins=app.config.get('CORS_ORIGINS', ['http://localhost:3000']))

# Initialize CSRF Protection (exempt API endpoints)
csrf = CSRFProtect(app)
# Exempt API endpoints from CSRF (they use session-based auth)
csrf.exempt(auth_bp)

# Initialize Flask-Login
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'auth.login'
login_manager.login_message = 'Пожалуйста, войдите в систему для доступа к этой странице.'
login_manager.session_protection = 'strong'

# Initialize Rate Limiter
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
limiter = Limiter(
    app=app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"],
    storage_uri="memory://"
)

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# Register auth blueprint
app.register_blueprint(auth_bp)

# Apply rate limiting to login endpoint
from functools import wraps
if 'login' in auth_bp.view_functions:
    original_login = auth_bp.view_functions['login']
    @wraps(original_login)
    @limiter.limit("5 per minute")
    def rate_limited_login_wrapper(*args, **kwargs):
        return original_login(*args, **kwargs)
    auth_bp.view_functions['login'] = rate_limited_login_wrapper

# Initialize Flask-Admin
admin = Admin(app, name='Task Manager Admin', template_mode='bootstrap3')

# Admin views with authentication
class TaskAdminView(ModelView):
    def is_accessible(self):
        return current_user.is_authenticated and current_user.is_admin()
    
    def inaccessible_callback(self, name, **kwargs):
        return jsonify({'error': 'Требуются права администратора'}), 403
    
    column_list = ['id', 'title', 'status', 'priority', 'progress', 'due_date', 'created_at', 'assignee', 'creator']
    column_searchable_list = ['title', 'description']
    column_filters = ['status', 'priority', 'progress', 'created_at']
    form_columns = ['title', 'description', 'status', 'priority', 'progress', 'start_date', 'due_date', 
                   'git_repository', 'server_ip', 'server_password', 'ssh_key', 'technical_spec',
                   'estimated_hours', 'actual_hours', 'assignee_id', 'created_by']

class TaskFileAdminView(ModelView):
    def is_accessible(self):
        return current_user.is_authenticated and current_user.is_admin()
    
    def inaccessible_callback(self, name, **kwargs):
        return jsonify({'error': 'Требуются права администратора'}), 403
    
    column_list = ['id', 'original_filename', 'file_size', 'uploaded_at', 'task_id']
    column_searchable_list = ['original_filename']
    column_filters = ['uploaded_at', 'mime_type']

class UserAdminView(ModelView):
    def is_accessible(self):
        return current_user.is_authenticated and current_user.is_admin()
    
    def inaccessible_callback(self, name, **kwargs):
        return jsonify({'error': 'Требуются права администратора'}), 403
    
    column_list = ['id', 'username', 'email', 'role', 'full_name', 'is_active', 'created_at']
    column_searchable_list = ['username', 'email', 'full_name']
    column_filters = ['role', 'is_active', 'created_at']
    form_columns = ['username', 'email', 'role', 'full_name', 'is_active']
    form_extra_fields = {
        'password': PasswordField('Пароль (минимум 8 символов, обязателен при создании)', validators=[Length(min=8)])
    }
    
    def on_model_change(self, form, model, is_created):
        """Обработка изменения модели - хеширование пароля"""
        from werkzeug.security import generate_password_hash
        # Если указан пароль в форме, хешируем его
        if hasattr(form, 'password') and form.password.data:
            model.password_hash = generate_password_hash(form.password.data)
        elif is_created:
            # При создании без пароля - ошибка
            raise ValueError('Пароль обязателен при создании пользователя')
    
    def create_model(self, form):
        """Создание модели с проверкой пароля"""
        if not hasattr(form, 'password') or not form.password.data:
            raise ValueError('Пароль обязателен при создании пользователя')
        return super(UserAdminView, self).create_model(form)

admin.add_view(TaskAdminView(Task, db.session))
admin.add_view(TaskFileAdminView(TaskFile, db.session))
admin.add_view(UserAdminView(User, db.session))

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    """Получение всех задач"""
    try:
        status = request.args.get('status', 'active')
        tasks = Task.query.filter_by(status=status).order_by(Task.created_at.desc()).all()
        return jsonify([task.to_dict() for task in tasks])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/tasks/<int:task_id>', methods=['GET'])
def get_task(task_id):
    """Получение конкретной задачи"""
    try:
        task = Task.query.get_or_404(task_id)
        return jsonify(task.to_dict())
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/tasks', methods=['POST'])
@manager_or_admin_required
def create_task():
    """Создание новой задачи (только для менеджеров и администраторов)"""
    try:
        data = request.get_json()
        
        # Проверяем, что пользователь авторизован
        if not current_user.is_authenticated:
            return jsonify({'error': 'Пользователь не авторизован'}), 401
            
        task = Task(
            title=data.get('title'),
            description=data.get('description'),
            status=data.get('status', 'active'),
            priority=data.get('priority', 'medium'),
            progress=data.get('progress', 'not_started'),
            start_date=datetime.fromisoformat(data.get('startDate').replace('Z', '+00:00')) if data.get('startDate') else None,
            due_date=datetime.fromisoformat(data.get('dueDate').replace('Z', '+00:00')) if data.get('dueDate') else None,
            git_repository=data.get('gitRepository'),
            server_ip=data.get('serverIp'),
            server_password=data.get('serverPassword'),
            ssh_key=data.get('sshKey'),
            technical_spec=data.get('technicalSpec'),
            estimated_hours=float(data.get('estimatedHours')) if data.get('estimatedHours') and data.get('estimatedHours') != '' else None,
            actual_hours=float(data.get('actualHours')) if data.get('actualHours') and data.get('actualHours') != '' else 0,
            created_by=current_user.id,
            assignee_id=data.get('assigneeId')
        )
        
        db.session.add(task)
        db.session.commit()
        
        return jsonify(task.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        print(f"Ошибка создания задачи: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    """Обновление задачи"""
    try:
        data = request.get_json()
        task = Task.query.get_or_404(task_id)
        
        task.title = data.get('title', task.title)
        task.description = data.get('description', task.description)
        task.status = data.get('status', task.status)
        task.priority = data.get('priority', task.priority)
        task.progress = data.get('progress', task.progress)
        
        # Обработка дат с улучшенной обработкой ошибок
        if data.get('startDate'):
            try:
                task.start_date = datetime.fromisoformat(data.get('startDate').replace('Z', '+00:00'))
            except ValueError:
                print(f"Ошибка парсинга startDate: {data.get('startDate')}")
                task.start_date = task.start_date
        
        if data.get('dueDate'):
            try:
                task.due_date = datetime.fromisoformat(data.get('dueDate').replace('Z', '+00:00'))
            except ValueError:
                print(f"Ошибка парсинга dueDate: {data.get('dueDate')}")
                task.due_date = task.due_date
                
        task.git_repository = data.get('gitRepository', task.git_repository)
        task.server_ip = data.get('serverIp', task.server_ip)
        task.server_password = data.get('serverPassword', task.server_password)
        task.ssh_key = data.get('sshKey', task.ssh_key)
        task.technical_spec = data.get('technicalSpec', task.technical_spec)
        task.estimated_hours = float(data.get('estimatedHours')) if data.get('estimatedHours') and data.get('estimatedHours') != '' else task.estimated_hours
        task.actual_hours = float(data.get('actualHours')) if data.get('actualHours') and data.get('actualHours') != '' else task.actual_hours
        task.assignee_id = data.get('assigneeId', task.assignee_id)
        task.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify(task.to_dict())
    except Exception as e:
        db.session.rollback()
        print(f"Ошибка обновления задачи {task_id}: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    """Удаление задачи"""
    try:
        task = Task.query.get(task_id)
        if not task:
            return jsonify({'error': 'Task not found'}), 404
            
        # Удаляем связанные файлы
        for file in task.files:
            try:
                import os
                if os.path.exists(file.file_path):
                    os.remove(file.file_path)
            except Exception as e:
                print(f"Ошибка удаления файла {file.file_path}: {e}")
        
        db.session.delete(task)
        db.session.commit()
        
        return jsonify({'message': 'Task deleted successfully'})
    except Exception as e:
        db.session.rollback()
        print(f"Ошибка удаления задачи {task_id}: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/tasks/<int:task_id>/files', methods=['POST'])
@login_required
def upload_file(task_id):
    """Загрузка файла к задаче"""
    try:
        task = Task.query.get_or_404(task_id)
        
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
            
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
            
        if file:
            # Создаем уникальное имя файла
            filename = secure_filename(file.filename)
            unique_filename = f"{uuid.uuid4()}_{filename}"
            file_path = os.path.join('uploads', unique_filename)
            
            # Создаем директорию если не существует
            os.makedirs('uploads', exist_ok=True)
            
            # Сохраняем файл
            file.save(file_path)
            
            # Создаем запись в базе данных
            task_file = TaskFile(
                task_id=task_id,
                filename=unique_filename,
                original_filename=filename,
                file_path=file_path,
                file_size=os.path.getsize(file_path),
                mime_type=file.content_type
            )
            
            db.session.add(task_file)
            db.session.commit()
            
            return jsonify(task_file.to_dict()), 201
            
    except Exception as e:
        db.session.rollback()
        print(f"Ошибка загрузки файла: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/files/<int:file_id>', methods=['DELETE'])
@login_required
def delete_file(file_id):
    """Удаление файла"""
    try:
        file = TaskFile.query.get_or_404(file_id)
        
        # Удаляем файл с диска
        if os.path.exists(file.file_path):
            os.remove(file.file_path)
            
        # Удаляем запись из базы данных
        db.session.delete(file)
        db.session.commit()
        
        return jsonify({'message': 'File deleted successfully'})
        
    except Exception as e:
        db.session.rollback()
        print(f"Ошибка удаления файла: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/files/<int:file_id>/download', methods=['GET'])
@login_required
def download_file_duplicate(file_id):
    """Скачивание файла"""
    try:
        file = TaskFile.query.get_or_404(file_id)
        
        if not os.path.exists(file.file_path):
            return jsonify({'error': 'File not found'}), 404
            
        return send_file(file.file_path, as_attachment=True, download_name=file.original_filename)
        
    except Exception as e:
        print(f"Ошибка скачивания файла: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/tasks/<int:task_id>/archive', methods=['POST'])
def archive_task(task_id):
    """Архивирование задачи"""
    try:
        task = Task.query.get_or_404(task_id)
        task.status = 'archived'
        task.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({'message': 'Task archived successfully'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Проверка состояния API"""
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

@app.route('/api/stats', methods=['GET'])
@admin_required
def get_stats():
    """Получение статистики задач (только для администраторов)"""
    try:
        # Общее количество задач
        total = Task.query.count()
        
        # Активные задачи
        active = Task.query.filter_by(status='active').count()
        
        # Завершенные задачи
        completed = Task.query.filter_by(status='completed').count()
        
        # Архивированные задачи
        archived = Task.query.filter_by(status='archived').count()
        
        # Задачи по приоритету
        priority_stats = {}
        for priority in ['high', 'medium', 'low']:
            count = Task.query.filter_by(status='active', priority=priority).count()
            priority_stats[priority] = count
        
        return jsonify({
            'total': total,
            'active': active,
            'completed': completed,
            'archived': archived,
            'priorityStats': priority_stats
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# File upload endpoints
@app.route('/api/tasks/<int:task_id>/files', methods=['POST'])
def upload_file_duplicate(task_id):
    """Загрузка файла для задачи"""
    pass  # Duplicate endpoint removed

@app.route('/api/tasks/<int:task_id>/files', methods=['GET'])
def get_task_files(task_id):
    """Получение файлов задачи"""
    try:
        task = Task.query.get_or_404(task_id)
        files = TaskFile.query.filter_by(task_id=task_id).all()
        return jsonify([file.to_dict() for file in files])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/files/<int:file_id>', methods=['DELETE'])
def delete_file_duplicate(file_id):
    """Удаление файла"""
    pass  # Duplicate endpoint removed

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=5000)
