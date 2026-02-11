"""
Кастомные исключения для приложения
"""
from typing import Optional


class TaskManagerException(Exception):
    """Базовое исключение для приложения"""
    def __init__(self, message: str, status_code: int = 500, error_code: Optional[str] = None):
        self.message = message
        self.status_code = status_code
        self.error_code = error_code
        super().__init__(self.message)


class ValidationError(TaskManagerException):
    """Ошибка валидации данных"""
    def __init__(self, message: str, field: Optional[str] = None):
        self.field = field
        super().__init__(message, status_code=400, error_code='VALIDATION_ERROR')


class NotFoundError(TaskManagerException):
    """Ресурс не найден"""
    def __init__(self, resource: str, resource_id: Optional[str] = None):
        message = f"{resource} not found"
        if resource_id:
            message += f" (id: {resource_id})"
        super().__init__(message, status_code=404, error_code='NOT_FOUND')


class UnauthorizedError(TaskManagerException):
    """Ошибка авторизации"""
    def __init__(self, message: str = "Unauthorized"):
        super().__init__(message, status_code=401, error_code='UNAUTHORIZED')


class ForbiddenError(TaskManagerException):
    """Доступ запрещен"""
    def __init__(self, message: str = "Forbidden"):
        super().__init__(message, status_code=403, error_code='FORBIDDEN')


class ConflictError(TaskManagerException):
    """Конфликт ресурсов"""
    def __init__(self, message: str):
        super().__init__(message, status_code=409, error_code='CONFLICT')

