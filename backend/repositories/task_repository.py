"""
Repository для работы с задачами
"""
from typing import List, Optional
from datetime import datetime
from models import Task, db
from utils.exceptions import NotFoundError
from utils.logger import logger


class TaskRepository:
    """Repository для задач"""
    
    @staticmethod
    def get_all(status: Optional[str] = None, department_id: Optional[int] = None) -> List[Task]:
        """Получить все задачи"""
        query = Task.query
        if status:
            query = query.filter_by(status=status)
        if department_id:
            query = query.filter_by(department_id=department_id)
        return query.order_by(Task.created_at.desc()).all()
    
    @staticmethod
    def get_by_id(task_id: int) -> Task:
        """Получить задачу по ID"""
        task = Task.query.get(task_id)
        if not task:
            raise NotFoundError("Task", str(task_id))
        return task
    
    @staticmethod
    def create(task_data: dict, created_by: int) -> Task:
        """Создать новую задачу"""
        try:
            task = Task(
                title=task_data['title'],
                description=task_data.get('description'),
                status=task_data.get('status', 'active'),
                priority=task_data.get('priority', 'medium'),
                progress=task_data.get('progress', 'not_started'),
                start_date=task_data.get('start_date'),
                due_date=task_data.get('due_date'),
                git_repository=task_data.get('git_repository'),
                server_ip=task_data.get('server_ip'),
                server_password=task_data.get('server_password'),
                ssh_key=task_data.get('ssh_key'),
                technical_spec=task_data.get('technical_spec'),
                estimated_hours=task_data.get('estimated_hours'),
                actual_hours=task_data.get('actual_hours', 0),
                created_by=created_by,
                assignee_id=task_data.get('assignee_id'),
                project_id=task_data.get('project_id'),
                stage_id=task_data.get('stage_id'),
                department_id=task_data.get('department_id')
            )
            db.session.add(task)
            db.session.commit()
            logger.info(f"Task created: {task.id} - {task.title}")
            return task
        except Exception as e:
            db.session.rollback()
            logger.error(f"Error creating task: {e}")
            raise
    
    @staticmethod
    def update(task_id: int, update_data: dict) -> Task:
        """Обновить задачу"""
        try:
            task = TaskRepository.get_by_id(task_id)
            
            # Обновляем только переданные поля
            for key, value in update_data.items():
                if value is not None and hasattr(task, key):
                    setattr(task, key, value)
            
            task.updated_at = datetime.utcnow()
            db.session.commit()
            logger.info(f"Task updated: {task.id}")
            return task
        except NotFoundError:
            raise
        except Exception as e:
            db.session.rollback()
            logger.error(f"Error updating task {task_id}: {e}")
            raise
    
    @staticmethod
    def delete(task_id: int) -> None:
        """Удалить задачу"""
        try:
            task = TaskRepository.get_by_id(task_id)
            db.session.delete(task)
            db.session.commit()
            logger.info(f"Task deleted: {task_id}")
        except NotFoundError:
            raise
        except Exception as e:
            db.session.rollback()
            logger.error(f"Error deleting task {task_id}: {e}")
            raise
    
    @staticmethod
    def archive(task_id: int) -> Task:
        """Архивировать задачу"""
        return TaskRepository.update(task_id, {'status': 'archived'})
    
    @staticmethod
    def get_by_assignee(assignee_id: int) -> List[Task]:
        """Получить задачи по исполнителю"""
        return Task.query.filter_by(assignee_id=assignee_id).all()
    
    @staticmethod
    def get_by_creator(creator_id: int) -> List[Task]:
        """Получить задачи по создателю"""
        return Task.query.filter_by(created_by=creator_id).all()
    
    @staticmethod
    def get_by_department(department_id: int) -> List[Task]:
        """Получить задачи по отделу"""
        return Task.query.filter_by(department_id=department_id).all()

