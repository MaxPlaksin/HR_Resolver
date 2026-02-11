"""
DTO для задач
"""
from dataclasses import dataclass
from datetime import datetime
from typing import Optional, List, Dict, Any
from utils.validators import (
    validate_required, validate_date, validate_priority, 
    validate_status, validate_progress
)


@dataclass
class TaskCreateDTO:
    """DTO для создания задачи"""
    title: str
    description: Optional[str] = None
    status: str = 'active'
    priority: str = 'medium'
    progress: str = 'not_started'
    start_date: Optional[datetime] = None
    due_date: Optional[datetime] = None
    git_repository: Optional[str] = None
    server_ip: Optional[str] = None
    server_password: Optional[str] = None
    ssh_key: Optional[str] = None
    technical_spec: Optional[str] = None
    estimated_hours: Optional[float] = None
    actual_hours: float = 0.0
    assignee_id: Optional[int] = None
    project_id: Optional[int] = None
    stage_id: Optional[int] = None
    department_id: Optional[int] = None
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any], created_by: int) -> 'TaskCreateDTO':
        """Создание DTO из словаря"""
        # Валидация обязательных полей
        validate_required(data.get('title'), 'title')
        
        # Валидация и парсинг дат
        start_date = None
        if data.get('startDate'):
            start_date = validate_date(data['startDate'], 'startDate')
        
        due_date = None
        if data.get('dueDate'):
            due_date = validate_date(data['dueDate'], 'dueDate')
        
        # Валидация enum полей
        priority = data.get('priority', 'medium')
        validate_priority(priority)
        
        status = data.get('status', 'active')
        validate_status(status)
        
        progress = data.get('progress', 'not_started')
        validate_progress(progress)
        
        return cls(
            title=data['title'],
            description=data.get('description'),
            status=status,
            priority=priority,
            progress=progress,
            start_date=start_date,
            due_date=due_date,
            git_repository=data.get('gitRepository'),
            server_ip=data.get('serverIp'),
            server_password=data.get('serverPassword'),
            ssh_key=data.get('sshKey'),
            technical_spec=data.get('technicalSpec'),
            estimated_hours=float(data['estimatedHours']) if data.get('estimatedHours') else None,
            actual_hours=float(data.get('actualHours', 0)),
            assignee_id=data.get('assigneeId'),
            project_id=data.get('projectId'),
            stage_id=data.get('stageId'),
            department_id=data.get('departmentId')
        )
    
    def to_dict(self) -> Dict[str, Any]:
        """Преобразование в словарь"""
        return {
            'title': self.title,
            'description': self.description,
            'status': self.status,
            'priority': self.priority,
            'progress': self.progress,
            'startDate': self.start_date.isoformat() if self.start_date else None,
            'dueDate': self.due_date.isoformat() if self.due_date else None,
            'gitRepository': self.git_repository,
            'serverIp': self.server_ip,
            'serverPassword': self.server_password,
            'sshKey': self.ssh_key,
            'technicalSpec': self.technical_spec,
            'estimatedHours': self.estimated_hours,
            'actualHours': self.actual_hours,
            'assigneeId': self.assignee_id,
            'projectId': self.project_id,
            'stageId': self.stage_id,
            'departmentId': self.department_id
        }


@dataclass
class TaskUpdateDTO:
    """DTO для обновления задачи"""
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    progress: Optional[str] = None
    start_date: Optional[datetime] = None
    due_date: Optional[datetime] = None
    git_repository: Optional[str] = None
    server_ip: Optional[str] = None
    server_password: Optional[str] = None
    ssh_key: Optional[str] = None
    technical_spec: Optional[str] = None
    estimated_hours: Optional[float] = None
    actual_hours: Optional[float] = None
    assignee_id: Optional[int] = None
    project_id: Optional[int] = None
    stage_id: Optional[int] = None
    department_id: Optional[int] = None
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'TaskUpdateDTO':
        """Создание DTO из словаря"""
        # Валидация только если поля присутствуют
        start_date = None
        if data.get('startDate'):
            try:
                start_date = validate_date(data['startDate'], 'startDate')
            except Exception as e:
                # Если дата невалидна, но это обновление - просто пропускаем её
                from utils.logger import logger
                logger.warning(f"Invalid startDate format: {data.get('startDate')}, error: {e}")
                start_date = None
        
        due_date = None
        if data.get('dueDate'):
            try:
                due_date = validate_date(data['dueDate'], 'dueDate')
            except Exception as e:
                from utils.logger import logger
                logger.warning(f"Invalid dueDate format: {data.get('dueDate')}, error: {e}")
                due_date = None
        
        if 'priority' in data and data['priority']:
            validate_priority(data['priority'])
        
        if 'status' in data and data['status']:
            validate_status(data['status'])
        
        if 'progress' in data and data['progress']:
            validate_progress(data['progress'])
        
        # Безопасное преобразование числовых полей
        estimated_hours = None
        if data.get('estimatedHours') is not None:
            try:
                estimated_hours = float(data['estimatedHours']) if data['estimatedHours'] else None
            except (ValueError, TypeError):
                estimated_hours = None
        
        actual_hours = None
        if data.get('actualHours') is not None:
            try:
                actual_hours = float(data['actualHours']) if data['actualHours'] else None
            except (ValueError, TypeError):
                actual_hours = None
        
        # Безопасное преобразование ID полей
        assignee_id = data.get('assigneeId')
        if assignee_id is not None and assignee_id != '':
            try:
                assignee_id = int(assignee_id) if assignee_id else None
            except (ValueError, TypeError):
                assignee_id = None
        else:
            assignee_id = None
        
        project_id = data.get('projectId')
        if project_id is not None and project_id != '':
            try:
                project_id = int(project_id) if project_id else None
            except (ValueError, TypeError):
                project_id = None
        else:
            project_id = None
        
        stage_id = data.get('stageId')
        if stage_id is not None and stage_id != '':
            try:
                stage_id = int(stage_id) if stage_id else None
            except (ValueError, TypeError):
                stage_id = None
        else:
            stage_id = None
        
        department_id = data.get('departmentId')
        if department_id is not None and department_id != '':
            try:
                department_id = int(department_id) if department_id else None
            except (ValueError, TypeError):
                department_id = None
        else:
            department_id = None
        
        return cls(
            title=data.get('title'),
            description=data.get('description'),
            status=data.get('status'),
            priority=data.get('priority'),
            progress=data.get('progress'),
            start_date=start_date,
            due_date=due_date,
            git_repository=data.get('gitRepository'),
            server_ip=data.get('serverIp'),
            server_password=data.get('serverPassword'),
            ssh_key=data.get('sshKey'),
            technical_spec=data.get('technicalSpec'),
            estimated_hours=estimated_hours,
            actual_hours=actual_hours,
            assignee_id=assignee_id,
            project_id=project_id,
            stage_id=stage_id,
            department_id=department_id
        )

