from flask import Blueprint, request, jsonify, session, current_app
from flask_login import login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
from datetime import datetime
from functools import wraps
import os
import uuid
import re
import html
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from models import db, User

auth_bp = Blueprint('auth', __name__)

# Инициализация rate limiter (будет инициализирован в app.py)
limiter = None

def init_limiter(app):
    """Инициализация rate limiter"""
    global limiter
    limiter = Limiter(
        app=app,
        key_func=get_remote_address,
        default_limits=["200 per day", "50 per hour"],
        storage_uri="memory://"
    )
    return limiter

def admin_required(f):
    """Декоратор для проверки прав администратора"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated or not current_user.is_admin():
            return jsonify({'error': 'Требуются права администратора'}), 403
        return f(*args, **kwargs)
    return decorated_function

def manager_or_admin_required(f):
    """Декоратор для проверки прав менеджера или администратора"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated or (not current_user.is_manager() and not current_user.is_admin()):
            return jsonify({'error': 'Требуются права менеджера или администратора'}), 403
        return f(*args, **kwargs)
    return decorated_function

@auth_bp.route('/api/auth/login', methods=['GET'])
def login_get():
    """Обработка GET запроса на login (для избежания ошибок браузера)"""
    # Flask-Login редиректит на GET /api/auth/login?next=... при неавторизованном доступе
    # Возвращаем JSON с информацией о необходимости авторизации
    return jsonify({
        'error': 'Требуется авторизация',
        'message': 'Use POST method for login',
        'requires_auth': True
    }), 401

def validate_password_strength(password):
    """Валидация силы пароля"""
    if len(password) < 8:
        return False, "Пароль должен содержать минимум 8 символов"
    if not re.search(r'[A-Za-z]', password):
        return False, "Пароль должен содержать хотя бы одну букву"
    if not re.search(r'[0-9]', password):
        return False, "Пароль должен содержать хотя бы одну цифру"
    return True, None

def sanitize_input(text, max_length=None):
    """Очистка входных данных от потенциально опасных символов"""
    if not text:
        return text
    # Удаляем HTML теги
    text = html.escape(text)
    # Ограничиваем длину
    if max_length and len(text) > max_length:
        text = text[:max_length]
    return text.strip()

@auth_bp.route('/api/auth/login', methods=['POST'])
def login():
    """Вход в систему с rate limiting (5 попыток в минуту)"""
    # Rate limiting применяется через декоратор в app.py
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'Request body is required'}), 400
    
    if not data.get('username') or not data.get('password'):
        return jsonify({'error': 'Необходимы имя пользователя и пароль'}), 400
    
    # Валидация и очистка входных данных
    username = sanitize_input(data.get('username', '').strip(), max_length=80)
    password = data.get('password', '')
    
    if not username or len(username) == 0:
        return jsonify({'error': 'Неверное имя пользователя'}), 400
    
    if len(username) > 80:
        return jsonify({'error': 'Имя пользователя слишком длинное'}), 400
    
    if len(password) == 0:
        return jsonify({'error': 'Пароль не может быть пустым'}), 400
    
    # Защита от SQL injection через ORM, но дополнительная проверка
    if not re.match(r'^[a-zA-Z0-9_@.-]+$', username):
        return jsonify({'error': 'Имя пользователя содержит недопустимые символы'}), 400
    
    user = User.query.filter_by(username=data['username']).first()
    
    if user and check_password_hash(user.password_hash, data['password']):
        if not user.is_active:
            return jsonify({'error': 'Аккаунт деактивирован'}), 403
        
        # Обновляем время последнего входа
        user.last_login = datetime.utcnow()
        db.session.commit()
        
        login_user(user, remember=data.get('remember', False))
        
        return jsonify({
            'message': 'Успешный вход в систему',
            'user': user.to_dict()
        }), 200
    else:
        return jsonify({'error': 'Неверные учетные данные'}), 401

