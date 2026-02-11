"""
Микросервис нотификаций
Поддерживает WebSocket для real-time уведомлений и отправку email
Использует Redis для хранения уведомлений
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO, emit
from flask_mail import Mail, Message
import os
from datetime import datetime, timedelta
import json
import redis
from typing import Dict, List, Optional

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'notifications-secret-key')
CORS(app, supports_credentials=True)

# Конфигурация Redis
REDIS_URL = os.environ.get('REDIS_URL', 'redis://localhost:6379/0')
redis_client = None
try:
    redis_client = redis.from_url(REDIS_URL, decode_responses=True)
    redis_client.ping()  # Проверка подключения
except Exception as e:
    print(f"Warning: Redis connection failed: {e}. Using in-memory storage.")
    redis_client = None

# Конфигурация email
app.config['MAIL_SERVER'] = os.environ.get('SMTP_HOST', '')
app.config['MAIL_PORT'] = int(os.environ.get('SMTP_PORT', 587))
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = os.environ.get('SMTP_USER', '')
app.config['MAIL_PASSWORD'] = os.environ.get('SMTP_PASSWORD', '')
app.config['MAIL_DEFAULT_SENDER'] = os.environ.get('SMTP_FROM', 'noreply@taskmanager.com')

mail = None
if app.config['MAIL_SERVER']:
    try:
        mail = Mail(app)
    except Exception as e:
        print(f"Warning: Mail configuration failed: {e}")

# Инициализация SocketIO для WebSocket
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading')

# Подключенные клиенты
connected_clients = {}

# In-memory fallback хранилище (если Redis недоступен)
notifications_store = {}


@app.route('/api/v1/health', methods=['GET'])
def health_check():
    """Проверка здоровья сервиса"""
    return jsonify({
        'status': 'healthy',
        'service': 'notifications',
        'timestamp': datetime.utcnow().isoformat(),
        'connected_clients': len(connected_clients)
    })


def save_notification(notification: Dict) -> None:
    """Сохранить уведомление в Redis или in-memory"""
    if redis_client:
        key = f"notification:{notification['id']}"
        redis_client.setex(key, timedelta(days=30), json.dumps(notification))
        # Добавляем в список уведомлений пользователя
        user_key = f"user_notifications:{notification['user_id']}"
        redis_client.sadd(user_key, notification['id'])
        redis_client.expire(user_key, timedelta(days=30))
    else:
        notifications_store[notification['id']] = notification


def get_user_notifications_from_store(user_id: int) -> List[Dict]:
    """Получить уведомления пользователя из хранилища"""
    if redis_client:
        user_key = f"user_notifications:{user_id}"
        notification_ids = redis_client.smembers(user_key)
        notifications = []
        for nid in notification_ids:
            key = f"notification:{nid}"
            data = redis_client.get(key)
            if data:
                notifications.append(json.loads(data))
        return notifications
    else:
        return [n for n in notifications_store.values() if n['user_id'] == user_id]


@app.route('/api/v1/notifications', methods=['POST'])
def create_notification():
    """Создать уведомление"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        user_id = data.get('user_id')
        if not user_id:
            return jsonify({'error': 'user_id is required'}), 400
        
        # Генерируем ID
        notification_id = int(datetime.utcnow().timestamp() * 1000)  # Используем timestamp как ID
        
        notification = {
            'id': notification_id,
            'user_id': user_id,
            'type': data.get('type', 'info'),  # info, warning, error, success
            'title': data.get('title', 'Уведомление'),
            'message': data.get('message', ''),
            'data': data.get('data', {}),
            'read': False,
            'created_at': datetime.utcnow().isoformat()
        }
        
        # Сохраняем уведомление
        save_notification(notification)
        
        # Отправляем через WebSocket если пользователь подключен
        if user_id in connected_clients:
            socketio.emit('notification', notification, room=connected_clients[user_id])
        
        # Отправляем email если настроен и указан email
        email = data.get('email')
        if email and mail:
            try:
                send_notification_email(email, notification)
            except Exception as e:
                print(f"Error sending email notification: {e}")
        
        return jsonify(notification), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


def send_notification_email(email: str, notification: Dict) -> None:
    """Отправить уведомление по email"""
    if not mail:
        return
    
    try:
        msg = Message(
            subject=notification.get('title', 'Уведомление'),
            recipients=[email],
            body=f"{notification.get('message', '')}\n\nДата: {notification.get('created_at', '')}"
        )
        mail.send(msg)
    except Exception as e:
        print(f"Error sending email: {e}")


@app.route('/api/v1/notifications/<int:user_id>', methods=['GET'])
def get_user_notifications(user_id):
    """Получить уведомления пользователя"""
    user_notifications = get_user_notifications_from_store(user_id)
    
    # Сортируем по дате создания (новые первые)
    user_notifications.sort(key=lambda x: x.get('created_at', ''), reverse=True)
    
    return jsonify({
        'notifications': user_notifications,
        'unread_count': sum(1 for n in user_notifications if not n.get('read', False))
    })


@app.route('/api/v1/notifications/<int:notification_id>/read', methods=['PUT'])
def mark_as_read(notification_id):
    """Отметить уведомление как прочитанное"""
    if redis_client:
        key = f"notification:{notification_id}"
        data = redis_client.get(key)
        if data:
            notification = json.loads(data)
            notification['read'] = True
            redis_client.setex(key, timedelta(days=30), json.dumps(notification))
            return jsonify(notification)
    else:
        if notification_id in notifications_store:
            notifications_store[notification_id]['read'] = True
            return jsonify(notifications_store[notification_id])
    
    return jsonify({'error': 'Notification not found'}), 404


@app.route('/api/v1/notifications/<int:user_id>/read-all', methods=['PUT'])
def mark_all_as_read(user_id):
    """Отметить все уведомления пользователя как прочитанные"""
    count = 0
    notifications = get_user_notifications_from_store(user_id)
    
    for notification in notifications:
        if not notification.get('read', False):
            notification['read'] = True
            save_notification(notification)
            count += 1
    
    return jsonify({'marked_read': count})


# WebSocket события
@socketio.on('connect')
def handle_connect(auth):
    """Обработка подключения клиента"""
    user_id = None
    if auth:
        user_id = auth.get('user_id')
    elif request.args:
        user_id = request.args.get('user_id', type=int)
    
    if user_id:
        connected_clients[user_id] = request.sid
        emit('connected', {'status': 'connected', 'user_id': user_id})


@socketio.on('disconnect')
def handle_disconnect():
    """Обработка отключения клиента"""
    user_id = None
    for uid, sid in list(connected_clients.items()):
        if sid == request.sid:
            user_id = uid
            del connected_clients[uid]
            break


@socketio.on('subscribe')
def handle_subscribe(data):
    """Подписка на уведомления"""
    user_id = data.get('user_id')
    if user_id:
        connected_clients[user_id] = request.sid
        emit('subscribed', {'user_id': user_id})


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    socketio.run(app, host='0.0.0.0', port=port, debug=True, allow_unsafe_werkzeug=True)

