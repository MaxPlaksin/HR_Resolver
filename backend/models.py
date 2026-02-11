from flask_sqlalchemy import SQLAlchemy
from flask_login import UserMixin
from datetime import datetime
from cryptography.fernet import Fernet
import os
import base64

db = SQLAlchemy()

# Ключ для шифрования (в продакшене должен быть в переменных окружения)
def get_encryption_key():
    key = os.environ.get('ENCRYPTION_KEY')
    if not key:
        # Генерируем ключ для разработки (НЕ использовать в продакшене!)
        key = Fernet.generate_key()
        os.environ['ENCRYPTION_KEY'] = key.decode()
    if isinstance(key, str):
        key = key.encode()
    return key

def get_cipher():
    return Fernet(get_encryption_key())

def encrypt_data(data):
    """Шифрует данные"""
    if not data:
        return None
    cipher = get_cipher()
    return cipher.encrypt(data.encode()).decode()

def decrypt_data(encrypted_data):
    """Расшифровывает данные"""
    if not encrypted_data:
        return None
    try:
        cipher = get_cipher()
        return cipher.decrypt(encrypted_data.encode()).decode()
    except Exception as e:
        # Логируем ошибку расшифровки, но не раскрываем детали
        from utils.logger import logger
        logger.warning(f"Ошибка расшифровки данных: {type(e).__name__}")
        return None

class Department(db.Model):
    """Отделы разработки"""
    __tablename__ = 'departments'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)
    description = db.Column(db.String(500))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Связь с пользователями
    users = db.relationship('User', backref='department', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'createdAt': self.created_at.isoformat(),
            'usersCount': len(self.users) if self.users else 0
        }
    
    def __repr__(self):
        return f'<Department {self.name}>'

class User(UserMixin, db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(50), nullable=False, default='developer')  # admin, manager, developer
    full_name = db.Column(db.String(120), nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login = db.Column(db.DateTime)
    avatar_path = db.Column(db.String(500))  # Путь к аватару
    department_id = db.Column(db.Integer, db.ForeignKey('departments.id'), nullable=True)  # Отдел разработки
    
    # Связь с задачами
    assigned_tasks = db.relationship('Task', backref='assignee', lazy=True, foreign_keys='Task.assignee_id')
    created_tasks = db.relationship('Task', backref='creator', lazy=True, foreign_keys='Task.created_by')
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'fullName': self.full_name,
            'isActive': self.is_active,
            'createdAt': self.created_at.isoformat(),
            'departmentId': self.department_id,
            'departmentName': self.department.name if self.department else None,
            'lastLogin': self.last_login.isoformat() if self.last_login else None,
            'avatarPath': self.avatar_path
        }
    
    def has_role(self, role):
        """Проверяет, есть ли у пользователя определенная роль"""
        return self.role == role
    
    def is_admin(self):
        """Проверяет, является ли пользователь администратором"""
        return self.role == 'admin'
    
    def is_manager(self):
        """Проверяет, является ли пользователь менеджером"""
        return self.role == 'manager'
    
    def is_developer(self):
        """Проверяет, является ли пользователь разработчиком"""
        return self.role == 'developer'
    
    def can_view_analytics(self):
        """Проверяет, может ли пользователь просматривать аналитику"""
        return self.is_admin()
    
    def __repr__(self):
        return f'<User {self.username}>'