@auth_bp.route('/api/auth/logout', methods=['POST'])
@login_required
def logout():
    """Выход из системы"""
    logout_user()
    return jsonify({'message': 'Успешный выход из системы'}), 200

@auth_bp.route('/api/auth/me', methods=['GET'])
@login_required
def get_current_user():
    """Получение информации о текущем пользователе"""
    return jsonify({
        'user': current_user.to_dict()
    }), 200

@auth_bp.route('/api/auth/profile', methods=['PUT'])
@login_required
def update_profile():
    """Обновление профиля пользователя"""
    try:
        data = request.form
        user = current_user
        
        # Обновляем основные поля
        if data.get('fullName'):
            user.full_name = data.get('fullName')
        if data.get('email'):
            user.email = data.get('email')
        if data.get('username'):
            user.username = data.get('username')
        
        # Обновляем пароль если указан
        if data.get('currentPassword') and data.get('newPassword'):
            if check_password_hash(user.password_hash, data.get('currentPassword')):
                user.password_hash = generate_password_hash(data.get('newPassword'))
            else:
                return jsonify({'error': 'Неверный текущий пароль'}), 400
        
        # Обрабатываем аватар
        if 'avatar' in request.files:
            avatar_file = request.files['avatar']
            if avatar_file.filename:
                # Сохраняем аватар
                original_filename = secure_filename(avatar_file.filename)
                if not original_filename:
                    # Если secure_filename вернул пустую строку, используем расширение
                    ext = os.path.splitext(avatar_file.filename)[1] or '.jpg'
                    original_filename = f'avatar{ext}'
                
                unique_filename = f"{uuid.uuid4()}_{original_filename}"
                
                # Полный путь для сохранения файла
                upload_folder = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'uploads', 'avatars')
                os.makedirs(upload_folder, exist_ok=True)
                file_path = os.path.join(upload_folder, unique_filename)
                
                # Сохраняем файл
                avatar_file.save(file_path)
                
                # Сохраняем путь для веб-доступа (относительный путь от корня)
                # Формат: avatars/filename.jpg (без uploads/ в начале, так как это будет добавлено в URL)
                web_path = f"avatars/{unique_filename}"
                user.avatar_path = web_path
        
        db.session.commit()
        
        return jsonify({'message': 'Профиль успешно обновлен', 'user': user.to_dict()})
        
    except Exception as e:
        db.session.rollback()
        from utils.logger import logger
        logger.error(f"Ошибка обновления профиля: {e}")
        return jsonify({'error': 'Ошибка обновления профиля'}), 500

@auth_bp.route('/api/auth/register', methods=['POST'])
@admin_required
def register():
    """Регистрация нового пользователя (только для администраторов)"""
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'Request body is required'}), 400
    
    if not all(k in data for k in ('username', 'email', 'password', 'full_name', 'role')):
        return jsonify({'error': 'Необходимы все поля: username, email, password, full_name, role'}), 400
    
    # Валидация и очистка входных данных
    username = sanitize_input(data.get('username', '').strip(), max_length=80)
    email = sanitize_input(data.get('email', '').strip(), max_length=120)
    password = data.get('password', '')
    full_name = sanitize_input(data.get('full_name', '').strip(), max_length=120)
    role = sanitize_input(data.get('role', '').strip(), max_length=20)
    
    if not username or len(username) == 0:
        return jsonify({'error': 'Имя пользователя должно быть от 1 до 80 символов'}), 400
    
    if not re.match(r'^[a-zA-Z0-9_@.-]+$', username):
        return jsonify({'error': 'Имя пользователя содержит недопустимые символы'}), 400
    
    # Валидация email
    email_pattern = re.compile(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
    if not email or not email_pattern.match(email):
        return jsonify({'error': 'Неверный формат email'}), 400
    
    # Валидация пароля
    if len(password) < 8:
        return jsonify({'error': 'Пароль должен содержать минимум 8 символов'}), 400
    
    is_valid, error_msg = validate_password_strength(password)
    if not is_valid:
        return jsonify({'error': error_msg}), 400
    
    if not full_name or len(full_name) == 0:
        return jsonify({'error': 'Полное имя должно быть от 1 до 120 символов'}), 400
    
    # Проверяем, что роль валидна
    valid_roles = ['admin', 'manager', 'developer']
    if data['role'] not in valid_roles:
        return jsonify({'error': f'Неверная роль. Допустимые роли: {", ".join(valid_roles)}'}), 400
    
    # Проверяем, что пользователь не существует
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'error': 'Пользователь с таким именем уже существует'}), 400
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Пользователь с таким email уже существует'}), 400
    
    # Создаем нового пользователя
    user = User(
        username=data['username'],
        email=data['email'],
        password_hash=generate_password_hash(data['password']),
        full_name=data['full_name'],
        role=data['role']
    )
    
    db.session.add(user)
    db.session.commit()
    
    return jsonify({
        'message': 'Пользователь успешно создан',
        'user': user.to_dict()
    }), 201

