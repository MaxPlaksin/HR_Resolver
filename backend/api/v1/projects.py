"""
API endpoints для работы с проектами
"""
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from models import db, Project, ProjectStage, PROJECT_STAGES
from utils.exceptions import ValidationError, NotFoundError
from utils.logger import logger

projects_bp = Blueprint('projects', __name__)

@projects_bp.route('/projects', methods=['GET'])
@login_required
def get_projects():
    """Получить список проектов"""
    try:
        projects = Project.query.all()
        return jsonify([project.to_dict(include_encrypted=False) for project in projects]), 200
    except Exception as e:
        logger.error(f"Ошибка получения проектов: {str(e)}")
        return jsonify({'error': 'Ошибка получения проектов'}), 500

@projects_bp.route('/projects/<int:project_id>', methods=['GET'])
@login_required
def get_project(project_id):
    """Получить проект по ID"""
    try:
        project = Project.query.get_or_404(project_id)
        # Только создатель или админ могут видеть зашифрованные данные
        include_encrypted = current_user.id == project.created_by or current_user.is_admin()
        return jsonify(project.to_dict(include_encrypted=include_encrypted)), 200
    except Exception as e:
        logger.error(f"Ошибка получения проекта: {str(e)}")
        return jsonify({'error': 'Ошибка получения проекта'}), 500

