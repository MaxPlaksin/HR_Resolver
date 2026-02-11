"""
API endpoints для выгрузки отчетности (только для админов)
"""
from flask import Blueprint, request, jsonify, send_file
from flask_login import login_required, current_user
from models import db, Project, Task, User, ProjectStage
from utils.logger import logger
from datetime import datetime
import csv
import io
from functools import wraps

reports_bp = Blueprint('reports', __name__)

def admin_required(f):
    """Декоратор для проверки прав администратора"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated or not current_user.is_admin():
            return jsonify({'error': 'Требуются права администратора'}), 403
        return f(*args, **kwargs)
    return decorated_function

@reports_bp.route('/reports/projects', methods=['GET'])
@login_required
@admin_required
def export_projects_report():
    """Выгрузка отчета по проектам в CSV"""
    try:
        projects = Project.query.all()
        
        # Создаем CSV в памяти
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Заголовки
        writer.writerow([
            'ID проекта',
            'Название',
            'Описание',
            'Статус',
            'Текущая стадия',
            'Создатель',
            'Дата создания',
            'Количество стадий',
            'Количество задач'
        ])
        
        # Данные
        for project in projects:
            creator = User.query.get(project.created_by)
            stages_count = len(project.stages) if project.stages else 0
            tasks_count = Task.query.filter_by(project_id=project.id).count()
            
            writer.writerow([
                project.id,
                project.name,
                project.description or '',
                project.status,
                project.current_stage,
                creator.full_name if creator else 'Неизвестно',
                project.created_at.strftime('%Y-%m-%d %H:%M:%S') if project.created_at else '',
                stages_count,
                tasks_count
            ])
        
        # Преобразуем в bytes
        output.seek(0)
        mem = io.BytesIO()
        mem.write(output.getvalue().encode('utf-8-sig'))  # UTF-8 с BOM для Excel
        mem.seek(0)
        
        filename = f'projects_report_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
        
        return send_file(
            mem,
            mimetype='text/csv',
            as_attachment=True,
            download_name=filename
        )
        
    except Exception as e:
        logger.error(f"Ошибка выгрузки отчета по проектам: {str(e)}")
        return jsonify({'error': 'Ошибка выгрузки отчета'}), 500

@reports_bp.route('/reports/tasks', methods=['GET'])
@login_required
@admin_required
def export_tasks_report():
    """Выгрузка отчета по задачам в CSV"""
    try:
        tasks = Task.query.all()
        
        # Создаем CSV в памяти
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Заголовки
        writer.writerow([
            'ID задачи',
            'Название',
            'Описание',
            'Статус',
            'Приоритет',
            'Прогресс',
            'Создатель',
            'Исполнитель',
            'Проект',
            'Стадия проекта',
            'Дата начала',
            'Срок выполнения',
            'Дата создания',
            'Оценка часов',
            'Фактические часы'
        ])
        
        # Данные
        for task in tasks:
            creator = User.query.get(task.created_by) if task.created_by else None
            assignee = User.query.get(task.assignee_id) if task.assignee_id else None
            project = Project.query.get(task.project_id) if task.project_id else None
            stage = ProjectStage.query.get(task.stage_id) if task.stage_id else None
            
            writer.writerow([
                task.id,
                task.title,
                task.description or '',
                task.status,
                task.priority or '',
                task.progress or '',
                creator.full_name if creator else 'Неизвестно',
                assignee.full_name if assignee else 'Не назначен',
                project.name if project else 'Без проекта',
                stage.name if stage else '',
                task.start_date.strftime('%Y-%m-%d') if task.start_date else '',
                task.due_date.strftime('%Y-%m-%d') if task.due_date else '',
                task.created_at.strftime('%Y-%m-%d %H:%M:%S') if task.created_at else '',
                task.estimated_hours or '',
                task.actual_hours or ''
            ])
        
        # Преобразуем в bytes
        output.seek(0)
        mem = io.BytesIO()
        mem.write(output.getvalue().encode('utf-8-sig'))
        mem.seek(0)
        
        filename = f'tasks_report_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
        
        return send_file(
            mem,
            mimetype='text/csv',
            as_attachment=True,
            download_name=filename
        )
        
    except Exception as e:
        logger.error(f"Ошибка выгрузки отчета по задачам: {str(e)}")
        return jsonify({'error': 'Ошибка выгрузки отчета'}), 500

@reports_bp.route('/reports/summary', methods=['GET'])
@login_required
@admin_required
def get_summary_report():
    """Получение сводного отчета (JSON)"""
    try:
        total_projects = Project.query.count()
        active_projects = Project.query.filter_by(status='active').count()
        total_tasks = Task.query.count()
        active_tasks = Task.query.filter_by(status='active').count()
        completed_tasks = Task.query.filter_by(status='completed').count()
        
        # Статистика по проектам
        projects_by_stage = {}
        for stage in ['idea', 'mvp', 'specification', 'implementation', 'testing', 'production']:
            count = Project.query.filter_by(current_stage=stage).count()
            projects_by_stage[stage] = count
        
        # Статистика по задачам
        tasks_by_priority = {}
        for priority in ['high', 'medium', 'low']:
            count = Task.query.filter_by(priority=priority).count()
            tasks_by_priority[priority] = count
        
        # Статистика по пользователям
        users_stats = []
        users = User.query.filter_by(is_active=True).all()
        for user in users:
            created_tasks = Task.query.filter_by(created_by=user.id).count()
            assigned_tasks = Task.query.filter_by(assignee_id=user.id).count()
            users_stats.append({
                'id': user.id,
                'name': user.full_name,
                'role': user.role,
                'created_tasks': created_tasks,
                'assigned_tasks': assigned_tasks
            })
        
        return jsonify({
            'summary': {
                'total_projects': total_projects,
                'active_projects': active_projects,
                'total_tasks': total_tasks,
                'active_tasks': active_tasks,
                'completed_tasks': completed_tasks
            },
            'projects_by_stage': projects_by_stage,
            'tasks_by_priority': tasks_by_priority,
            'users_stats': users_stats,
            'generated_at': datetime.utcnow().isoformat()
        }), 200
        
    except Exception as e:
        logger.error(f"Ошибка получения сводного отчета: {str(e)}")
        return jsonify({'error': 'Ошибка получения отчета'}), 500