@auth_bp.route('/api/auth/users', methods=['GET'])
@login_required
def get_users():
    """Получение списка всех пользователей (для всех авторизованных)"""
    users = User.query.filter_by(is_active=True).all()
    return jsonify([user.to_dict() for user in users]), 200

@auth_bp.route('/api/auth/users/<int:user_id>', methods=['PUT'])
@admin_required
def update_user(user_id):
    """Обновление пользователя (только для администраторов)"""
    user = db.session.get(User, user_id)
    if not user:
        return jsonify({'error': 'Пользователь не найден'}), 404
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'Необходимы данные для обновления'}), 400
    
    # Обновляем поля
    if 'username' in data:
        existing_user = User.query.filter_by(username=data['username']).first()
        if existing_user and existing_user.id != user.id:
            return jsonify({'error': 'Пользователь с таким именем уже существует'}), 400
        user.username = data['username']
    
    if 'email' in data:
        existing_user = User.query.filter_by(email=data['email']).first()
        if existing_user and existing_user.id != user.id:
            return jsonify({'error': 'Пользователь с таким email уже существует'}), 400
        user.email = data['email']
    
    if 'full_name' in data:
        user.full_name = data['full_name']
    
    if 'role' in data:
        valid_roles = ['admin', 'manager', 'developer']
        if data['role'] not in valid_roles:
            return jsonify({'error': f'Неверная роль. Допустимые роли: {", ".join(valid_roles)}'}), 400
        user.role = data['role']
    
    if 'is_active' in data:
        user.is_active = data['is_active']
    
    if 'password' in data and data['password']:
        user.password_hash = generate_password_hash(data['password'])
    
    db.session.commit()
    
    return jsonify({
        'message': 'Пользователь успешно обновлен',
        'user': user.to_dict()
    }), 200

@auth_bp.route('/api/auth/users/<int:user_id>', methods=['DELETE'])
@admin_required
def delete_user(user_id):
    """Удаление пользователя (только для администраторов)"""
    user = db.session.get(User, user_id)
    if not user:
        return jsonify({'error': 'Пользователь не найден'}), 404
    
    # Нельзя удалить самого себя
    if user.id == current_user.id:
        return jsonify({'error': 'Нельзя удалить самого себя'}), 400
    
    db.session.delete(user)
    db.session.commit()
    
    return jsonify({'message': 'Пользователь успешно удален'}), 200

