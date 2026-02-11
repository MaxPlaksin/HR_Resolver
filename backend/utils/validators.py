"""
Валидаторы для данных
"""
from datetime import datetime
from typing import Any, Optional
from utils.exceptions import ValidationError


def validate_required(value: Any, field_name: str) -> None:
    """Проверка обязательного поля"""
    if value is None or (isinstance(value, str) and not value.strip()):
        raise ValidationError(f"{field_name} is required", field=field_name)


def validate_email(email: str) -> None:
    """Валидация email"""
    import re
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(pattern, email):
        raise ValidationError("Invalid email format", field="email")


def validate_date(date_str: str, field_name: str) -> datetime:
    """Валидация и парсинг даты"""
    try:
        return datetime.fromisoformat(date_str.replace('Z', '+00:00'))
    except (ValueError, AttributeError) as e:
        raise ValidationError(f"Invalid date format for {field_name}", field=field_name)


def validate_priority(priority: str) -> None:
    """Валидация приоритета"""
    valid_priorities = ['low', 'medium', 'high']
    if priority not in valid_priorities:
        raise ValidationError(
            f"Priority must be one of: {', '.join(valid_priorities)}",
            field="priority"
        )


def validate_status(status: str) -> None:
    """Валидация статуса"""
    valid_statuses = ['active', 'completed', 'archived']
    if status not in valid_statuses:
        raise ValidationError(
            f"Status must be one of: {', '.join(valid_statuses)}",
            field="status"
        )


def validate_progress(progress: str) -> None:
    """Валидация прогресса"""
    valid_progress = ['not_started', 'in_progress', 'testing', 'completed']
    if progress not in valid_progress:
        raise ValidationError(
            f"Progress must be one of: {', '.join(valid_progress)}",
            field="progress"
        )


def validate_role(role: str) -> None:
    """Валидация роли"""
    valid_roles = ['admin', 'manager', 'developer']
    if role not in valid_roles:
        raise ValidationError(
            f"Role must be one of: {', '.join(valid_roles)}",
            field="role"
        )

