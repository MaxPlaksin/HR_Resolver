"""
Модели демонстрационной HR-системы: учёт испытательного срока.
Админ создаёт пользователей и задачи; пользователь сдаёт отчёты с текстом, скриншотами и статусом.
"""
from flask_sqlalchemy import SQLAlchemy
from flask_login import UserMixin
from datetime import datetime
import os

db = SQLAlchemy()


class User(UserMixin, db.Model):
    """Пользователь: admin создаёт, user — сотрудник на испытательном сроке."""
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=True)  # можно добавить позже
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default='user')  # admin | user
    full_name = db.Column(db.String(120), nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    probation_passed = db.Column(db.Boolean, default=False)  # отметка о прохождении испытательного срока
    probation_failed_at = db.Column(db.DateTime, nullable=True)  # когда отмечен как «не прошёл»
    probation_comment = db.Column(db.Text, nullable=True)    # комментарий проверяющего, почему не прошёл
    employment_start_date = db.Column(db.Date, nullable=True)   # дата принятия на работу
    probation_end_date = db.Column(db.Date, nullable=True)     # конец испытательного срока
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login = db.Column(db.DateTime)

    assigned_tasks = db.relationship('Task', backref='assignee', lazy=True, foreign_keys='Task.assignee_id')
    created_tasks = db.relationship('Task', backref='creator', lazy=True, foreign_keys='Task.created_by')
    work_reports = db.relationship('WorkReport', backref='user', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email or '',
            'role': self.role,
            'fullName': self.full_name,
            'isActive': self.is_active,
            'probationPassed': self.probation_passed,
            'probationFailedAt': self.probation_failed_at.isoformat() if self.probation_failed_at else None,
            'probationComment': self.probation_comment or '',
            'employmentStartDate': self.employment_start_date.isoformat() if self.employment_start_date else None,
            'probationEndDate': self.probation_end_date.isoformat() if self.probation_end_date else None,
            'createdAt': self.created_at.isoformat(),
            'lastLogin': self.last_login.isoformat() if self.last_login else None,
        }

    def is_admin(self):
        return self.role == 'admin'

    def __repr__(self):
        return f'<User {self.username}>'


class Task(db.Model):
    """Задача: назначена пользователю, дата постановки, срок выполнения (ставит админ). Рейтинг и комментарий админа — по задаче."""
    __tablename__ = 'tasks'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(300), nullable=False)
    description = db.Column(db.Text, nullable=False)
    set_date = db.Column(db.DateTime, nullable=False)
    due_date = db.Column(db.DateTime, nullable=False)
    assignee_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    admin_rating = db.Column(db.Integer, nullable=True)   # 1–5 баллов (только админ)
    admin_comment = db.Column(db.Text, nullable=True)     # комментарий проверки (что так/не так)

    reports = db.relationship('WorkReport', backref='task', lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'setDate': self.set_date.isoformat() if self.set_date else None,
            'dueDate': self.due_date.isoformat() if self.due_date else None,
            'assigneeId': self.assignee_id,
            'assigneeName': self.assignee.full_name if self.assignee else None,
            'createdBy': self.created_by,
            'creatorName': self.creator.full_name if self.creator else None,
            'createdAt': self.created_at.isoformat(),
            'updatedAt': self.updated_at.isoformat(),
            'reportsCount': len(self.reports),
            'adminRating': self.admin_rating,
            'adminComment': self.admin_comment or '',
        }

    def __repr__(self):
        return f'<Task {self.title}>'


class WorkReport(db.Model):
    """Отчёт о работе: что сделано, комментарий, статус (выполнил / не выполнил / в процессе), скриншоты обязательны."""
    __tablename__ = 'work_reports'

    id = db.Column(db.Integer, primary_key=True)
    task_id = db.Column(db.Integer, db.ForeignKey('tasks.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    report_text = db.Column(db.Text, nullable=False)   # что сделано
    comment = db.Column(db.Text)                       # комментарий
    status = db.Column(db.String(20), nullable=False)  # completed | not_completed | in_progress
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    archived = db.Column(db.Boolean, default=False)

    screenshots = db.relationship('ReportFile', backref='work_report', lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'taskId': self.task_id,
            'taskTitle': self.task.title if self.task else None,
            'userId': self.user_id,
            'userName': self.user.full_name if self.user else None,
            'reportText': self.report_text,
            'comment': self.comment,
            'status': self.status,
            'statusLabel': {'completed': 'Выполнил', 'not_completed': 'Не выполнил', 'in_progress': 'В процессе'}.get(self.status, self.status),
            'createdAt': self.created_at.isoformat(),
            'updatedAt': self.updated_at.isoformat(),
            'archived': self.archived,
            'screenshots': [f.to_dict() for f in self.screenshots],
            'adminRating': self.task.admin_rating if self.task else None,
            'adminComment': (self.task.admin_comment or '') if self.task else '',
        }

    def __repr__(self):
        return f'<WorkReport task={self.task_id} status={self.status}>'


class ReportFile(db.Model):
    """Скриншот/файл, прикреплённый к отчёту о работе."""
    __tablename__ = 'report_files'

    id = db.Column(db.Integer, primary_key=True)
    work_report_id = db.Column(db.Integer, db.ForeignKey('work_reports.id'), nullable=False)
    filename = db.Column(db.String(255), nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    file_size = db.Column(db.Integer)
    mime_type = db.Column(db.String(100))
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'workReportId': self.work_report_id,
            'filename': self.filename,
            'originalFilename': self.original_filename,
            'filePath': self.file_path,
            'url': f'/api/uploads/reports/{self.file_path}',
            'fileSize': self.file_size,
            'mimeType': self.mime_type,
            'uploadedAt': self.uploaded_at.isoformat(),
        }

    def __repr__(self):
        return f'<ReportFile {self.original_filename}>'