class Task(db.Model):
    __tablename__ = 'tasks'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    status = db.Column(db.String(20), default='active')
    priority = db.Column(db.String(20), default='medium')
    progress = db.Column(db.String(20), default='not_started')  # not_started, in_progress, testing, completed
    start_date = db.Column(db.DateTime)
    due_date = db.Column(db.DateTime)
    git_repository = db.Column(db.String(500))
    server_ip = db.Column(db.String(100))  # IP адрес сервера
    server_password = db.Column(db.String(200))  # Пароль для SSH
    ssh_key = db.Column(db.Text)
    technical_spec = db.Column(db.Text)
    estimated_hours = db.Column(db.Float)  # Оценка времени в часах
    actual_hours = db.Column(db.Float, default=0)  # Фактическое время в часах
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Связи с пользователями
    assignee_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    # Связь с проектом и стадией
    project_id = db.Column(db.Integer, db.ForeignKey('projects.id'), nullable=True)
    stage_id = db.Column(db.Integer, db.ForeignKey('project_stages.id'), nullable=True)
    
    # Связь с отделом (если задача назначена на отдел, а не на конкретного разработчика)
    department_id = db.Column(db.Integer, db.ForeignKey('departments.id'), nullable=True)
    department = db.relationship('Department', backref='tasks', lazy=True)
    
    def to_dict(self):
        result = {
            'id': self.id,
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
            'createdAt': self.created_at.isoformat(),
            'updatedAt': self.updated_at.isoformat(),
            'assigneeId': self.assignee_id,
            'assigneeName': self.assignee.full_name if self.assignee else None,
            'createdBy': self.created_by,
            'creatorName': self.creator.full_name if self.creator else None,
            'projectId': self.project_id,
            'projectName': self.project.name if self.project else None,
            'stageId': self.stage_id,
            'stageName': self.stage.name if self.stage else None,
            'departmentId': self.department_id,
            'departmentName': self.department.name if self.department else None,
            'files': [file.to_dict() for file in self.files]
        }
        
        return result
    
    def __repr__(self):
        return f'<Task {self.title}>'

