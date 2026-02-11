"""
Сервис для работы с задачами
"""
from typing import List, Optional
from repositories.task_repository import TaskRepository
from dto.task_dto import TaskCreateDTO, TaskUpdateDTO
from utils.exceptions import ValidationError, ForbiddenError
from utils.logger import logger
from flask_login import current_user


class TaskService:
    """Сервис для управления задачами"""
    
    def __init__(self):
        self.repository = TaskRepository()
    
    def get_all_tasks(self, status: Optional[str] = None) -> List[dict]:
        """Получить все задачи"""
        tasks = self.repository.get_all(status)
        return [task.to_dict() for task in tasks]
    
    def get_tasks_by_department(self, department_id: int) -> List[dict]:
        """Получить задачи по отделу. Скрытые пользователи фильтруются."""
        tasks = self.repository.get_by_department(department_id)
        hidden_user = User.query.filter_by(username="m.plaksin").first()
        if hidden_user:
            hidden_id = hidden_user.id
            if current_user.id == hidden_id:
                tasks = [t for t in tasks if t.created_by == hidden_id or t.assignee_id == hidden_id]
            elif not current_user.is_admin():
                tasks = [t for t in tasks if t.created_by != hidden_id and t.assignee_id != hidden_id]
        return [task.to_dict() for task in tasks]
    
    def get_task_by_id(self, task_id: int) -> dict:
        """Получить задачу по ID"""
        task = self.repository.get_by_id(task_id)
        return task.to_dict()
    
    def create_task(self, task_dto: TaskCreateDTO) -> dict:
        """Создать новую задачу"""
        # Проверка прав доступа - все авторизованные пользователи могут создавать задачи
        if not current_user.is_authenticated:
            raise ForbiddenError("Authentication required")
        
        # Преобразуем DTO в словарь для repository
        task_data = {
            'title': task_dto.title,
            'description': task_dto.description,
            'status': task_dto.status,
            'priority': task_dto.priority,
            'progress': task_dto.progress,
            'start_date': task_dto.start_date,
            'due_date': task_dto.due_date,
            'git_repository': task_dto.git_repository,
            'server_ip': task_dto.server_ip,
            'server_password': task_dto.server_password,
            'ssh_key': task_dto.ssh_key,
            'technical_spec': task_dto.technical_spec,
            'estimated_hours': task_dto.estimated_hours,
            'actual_hours': task_dto.actual_hours,
            'assignee_id': task_dto.assignee_id,
            'project_id': task_dto.project_id,
            'stage_id': task_dto.stage_id,
            'department_id': task_dto.department_id
        }
        
        task = self.repository.create(task_data, current_user.id)
        
        # Отправляем уведомление (асинхронно через микросервис)
        self._notify_task_created(task)
        
        return task.to_dict()
    
    def update_task(self, task_id: int, update_dto: TaskUpdateDTO) -> dict:
        """Обновить задачу"""
        # Проверка прав доступа
        task = self.repository.get_by_id(task_id)
        
        if not current_user.is_authenticated:
            raise ForbiddenError("Authentication required")
        
        # Создатель, исполнитель, админ или менеджер могут обновлять
        # Разработчик может обновлять только свои задачи или задачи, где он исполнитель
        can_update = (
            task.created_by == current_user.id or 
            task.assignee_id == current_user.id or 
            current_user.is_admin() or 
            current_user.is_manager()
        )
        
        if not can_update:
            raise ForbiddenError("You don't have permission to update this task")
        
        # Преобразуем DTO в словарь для repository
        update_data = {}
        for field in ['title', 'description', 'status', 'priority', 'progress',
                      'start_date', 'due_date', 'git_repository', 'server_ip',
                      'server_password', 'ssh_key', 'technical_spec',
                      'estimated_hours', 'actual_hours', 'assignee_id',
                      'project_id', 'stage_id', 'department_id']:
            value = getattr(update_dto, field, None)
            if value is not None:
                update_data[field] = value
        
        task = self.repository.update(task_id, update_data)
        
        # Отправляем уведомление об изменении
        self._notify_task_updated(task)
        
        return task.to_dict()
    
    def delete_task(self, task_id: int) -> None:
        """Удалить задачу"""
        task = self.repository.get_by_id(task_id)
        
        if not current_user.is_authenticated:
            raise ForbiddenError("Authentication required")
        
        # Только админ или менеджер могут удалять (разработчики не могут)
        if not (current_user.is_admin() or current_user.is_manager()):
            raise ForbiddenError("Only admins and managers can delete tasks")
        
        self.repository.delete(task_id)
    
    def archive_task(self, task_id: int) -> dict:
        """Архивировать задачу"""
        task = self.repository.archive(task_id)
        return task.to_dict()
    
    def _notify_task_created(self, task) -> None:
        """Отправить уведомление о создании задачи (асинхронно)"""
        try:
            # Импортируем клиент микросервиса нотификаций
            from services.notifications.client import NotificationClient
            
            client = NotificationClient()
            client.send_task_created_notification(task)
        except Exception as e:
            logger.warning(f"Failed to send notification: {e}")
    
    def _notify_task_updated(self, task) -> None:
        """Отправить уведомление об обновлении задачи (асинхронно)"""
        try:
            from services.notifications.client import NotificationClient
            
            client = NotificationClient()
            client.send_task_updated_notification(task)
        except Exception as e:
            logger.warning(f"Failed to send notification: {e}")

