"""
API endpoints для системы переписки между сотрудниками
"""
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from models import db, User
from utils.logger import logger
from datetime import datetime
import json

messages_bp = Blueprint('messages', __name__)

# Временное хранилище сообщений (в продакшене использовать Redis или БД)
# Структура: {project_id: [{id, from_user, to_user, message, created_at, context}]}
messages_store = {}

@messages_bp.route('/messages/project/<int:project_id>', methods=['GET'])
@login_required
def get_project_messages(project_id):
    """Получить сообщения по проекту"""
    try:
        project_messages = messages_store.get(project_id, [])
        # Фильтруем только сообщения, где текущий пользователь участвует
        user_messages = [
            msg for msg in project_messages 
            if msg.get('from_user_id') == current_user.id or msg.get('to_user_id') == current_user.id
        ]
        return jsonify(user_messages), 200
    except Exception as e:
        logger.error(f"Ошибка получения сообщений: {str(e)}")
        return jsonify({'error': 'Ошибка получения сообщений'}), 500

@messages_bp.route('/messages/project/<int:project_id>', methods=['POST'])
@login_required
def send_project_message(project_id):
    """Отправить сообщение по проекту"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        to_user_id = data.get('to_user_id')
        message = data.get('message')
        context = data.get('context', {})  # Контекст из проекта
        
        if not to_user_id or not message:
            return jsonify({'error': 'Необходимо указать получателя и сообщение'}), 400
        
        # Валидация длины сообщения
        if len(message.strip()) == 0:
            return jsonify({'error': 'Сообщение не может быть пустым'}), 400
        
        MAX_MESSAGE_LENGTH = 5000
        if len(message) > MAX_MESSAGE_LENGTH:
            return jsonify({'error': f'Сообщение слишком длинное (максимум {MAX_MESSAGE_LENGTH} символов)'}), 400
        
        # Проверяем, что получатель существует
        to_user = User.query.get(to_user_id)
        if not to_user:
            return jsonify({'error': 'Получатель не найден'}), 404
        
        # Проверяем, что получатель - менеджер или админ (разработчик может писать только менеджерам)
        if current_user.is_developer() and not (to_user.is_manager() or to_user.is_admin()):
            return jsonify({'error': 'Разработчики могут писать только менеджерам и администраторам'}), 403
        
        # Создаем сообщение
        new_message = {
            'id': len(messages_store.get(project_id, [])) + 1,
            'project_id': project_id,
            'from_user_id': current_user.id,
            'from_user_name': current_user.full_name,
            'to_user_id': to_user_id,
            'to_user_name': to_user.full_name,
            'message': message,
            'context': context,
            'created_at': datetime.utcnow().isoformat(),
            'read': False
        }
        
        # Сохраняем сообщение
        if project_id not in messages_store:
            messages_store[project_id] = []
        messages_store[project_id].append(new_message)
        
        logger.info(f"Сообщение отправлено от {current_user.username} к {to_user.username} по проекту {project_id}")
        return jsonify(new_message), 201
        
    except Exception as e:
        logger.error(f"Ошибка отправки сообщения: {str(e)}")
        return jsonify({'error': 'Ошибка отправки сообщения'}), 500

@messages_bp.route('/messages/<int:message_id>/read', methods=['POST'])
@login_required
def mark_message_read(message_id):
    """Отметить сообщение как прочитанное"""
    try:
        # Ищем сообщение во всех проектах
        for project_id, messages in messages_store.items():
            for msg in messages:
                if msg['id'] == message_id and msg['to_user_id'] == current_user.id:
                    msg['read'] = True
                    return jsonify({'message': 'Сообщение отмечено как прочитанное'}), 200
        
        return jsonify({'error': 'Сообщение не найдено'}), 404
    except Exception as e:
        logger.error(f"Ошибка отметки сообщения: {str(e)}")
        return jsonify({'error': 'Ошибка отметки сообщения'}), 500

@messages_bp.route('/messages/unread', methods=['GET'])
@login_required
def get_unread_messages():
    """Получить непрочитанные сообщения текущего пользователя"""
    try:
        unread_messages = []
        for project_id, messages in messages_store.items():
            for msg in messages:
                if msg['to_user_id'] == current_user.id and not msg.get('read', False):
                    unread_messages.append(msg)
        
        return jsonify(unread_messages), 200
    except Exception as e:
        logger.error(f"Ошибка получения непрочитанных сообщений: {str(e)}")
        return jsonify({'error': 'Ошибка получения сообщений'}), 500

@messages_bp.route('/messages/project/<int:project_id>/count', methods=['GET'])
@login_required
def get_project_messages_count(project_id):
    """Получить количество сообщений по проекту (всего и непрочитанных)"""
    try:
        project_messages = messages_store.get(project_id, [])
        # Фильтруем только сообщения, где текущий пользователь участвует
        user_messages = [
            msg for msg in project_messages 
            if msg.get('from_user_id') == current_user.id or msg.get('to_user_id') == current_user.id
        ]
        
        total_count = len(user_messages)
        unread_count = len([
            msg for msg in user_messages 
            if msg.get('to_user_id') == current_user.id and not msg.get('read', False)
        ])
        
        return jsonify({
            'total': total_count,
            'unread': unread_count
        }), 200
    except Exception as e:
        logger.error(f"Ошибка получения количества сообщений: {str(e)}")
        return jsonify({'error': 'Ошибка получения количества сообщений'}), 500