class TaskFile(db.Model):
    __tablename__ = 'task_files'
    
    id = db.Column(db.Integer, primary_key=True)
    task_id = db.Column(db.Integer, db.ForeignKey('tasks.id'), nullable=False)
    filename = db.Column(db.String(255), nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    file_size = db.Column(db.Integer)
    mime_type = db.Column(db.String(100))
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationship
    task = db.relationship('Task', backref=db.backref('files', lazy=True, cascade="all, delete-orphan"))
    
    def to_dict(self):
        return {
            'id': self.id,
            'taskId': self.task_id,
            'filename': self.filename,
            'originalFilename': self.original_filename,
            'filePath': self.file_path,
            'fileSize': self.file_size,
            'mimeType': self.mime_type,
            'uploadedAt': self.uploaded_at.isoformat()
        }
    
    def __repr__(self):
        return f'<TaskFile {self.original_filename}>'

# Стадии проекта
PROJECT_STAGES = {
    'idea': 'Идея',
    'mvp': 'MVP',
    'specification': 'ТЗ',
    'implementation': 'Реализация',
    'testing': 'Тестирование',
    'production': 'Продакшен'
}

class Project(db.Model):
    __tablename__ = 'projects'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    status = db.Column(db.String(20), default='active')  # active, completed, archived
    current_stage = db.Column(db.String(50), default='idea')  # idea, mvp, specification, implementation, testing, production
    
    # Защищенные данные (зашифрованы)
    git_repository_encrypted = db.Column(db.Text)  # Зашифрованный URL репозитория
    git_username_encrypted = db.Column(db.Text)  # Зашифрованное имя пользователя Git
    git_token_encrypted = db.Column(db.Text)  # Зашифрованный токен Git
    
    server_ip_encrypted = db.Column(db.Text)  # Зашифрованный IP сервера
    server_domain_encrypted = db.Column(db.Text)  # Зашифрованный домен
    server_username_encrypted = db.Column(db.Text)  # Зашифрованное имя пользователя сервера
    server_password_encrypted = db.Column(db.Text)  # Зашифрованный пароль сервера
    ssh_key_encrypted = db.Column(db.Text)  # Зашифрованный SSH ключ
    
    # API токены (JSON с названиями API и токенами)
    api_tokens_encrypted = db.Column(db.Text)  # Зашифрованный JSON: {"API_NAME": "token", ...}
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Связи
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    creator = db.relationship('User', foreign_keys=[created_by], backref='created_projects')
    
    # Связь со стадиями
    stages = db.relationship('ProjectStage', backref='project', lazy=True, cascade='all, delete-orphan', order_by='ProjectStage.order')
    
    # Связь с задачами
    tasks = db.relationship('Task', backref='project', lazy=True, foreign_keys='Task.project_id')
    
    def to_dict(self, include_encrypted=False):
        """Преобразует проект в словарь"""
        data = {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'status': self.status,
            'currentStage': self.current_stage,
            'currentStageLabel': PROJECT_STAGES.get(self.current_stage, self.current_stage),
            'createdAt': self.created_at.isoformat(),
            'updatedAt': self.updated_at.isoformat(),
            'createdBy': self.created_by,
            'creatorName': self.creator.full_name if self.creator else None,
            'stages': [stage.to_dict() for stage in self.stages],
            'tasksCount': len(self.tasks) if self.tasks else 0
        }
        
        # Расшифровываем данные только если запрошено
        if include_encrypted:
            data['gitRepository'] = decrypt_data(self.git_repository_encrypted)
            data['gitUsername'] = decrypt_data(self.git_username_encrypted)
            data['gitToken'] = decrypt_data(self.git_token_encrypted)
            data['serverIp'] = decrypt_data(self.server_ip_encrypted)
            data['serverDomain'] = decrypt_data(self.server_domain_encrypted)
            data['serverUsername'] = decrypt_data(self.server_username_encrypted)
            data['serverPassword'] = decrypt_data(self.server_password_encrypted)
            data['sshKey'] = decrypt_data(self.ssh_key_encrypted)
            
            # Расшифровываем API токены
            api_tokens_json = decrypt_data(self.api_tokens_encrypted)
            if api_tokens_json:
                import json
                try:
                    data['apiTokens'] = json.loads(api_tokens_json)
                except:
                    data['apiTokens'] = {}
            else:
                data['apiTokens'] = {}
        else:
            # Показываем только наличие данных (без самих данных)
            data['hasGitRepository'] = bool(self.git_repository_encrypted)
            data['hasServerData'] = bool(self.server_ip_encrypted)
            data['hasApiTokens'] = bool(self.api_tokens_encrypted)
        
        return data
    
    def set_git_data(self, repository, username=None, token=None):
        """Устанавливает данные Git с шифрованием"""
        self.git_repository_encrypted = encrypt_data(repository) if repository else None
        self.git_username_encrypted = encrypt_data(username) if username else None
        self.git_token_encrypted = encrypt_data(token) if token else None
    
    def set_server_data(self, ip=None, domain=None, username=None, password=None, ssh_key=None):
        """Устанавливает данные сервера с шифрованием"""
        self.server_ip_encrypted = encrypt_data(ip) if ip else None
        self.server_domain_encrypted = encrypt_data(domain) if domain else None
        self.server_username_encrypted = encrypt_data(username) if username else None
        self.server_password_encrypted = encrypt_data(password) if password else None
        self.ssh_key_encrypted = encrypt_data(ssh_key) if ssh_key else None
    
    def set_api_tokens(self, tokens_dict):
        """Устанавливает API токены с шифрованием"""
        import json
        if tokens_dict:
            self.api_tokens_encrypted = encrypt_data(json.dumps(tokens_dict))
        else:
            self.api_tokens_encrypted = None
    
    def __repr__(self):
        return f'<Project {self.name}>'

class ProjectStage(db.Model):
    __tablename__ = 'project_stages'
    
    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('projects.id'), nullable=False)
    stage_type = db.Column(db.String(50), nullable=False)  # idea, mvp, specification, implementation, testing, production
    name = db.Column(db.String(200), nullable=False)  # Название стадии
    description = db.Column(db.Text)
    order = db.Column(db.Integer, default=0)  # Порядок отображения
    status = db.Column(db.String(20), default='not_started')  # not_started, in_progress, completed
    start_date = db.Column(db.DateTime)
    end_date = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Связь с задачами
    tasks = db.relationship('Task', backref='stage', lazy=True, foreign_keys='Task.stage_id')
    
    def to_dict(self):
        return {
            'id': self.id,
            'projectId': self.project_id,
            'stageType': self.stage_type,
            'stageTypeLabel': PROJECT_STAGES.get(self.stage_type, self.stage_type),
            'name': self.name,
            'description': self.description,
            'order': self.order,
            'status': self.status,
            'startDate': self.start_date.isoformat() if self.start_date else None,
            'endDate': self.end_date.isoformat() if self.end_date else None,
            'createdAt': self.created_at.isoformat(),
            'updatedAt': self.updated_at.isoformat(),
            'tasksCount': len(self.tasks) if self.tasks else 0
        }
    
    def __repr__(self):
        return f'<ProjectStage {self.name} ({self.stage_type})>'
