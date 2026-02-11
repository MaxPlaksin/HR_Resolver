"""
Рефакторинг основного приложения с версионированием API и лучшими практиками
"""
from flask import Flask, jsonify
from flask_cors import CORS
from flask_admin import Admin
from flask_admin.contrib.sqla import ModelView
from flask_admin.form import SecureForm
from flask_login import LoginManager, current_user, login_required
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from flask_wtf.csrf import CSRFProtect
from werkzeug.security import generate_password_hash
from wtforms import StringField, PasswordField, SelectField, BooleanField
from wtforms.validators import DataRequired, Email, Length
from config import Config
from models import db, Task, TaskFile, User, Project, ProjectStage, Department
from auth import auth_bp, admin_required
from api.v1.tasks import tasks_bp
from api.v1.statistics import stats_bp
from api.v1.projects import projects_bp
from api.v1.messages import messages_bp
from api.v1.reports import reports_bp
from api.v1.departments import departments_bp
from utils.exceptions import TaskManagerException
from utils.logger import logger
import os

app = Flask(__name__)
app.config.from_object(Config)

# Initialize extensions
db.init_app(app)
CORS(app, supports_credentials=True)

# Initialize CSRF Protection (exempt API endpoints)
csrf = CSRFProtect(app)
# Exempt all API endpoints from CSRF (they use session-based auth)
csrf.exempt(auth_bp)
csrf.exempt(tasks_bp)
csrf.exempt(stats_bp)
csrf.exempt(projects_bp)
csrf.exempt(messages_bp)
csrf.exempt(reports_bp)
csrf.exempt(departments_bp)

# Initialize Rate Limiter
# Используем Redis если доступен, иначе in-memory
redis_url = os.environ.get('REDIS_URL', None)
if redis_url:
    try:
        limiter = Limiter(
            app=app,
            key_func=get_remote_address,
            storage_uri=redis_url,
            default_limits=["200 per day", "50 per hour"],
            strategy="fixed-window"
        )
    except Exception as e:
        logger.warning(f"Redis not available for rate limiting, using in-memory: {e}")
        limiter = Limiter(
            app=app,
            key_func=get_remote_address,
            default_limits=["200 per day", "50 per hour"]
        )
else:
    limiter = Limiter(
        app=app,
        key_func=get_remote_address,
        default_limits=["200 per day", "50 per hour"]
    )

# Initialize Flask-Login
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'auth.login'
login_manager.login_message = 'Пожалуйста, войдите в систему для доступа к этой странице.'
login_manager.session_protection = 'strong'

@login_manager.unauthorized_handler
def unauthorized():
    """Обработчик неавторизованных запросов - возвращает JSON вместо редиректа"""
    from flask import request
    # Если это API запрос, возвращаем JSON
    if request.path.startswith('/api/'):
        return jsonify({'error': 'Требуется авторизация', 'requires_auth': True}), 401
    # Иначе редиректим на страницу логина (для админ-панели)
    from flask import redirect, url_for
    return redirect(url_for('auth.login'))

@login_manager.user_loader
def load_user(user_id):
    return db.session.get(User, int(user_id))

# Register blueprints (must be after limiter initialization)
app.register_blueprint(auth_bp)

# Apply rate limiting to login endpoint
# We'll do this by wrapping the view function
from functools import wraps

def apply_rate_limiting():
    """Apply rate limiting to login endpoint"""
    if 'login' in auth_bp.view_functions:
        original_func = auth_bp.view_functions['login']
        @wraps(original_func)
        @limiter.limit("5 per minute", key_func=get_remote_address)
        def wrapped_func(*args, **kwargs):
            return original_func(*args, **kwargs)
        auth_bp.view_functions['login'] = wrapped_func

apply_rate_limiting()

# Security headers middleware
@app.after_request
def set_security_headers(response):
    """Добавляет заголовки безопасности к каждому ответу"""
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'SAMEORIGIN'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
    # HSTS будет добавлен Nginx при HTTPS
    return response

# Register API v1 blueprints
api_v1 = '/api/v1'
app.register_blueprint(tasks_bp, url_prefix=api_v1)
app.register_blueprint(stats_bp, url_prefix=api_v1)
app.register_blueprint(projects_bp, url_prefix=api_v1)
app.register_blueprint(messages_bp, url_prefix=api_v1)
app.register_blueprint(reports_bp, url_prefix=api_v1)
app.register_blueprint(departments_bp, url_prefix=api_v1)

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

class DepartmentAdminView(ModelView):
    def is_accessible(self):
        return current_user.is_authenticated and current_user.is_admin()
    
    def inaccessible_callback(self, name, **kwargs):
        return jsonify({'error': 'Требуются права администратора'}), 403

admin.add_view(DepartmentAdminView(Department, db.session))

# Error handlers
@app.errorhandler(TaskManagerException)
def handle_task_manager_exception(e):
    """Обработка кастомных исключений"""
    response = {
        'error': e.message,
        'error_code': e.error_code
    }
    if hasattr(e, 'field'):
        response['field'] = e.field
    return jsonify(response), e.status_code