@auth_bp.route('/api/auth/users/<int:user_id>/reset-password', methods=['POST'])
@admin_required
def reset_user_password(user_id):
    """Сброс пароля пользователя (только для администраторов)"""
    user = db.session.get(User, user_id)
    if not user:
        return jsonify({'error': 'Пользователь не найден'}), 404
    data = request.get_json()
    
    # Генерируем новый пароль если не указан
    import secrets
    import string
    
    if data and 'new_password' in data:
        new_password = data['new_password']
        if len(new_password) < 8:
            return jsonify({'error': 'Пароль должен содержать минимум 8 символов'}), 400
        is_valid, error_msg = validate_password_strength(new_password)
        if not is_valid:
            return jsonify({'error': error_msg}), 400
    else:
        # Генерируем случайный пароль
        alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
        new_password = ''.join(secrets.choice(alphabet) for i in range(12))
    
    user.password_hash = generate_password_hash(new_password)
    db.session.commit()
    
    return jsonify({
        'message': 'Пароль успешно сброшен',
        'new_password': new_password
    }), 200

@auth_bp.route('/api/auth/notifications/send', methods=['POST'])
@admin_required
def send_notification():
    """Отправка уведомлений пользователям (только для администраторов)"""
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'Необходимы данные для отправки уведомления'}), 400
    
    user_ids = data.get('user_ids', [])
    role = data.get('role')  # Если указана роль, отправляем всем пользователям этой роли
    title = data.get('title', 'Уведомление')
    message = data.get('message', '')
    notification_type = data.get('type', 'info')
    
    if not user_ids and not role:
        return jsonify({'error': 'Необходимо указать user_ids или role'}), 400
    
    if not message:
        return jsonify({'error': 'Сообщение обязательно'}), 400
    
    # Получаем список пользователей для отправки
    users_to_notify = []
    if role:
        users_to_notify = User.query.filter_by(role=role, is_active=True).all()
    else:
        users_to_notify = User.query.filter(User.id.in_(user_ids), User.is_active == True).all()
    
    if not users_to_notify:
        return jsonify({'error': 'Не найдено пользователей для отправки уведомления'}), 400
    
    # Отправляем уведомления через микросервис
    try:
        from services.notifications.client import NotificationClient
        notification_client = NotificationClient()
    except ImportError:
        # Если микросервис недоступен, используем прямой вызов API
        import requests
        notifications_url = os.environ.get('NOTIFICATIONS_SERVICE_URL', 'http://localhost:5001')
        notification_client = None
    
    sent_count = 0
    failed_count = 0
    
    for user in users_to_notify:
        try:
            if notification_client:
                success = notification_client.send_notification(
                    user_id=user.id,
                    title=title,
                    message=message,
                    notification_type=notification_type,
                    data={'from_admin': True, 'admin_id': current_user.id}
                )
            else:
                # Прямой вызов API уведомлений
                import requests
                notifications_url = os.environ.get('NOTIFICATIONS_SERVICE_URL', 'http://localhost:5001')
                response = requests.post(
                    f'{notifications_url}/api/v1/notifications',
                    json={
                        'user_id': user.id,
                        'type': notification_type,
                        'title': title,
                        'message': message,
                        'data': {'from_admin': True, 'admin_id': current_user.id}
                    },
                    timeout=5
                )
                success = response.status_code == 201
            
            if success:
                sent_count += 1
            else:
                failed_count += 1
        except Exception as e:
            from utils.logger import logger
            logger.error(f"Failed to send notification to user {user.id}: {e}")
            failed_count += 1
    
    return jsonify({
        'message': f'Уведомления отправлены: {sent_count} успешно, {failed_count} ошибок',
        'sent_count': sent_count,
        'failed_count': failed_count,
        'total_users': len(users_to_notify)
    }), 200

@auth_bp.route('/api/auth/change-password', methods=['POST'])
@login_required
def change_password():
    """Смена пароля текущего пользователя"""
    data = request.get_json()
    
    if not data or not all(k in data for k in ('current_password', 'new_password')):
        return jsonify({'error': 'Необходимы текущий и новый пароль'}), 400
    
    if not check_password_hash(current_user.password_hash, data['current_password']):
        return jsonify({'error': 'Неверный текущий пароль'}), 400
    
    current_user.password_hash = generate_password_hash(data['new_password'])
    db.session.commit()
    
    return jsonify({'message': 'Пароль успешно изменен'}), 200
