"""
Клиент для взаимодействия с микросервисом нотификаций
"""
import requests
from typing import Dict, Any, Optional
import os
import sys

# Добавляем путь к backend для импорта утилит
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../../backend'))

try:
    from utils.logger import logger
except ImportError:
    import logging
    logger = logging.getLogger(__name__)


class NotificationClient:
    """Клиент для отправки уведомлений"""
    
    def __init__(self):
        self.base_url = os.environ.get(
            'NOTIFICATIONS_SERVICE_URL', 
            'http://localhost:5001'
        )
        self.timeout = 5
    
    def _send_request(self, method: str, endpoint: str, data: Optional[Dict] = None) -> Optional[Dict]:
        """Отправка HTTP запроса"""
        try:
            url = f"{self.base_url}{endpoint}"
            response = requests.request(
                method=method,
                url=url,
                json=data,
                timeout=self.timeout
            )
            response.raise_for_status()
            return response.json() if response.content else None
        except requests.exceptions.RequestException as e:
            logger.warning(f"Failed to send notification request: {e}")
            return None
    
    def send_notification(self, user_id: int, title: str, message: str, 
                         notification_type: str = 'info', data: Optional[Dict] = None) -> bool:
        """Отправить уведомление"""
        payload = {
            'user_id': user_id,
            'type': notification_type,
            'title': title,
            'message': message,
            'data': data or {}
        }
        
        result = self._send_request('POST', '/api/v1/notifications', payload)
        return result is not None
    
    def send_task_created_notification(self, task) -> bool:
        """Уведомление о создании задачи"""
        if task.assignee_id:
            return self.send_notification(
                user_id=task.assignee_id,
                title='Новая задача',
                message=f'Вам назначена задача: {task.title}',
                notification_type='info',
                data={'task_id': task.id, 'type': 'task_created'}
            )
        return False
    
    def send_task_updated_notification(self, task) -> bool:
        """Уведомление об обновлении задачи"""
        notifications_sent = []
        
        # Уведомляем исполнителя
        if task.assignee_id:
            notifications_sent.append(self.send_notification(
                user_id=task.assignee_id,
                title='Задача обновлена',
                message=f'Задача "{task.title}" была обновлена',
                notification_type='info',
                data={'task_id': task.id, 'type': 'task_updated'}
            ))
        
        # Уведомляем создателя (если он не исполнитель)
        if task.created_by and task.created_by != task.assignee_id:
            notifications_sent.append(self.send_notification(
                user_id=task.created_by,
                title='Задача обновлена',
                message=f'Задача "{task.title}" была обновлена',
                notification_type='info',
                data={'task_id': task.id, 'type': 'task_updated'}
            ))
        
        return any(notifications_sent)
    
    def send_task_due_soon_notification(self, task, days_left: int) -> bool:
        """Уведомление о приближающемся дедлайне"""
        if task.assignee_id:
            return self.send_notification(
                user_id=task.assignee_id,
                title='Приближается дедлайн',
                message=f'До дедлайна задачи "{task.title}" осталось {days_left} дней',
                notification_type='warning',
                data={'task_id': task.id, 'type': 'task_due_soon', 'days_left': days_left}
            )
        return False