@app.errorhandler(401)
def handle_unauthorized(e):
    """Обработка 401 - неавторизованный доступ"""
    from flask import request
    # Если это API запрос, возвращаем JSON
    if request.path.startswith('/api/'):
        return jsonify({'error': 'Требуется авторизация', 'requires_auth': True}), 401
    # Иначе возвращаем стандартный ответ
    return jsonify({'error': 'Unauthorized', 'error_code': 'UNAUTHORIZED'}), 401

@app.errorhandler(400)
def handle_bad_request(e):
    """Обработка 400 - неверный запрос"""
    from flask import request
    # Если это API запрос, возвращаем JSON
    if request.path.startswith('/api/'):
        error_msg = str(e.description) if hasattr(e, 'description') else 'Bad request'
        return jsonify({'error': error_msg, 'error_code': 'BAD_REQUEST'}), 400
    # Иначе возвращаем стандартный ответ
    return jsonify({'error': 'Bad request', 'error_code': 'BAD_REQUEST'}), 400

@app.errorhandler(404)
def handle_not_found(e):
    """Обработка 404"""
    from flask import request
    # Если это API запрос, возвращаем JSON
    if request.path.startswith('/api/'):
        return jsonify({'error': 'Resource not found', 'error_code': 'NOT_FOUND'}), 404
    # Иначе возвращаем стандартный ответ
    return jsonify({'error': 'Resource not found', 'error_code': 'NOT_FOUND'}), 404

@app.errorhandler(500)
def handle_internal_error(e):
    """Обработка 500"""
    logger.error(f"Internal server error: {e}")
    from flask import request
    # Если это API запрос, возвращаем JSON
    if request.path.startswith('/api/'):
        return jsonify({'error': 'Internal server error', 'error_code': 'INTERNAL_ERROR'}), 500
    # Иначе возвращаем стандартный ответ
    return jsonify({'error': 'Internal server error', 'error_code': 'INTERNAL_ERROR'}), 500

# Health check
@app.route('/api/health', methods=['GET'])
def health_check():
    """Проверка здоровья API"""
    from datetime import datetime
    return jsonify({
        'status': 'healthy',
        'service': 'api-gateway',
        'version': '1.0.0',
        'timestamp': datetime.utcnow().isoformat()
    })

# Serve static files (avatars, uploads)
@app.route('/uploads/<path:filename>')
@login_required
def uploaded_file(filename):
    """Сервинг загруженных файлов (аватары и т.д.) - требует авторизации"""
    from flask import send_from_directory, abort
    from werkzeug.utils import secure_filename
    from models import TaskFile
    
    # Разрешаем только файлы из tasks/ и avatars/
    if not (filename.startswith('tasks/') or filename.startswith('avatars/')):
        # Если путь не начинается с разрешенных папок, проверяем через БД
        # Для файлов задач проверяем права доступа
        if '/' in filename:
            # Извлекаем имя файла
            file_basename = os.path.basename(filename)
            task_file = TaskFile.query.filter_by(filename=file_basename).first()
            if task_file:
                # Проверяем права доступа к задаче
                from models import Task
                task = Task.query.get(task_file.task_id)
                if task:
                    can_access = (
                        task.assignee_id == current_user.id or
                        task.created_by == current_user.id or
                        current_user.is_admin() or
                        current_user.is_manager()
                    )
                    if not can_access:
                        abort(403)
                else:
                    abort(404)
            else:
                abort(404)
    
    # Определяем базовую директорию uploads
    upload_folder = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'uploads')
    
    # Разделяем путь на директорию и имя файла
    path_parts = filename.split('/')
    if len(path_parts) < 2:
        abort(404)
    
    # Безопасно обрабатываем путь
    folder_name = path_parts[0]  # tasks или avatars
    file_name = secure_filename('/'.join(path_parts[1:]))  # Остальная часть пути
    
    # Проверяем, что папка разрешена
    if folder_name not in ['tasks', 'avatars']:
        abort(403)
    
    # Формируем полный путь
    full_path = os.path.join(upload_folder, folder_name, file_name)
    
    # Нормализуем путь для защиты от path traversal
    normalized_path = os.path.normpath(full_path)
    upload_folder_abs = os.path.abspath(upload_folder)
    
    # Проверяем, что нормализованный путь находится внутри upload_folder
    if not normalized_path.startswith(upload_folder_abs):
        logger.warning(f"Попытка доступа к файлу вне uploads: {filename} от пользователя {current_user.id}")
        abort(403)
    
    # Проверяем существование файла
    if not os.path.exists(normalized_path):
        logger.warning(f"Файл не найден: {normalized_path} (запрошен: {filename})")
        abort(404)
    
    # Проверяем, что это файл, а не директория
    if not os.path.isfile(normalized_path):
        abort(403)
    
    return send_from_directory(os.path.dirname(normalized_path), os.path.basename(normalized_path))

# Legacy endpoints (для обратной совместимости)
@app.route('/api/tasks', methods=['GET'])
def get_tasks_legacy():
    """Legacy endpoint - редирект на v1"""
    from flask import redirect
    return redirect('/api/v1/tasks', code=301)

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=True, host='0.0.0.0', port=port)