@projects_bp.route('/projects', methods=['POST'])
@login_required
def create_project():
    """Создать новый проект"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        if not data.get('name'):
            return jsonify({'error': 'Название проекта обязательно'}), 400
        
        # Валидация длины названия
        if len(data.get('name', '').strip()) > 200:
            return jsonify({'error': 'Название проекта слишком длинное (максимум 200 символов)'}), 400
        
        project = Project(
            name=data['name'],
            description=data.get('description', ''),
            status=data.get('status', 'active'),
            current_stage=data.get('currentStage', 'idea'),
            created_by=current_user.id
        )
        
        # Устанавливаем зашифрованные данные если они есть
        if 'gitRepository' in data:
            project.set_git_data(
                data.get('gitRepository'),
                data.get('gitUsername'),
                data.get('gitToken')
            )
        
        if 'serverIp' in data:
            project.set_server_data(
                data.get('serverIp'),
                data.get('serverDomain'),
                data.get('serverUsername'),
                data.get('serverPassword'),
                data.get('sshKey')
            )
        
        if 'apiTokens' in data:
            project.set_api_tokens(data.get('apiTokens'))
        
        # Создаем стадии проекта
        stages_order = ['idea', 'mvp', 'specification', 'implementation', 'testing', 'production']
        for i, stage_type in enumerate(stages_order):
            stage = ProjectStage(
                project=project,
                stage_type=stage_type,
                name=PROJECT_STAGES[stage_type],
                description=f'Стадия {PROJECT_STAGES[stage_type]}',
                order=i,
                status='not_started'
            )
            db.session.add(stage)
        
        db.session.add(project)
        db.session.commit()
        
        logger.info(f"Проект {project.name} создан пользователем {current_user.username}")
        return jsonify(project.to_dict(include_encrypted=True)), 201
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Ошибка создания проекта: {str(e)}")
        return jsonify({'error': 'Ошибка создания проекта'}), 500

@projects_bp.route('/projects/<int:project_id>', methods=['PUT'])
@login_required
def update_project(project_id):
    """Обновить проект"""
    try:
        project = Project.query.get_or_404(project_id)
        
        # Проверяем права доступа - создатель, админ или менеджер могут изменять
        # Разработчик может изменять только свои проекты
        can_update = (
            project.created_by == current_user.id or 
            current_user.is_admin() or 
            current_user.is_manager()
        )
        if not can_update:
            return jsonify({'error': 'Нет прав для изменения проекта'}), 403
        
        data = request.get_json()
        
        if 'name' in data:
            project.name = data['name']
        if 'description' in data:
            project.description = data.get('description', '')
        if 'status' in data:
            project.status = data['status']
        if 'currentStage' in data:
            # Разработчик может переводить проект на следующую стадию
            new_stage = data['currentStage']
            stages_order = ['idea', 'mvp', 'specification', 'implementation', 'testing', 'production']
            
            # Проверяем, что это переход на следующую стадию (для разработчиков)
            if current_user.is_developer():
                current_index = stages_order.index(project.current_stage)
                new_index = stages_order.index(new_stage) if new_stage in stages_order else -1
                
                # Разработчик может переходить только на следующую стадию
                if new_index != current_index + 1:
                    return jsonify({'error': 'Можно переходить только на следующую стадию'}), 403
            
            project.current_stage = new_stage
        
        # Обновляем зашифрованные данные
        if 'gitRepository' in data:
            project.set_git_data(
                data.get('gitRepository'),
                data.get('gitUsername'),
                data.get('gitToken')
            )
        
        if 'serverIp' in data:
            project.set_server_data(
                data.get('serverIp'),
                data.get('serverDomain'),
                data.get('serverUsername'),
                data.get('serverPassword'),
                data.get('sshKey')
            )
        
        if 'apiTokens' in data:
            project.set_api_tokens(data.get('apiTokens'))
        
        project.updated_at = db.func.now()
        db.session.commit()
        
        logger.info(f"Проект {project.name} обновлен пользователем {current_user.username}")
        return jsonify(project.to_dict(include_encrypted=True)), 200
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Ошибка обновления проекта: {str(e)}")
        return jsonify({'error': 'Ошибка обновления проекта'}), 500

@projects_bp.route('/projects/<int:project_id>', methods=['DELETE'])
@login_required
def delete_project(project_id):
    """Удалить проект"""
    try:
        project = Project.query.get_or_404(project_id)
        
        # Только админ или менеджер могут удалять проекты (разработчики не могут)
        if not (current_user.is_admin() or current_user.is_manager()):
            return jsonify({'error': 'Только администраторы и менеджеры могут удалять проекты'}), 403
        
        db.session.delete(project)
        db.session.commit()
        
        logger.info(f"Проект {project.name} удален пользователем {current_user.username}")
        return jsonify({'message': 'Проект удален'}), 200
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Ошибка удаления проекта: {str(e)}")
        return jsonify({'error': 'Ошибка удаления проекта'}), 500

@projects_bp.route('/projects/<int:project_id>/stages', methods=['GET'])
@login_required
def get_project_stages(project_id):
    """Получить стадии проекта"""
    try:
        project = Project.query.get_or_404(project_id)
        return jsonify([stage.to_dict() for stage in project.stages]), 200
    except Exception as e:
        logger.error(f"Ошибка получения стадий проекта: {str(e)}")
        return jsonify({'error': 'Ошибка получения стадий проекта'}), 500

@projects_bp.route('/projects/<int:project_id>/stages/<int:stage_id>', methods=['PUT'])
@login_required
def update_project_stage(project_id, stage_id):
    """Обновить стадию проекта"""
    try:
        project = Project.query.get_or_404(project_id)
        stage = ProjectStage.query.get_or_404(stage_id)
        
        if stage.project_id != project.id:
            return jsonify({'error': 'Стадия не принадлежит проекту'}), 400
        
        # Проверяем права доступа - создатель, админ, менеджер или разработчик (для своих проектов)
        can_update = (
            project.created_by == current_user.id or 
            current_user.is_admin() or 
            current_user.is_manager()
        )
        if not can_update:
            return jsonify({'error': 'Нет прав для изменения стадии'}), 403
        
        data = request.get_json()
        
        if 'name' in data:
            stage.name = data['name']
        if 'description' in data:
            stage.description = data.get('description', '')
        if 'status' in data:
            stage.status = data['status']
        if 'startDate' in data:
            from datetime import datetime
            stage.start_date = datetime.fromisoformat(data['startDate']) if data['startDate'] else None
        if 'endDate' in data:
            from datetime import datetime
            stage.end_date = datetime.fromisoformat(data['endDate']) if data['endDate'] else None
        
        stage.updated_at = db.func.now()
        db.session.commit()
        
        return jsonify(stage.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Ошибка обновления стадии: {str(e)}")
        return jsonify({'error': 'Ошибка обновления стадии'}), 500

@projects_bp.route('/projects/<int:project_id>/stages/<int:stage_id>/complete', methods=['POST'])
@login_required
def complete_project_stage(project_id, stage_id):
    """Завершить стадию проекта и создать следующую"""
    try:
        from datetime import datetime
        
        project = Project.query.get_or_404(project_id)
        stage = ProjectStage.query.get_or_404(stage_id)
        
        if stage.project_id != project.id:
            return jsonify({'error': 'Стадия не принадлежит проекту'}), 400
        
        # Проверяем права доступа
        can_complete = (
            project.created_by == current_user.id or 
            current_user.is_admin() or 
            current_user.is_manager()
        )
        if not can_complete:
            return jsonify({'error': 'Нет прав для завершения стадии'}), 403
        
        # Проверяем, что стадия в работе
        if stage.status != 'in_progress':
            return jsonify({'error': 'Можно завершить только стадию в работе'}), 400
        
        # Определяем порядок стадий
        stages_order = ['idea', 'mvp', 'specification', 'implementation', 'testing', 'production']
        current_stage_index = stages_order.index(stage.stage_type) if stage.stage_type in stages_order else -1
        
        if current_stage_index == -1:
            return jsonify({'error': 'Неизвестный тип стадии'}), 400
        
        # Завершаем текущую стадию
        stage.status = 'completed'
        stage.end_date = datetime.utcnow()
        stage.updated_at = datetime.utcnow()
        
        # Если есть следующая стадия, активируем её
        if current_stage_index < len(stages_order) - 1:
            next_stage_type = stages_order[current_stage_index + 1]
            next_stage = ProjectStage.query.filter_by(
                project_id=project.id,
                stage_type=next_stage_type
            ).first()
            
            if next_stage:
                next_stage.status = 'in_progress'
                next_stage.start_date = datetime.utcnow()
                next_stage.updated_at = datetime.utcnow()
                project.current_stage = next_stage_type
            else:
                # Создаем новую стадию, если её нет
                next_stage = ProjectStage(
                    project_id=project.id,
                    stage_type=next_stage_type,
                    name=PROJECT_STAGES.get(next_stage_type, next_stage_type),
                    description=f'Стадия {PROJECT_STAGES.get(next_stage_type, next_stage_type)}',
                    order=current_stage_index + 1,
                    status='in_progress',
                    start_date=datetime.utcnow()
                )
                db.session.add(next_stage)
                project.current_stage = next_stage_type
        else:
            # Последняя стадия - завершаем проект
            project.status = 'completed'
        
        project.updated_at = datetime.utcnow()
        db.session.commit()
        
        logger.info(f"Стадия {stage.stage_type} проекта {project.name} завершена пользователем {current_user.username}")
        return jsonify(project.to_dict(include_encrypted=False)), 200
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Ошибка завершения стадии: {str(e)}")
        return jsonify({'error': 'Ошибка завершения стадии'}), 500

