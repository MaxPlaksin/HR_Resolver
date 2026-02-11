"""
API v1 для задач
"""
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from services.task_service import TaskService
from dto.task_dto import TaskCreateDTO, TaskUpdateDTO
from utils.exceptions import TaskManagerException
from utils.logger import logger

tasks_bp = Blueprint('tasks_v1', __name__)
task_service = TaskService()


@tasks_bp.route('/tasks', methods=['GET'])
@login_required
def get_tasks():
    """Получить все задачи. Добавлена фильтрация по department_id."""
    try:
        status = request.args.get('status', 'active')
        department_id = request.args.get('department_id', type=int)
        
        if department_id:
            tasks = task_service.get_tasks_by_department(department_id)
        else:
            tasks = task_service.get_all_tasks(status)
        
        return jsonify(tasks), 200
    except Exception as e:
        logger.error(f"Error getting tasks: {e}")
        return jsonify({'error': 'Internal server error'}), 500


@tasks_bp.route('/tasks/<int:task_id>', methods=['GET'])
@login_required
def get_task(task_id):
    """Получить задачу по ID"""
    try:
        task = task_service.get_task_by_id(task_id)
        return jsonify(task), 200
    except TaskManagerException as e:
        return jsonify({'error': e.message}), e.status_code
    except Exception as e:
        logger.error(f"Error getting task {task_id}: {e}")
        return jsonify({'error': 'Internal server error'}), 500


@tasks_bp.route('/tasks', methods=['POST'])
@login_required
def create_task():
    """Создать новую задачу - доступно всем авторизованным пользователям"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        task_dto = TaskCreateDTO.from_dict(data, current_user.id)
        task = task_service.create_task(task_dto)
        return jsonify(task), 201
    except TaskManagerException as e:
        return jsonify({'error': e.message, 'field': getattr(e, 'field', None)}), e.status_code
    except Exception as e:
        logger.error(f"Error creating task: {e}")
        return jsonify({'error': 'Internal server error'}), 500


@tasks_bp.route('/tasks/<int:task_id>', methods=['PUT'])
@login_required
def update_task(task_id):
    """Обновить задачу"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        logger.info(f"Updating task {task_id} with data: {data}")
        
        try:
            update_dto = TaskUpdateDTO.from_dict(data)
        except Exception as dto_error:
            logger.error(f"Error creating TaskUpdateDTO: {dto_error}")
            logger.error(f"Data received: {data}")
            return jsonify({'error': f'Invalid data format: {str(dto_error)}'}), 400
        
        task = task_service.update_task(task_id, update_dto)
        return jsonify(task), 200
    except TaskManagerException as e:
        logger.error(f"TaskManagerException updating task {task_id}: {e.message}")
        return jsonify({'error': e.message, 'field': getattr(e, 'field', None)}), e.status_code
    except Exception as e:
        logger.error(f"Error updating task {task_id}: {e}", exc_info=True)
        return jsonify({'error': f'Internal server error: {str(e)}'}), 500


@tasks_bp.route('/tasks/<int:task_id>', methods=['DELETE'])
@login_required
def delete_task(task_id):
    """Удалить задачу - только админ или менеджер"""
    try:
        task_service.delete_task(task_id)
        return jsonify({'message': 'Task deleted successfully'}), 200
    except TaskManagerException as e:
        return jsonify({'error': e.message}), e.status_code
    except Exception as e:
        logger.error(f"Error deleting task {task_id}: {e}")
        return jsonify({'error': 'Internal server error'}), 500


@tasks_bp.route('/tasks/<int:task_id>/status', methods=['POST'])
@login_required
def update_task_status(task_id):
    """Перевести статус задачи на следующий - доступно разработчикам"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        new_status = data.get('status')
        new_progress = data.get('progress')
        
        # Получаем текущую задачу
        task = task_service.get_task_by_id(task_id)
        
        # Проверяем права - разработчик может обновлять статус своих задач
        from models import Task
        from models import db
        task_obj = Task.query.get(task_id)
        
        can_update = (
            task_obj.assignee_id == current_user.id or
            task_obj.created_by == current_user.id or
            current_user.is_admin() or
            current_user.is_manager()
        )
        
        if not can_update:
            return jsonify({'error': 'Нет прав для изменения статуса задачи'}), 403
        
        # Обновляем статус
        update_data = {}
        if new_status:
            update_data['status'] = new_status
        if new_progress:
            update_data['progress'] = new_progress
        
        update_dto = TaskUpdateDTO.from_dict(update_data)
        updated_task = task_service.update_task(task_id, update_dto)
        
        return jsonify(updated_task), 200
    except TaskManagerException as e:
        return jsonify({'error': e.message}), e.status_code
    except Exception as e:
        logger.error(f"Error updating task status {task_id}: {e}")
        return jsonify({'error': 'Internal server error'}), 500


@tasks_bp.route('/tasks/<int:task_id>/archive', methods=['POST'])
@login_required
def archive_task(task_id):
    """Архивировать задачу"""
    try:
        task = task_service.archive_task(task_id)
        return jsonify(task), 200
    except TaskManagerException as e:
        return jsonify({'error': e.message}), e.status_code
    except Exception as e:
        logger.error(f"Error archiving task {task_id}: {e}")
        return jsonify({'error': 'Internal server error'}), 500


@tasks_bp.route('/tasks/<int:task_id>/files', methods=['POST'])
@login_required
def upload_file(task_id):
    """Загрузка файла к задаче"""
    try:
        from models import Task, TaskFile, db
        from werkzeug.utils import secure_filename
        import uuid
        import os
        
        # Проверяем существование задачи
        task = Task.query.get_or_404(task_id)
        
        # Проверяем права доступа
        can_upload = (
            task.assignee_id == current_user.id or
            task.created_by == current_user.id or
            current_user.is_admin() or
            current_user.is_manager()
        )
        
        if not can_upload:
            return jsonify({'error': 'Нет прав для загрузки файлов к этой задаче'}), 403
        
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
            
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Валидация размера файла (максимум 50MB)
        MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB
        file.seek(0, os.SEEK_END)
        file_size = file.tell()
        file.seek(0)
        
        if file_size > MAX_FILE_SIZE:
            return jsonify({'error': f'File size exceeds maximum allowed size of {MAX_FILE_SIZE / (1024*1024):.0f}MB'}), 400
        
        if file_size == 0:
            return jsonify({'error': 'File is empty'}), 400
        
        # Валидация типа файла (разрешаем только безопасные типы)
        ALLOWED_EXTENSIONS = {'.txt', '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.csv', 
                             '.jpg', '.jpeg', '.png', '.gif', '.zip', '.rar', '.tar', '.gz',
                             '.json', '.xml', '.md', '.py', '.js', '.html', '.css'}
        
        # Проверяем расширение файла
        file_ext = os.path.splitext(file.filename)[1].lower()
        if file_ext not in ALLOWED_EXTENSIONS:
            return jsonify({'error': f'File type {file_ext} is not allowed'}), 400
        
        # Дополнительная проверка MIME типа
        ALLOWED_MIME_TYPES = {
            'text/plain', 'application/pdf', 'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/csv', 'image/jpeg', 'image/png', 'image/gif',
            'application/zip', 'application/x-rar-compressed',
            'application/x-tar', 'application/gzip',
            'application/json', 'application/xml', 'text/xml',
            'text/markdown', 'text/x-python', 'application/javascript',
            'text/html', 'text/css'
        }
        
        if file.content_type and file.content_type not in ALLOWED_MIME_TYPES:
            # Проверяем только если MIME тип указан
            # Некоторые браузеры могут не отправлять правильный MIME тип
            logger.warning(f"File {file.filename} has unexpected MIME type: {file.content_type}")
            
        if file:
            # Создаем уникальное имя файла
            filename = secure_filename(file.filename)
            if not filename:
                return jsonify({'error': 'Invalid filename'}), 400
            unique_filename = f"{uuid.uuid4()}_{filename}"
            
            # Определяем путь для сохранения
            # Получаем корневую директорию проекта (где находится backend/)
            backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
            upload_folder = os.path.join(backend_dir, 'uploads', 'tasks')
            os.makedirs(upload_folder, exist_ok=True)
            
            file_path = os.path.join(upload_folder, unique_filename)
            
            # Проверяем, что путь находится в разрешенной директории (защита от path traversal)
            real_upload_path = os.path.abspath(upload_folder)
            real_file_path = os.path.abspath(file_path)
            if not real_file_path.startswith(real_upload_path):
                logger.error(f"Попытка сохранения файла вне разрешенной директории: {file_path}")
                return jsonify({'error': 'Invalid file path'}), 400
            
            # Дополнительная проверка: убеждаемся, что нет попыток обхода через ../
            if '..' in file_path or file_path.startswith('/'):
                logger.error(f"Попытка обхода безопасности: {file_path}")
                return jsonify({'error': 'Invalid file path'}), 400
            
            # Сохраняем файл
            try:
                file.save(file_path)
            except Exception as save_error:
                logger.error(f"Ошибка сохранения файла: {save_error}")
                return jsonify({'error': 'Failed to save file'}), 500
            
            # Создаем запись в базе данных
            # Путь для доступа через веб (относительно корня uploads)
            web_path = os.path.join('tasks', unique_filename).replace('\\', '/')
            
            task_file = TaskFile(
                task_id=task_id,
                filename=unique_filename,
                original_filename=filename,
                file_path=web_path,
                file_size=os.path.getsize(file_path),
                mime_type=file.content_type or 'application/octet-stream'
            )
            
            db.session.add(task_file)
            db.session.commit()
            
            logger.info(f"File {filename} uploaded for task {task_id} by user {current_user.id}")
            return jsonify(task_file.to_dict()), 201
            
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error uploading file for task {task_id}: {e}")
        return jsonify({'error': str(e)}), 500


@tasks_bp.route('/tasks/<int:task_id>/files', methods=['GET'])
@login_required
def get_task_files(task_id):
    """Получение файлов задачи"""
    try:
        from models import Task, TaskFile
        
        # Проверяем существование задачи
        task = Task.query.get_or_404(task_id)
        
        # Проверяем права доступа
        can_view = (
            task.assignee_id == current_user.id or
            task.created_by == current_user.id or
            current_user.is_admin() or
            current_user.is_manager()
        )
        
        if not can_view:
            return jsonify({'error': 'Нет прав для просмотра файлов этой задачи'}), 403
        
        files = TaskFile.query.filter_by(task_id=task_id).all()
        return jsonify([file.to_dict() for file in files]), 200
        
    except Exception as e:
        logger.error(f"Error getting files for task {task_id}: {e}")
        return jsonify({'error': 'Internal server error'}), 500


@tasks_bp.route('/tasks/<int:task_id>/files/<int:file_id>', methods=['DELETE'])
@login_required
def delete_task_file(task_id, file_id):
    """Удаление файла задачи"""
    try:
        from models import Task, TaskFile, db
        import os
        
        # Проверяем существование задачи
        task = Task.query.get_or_404(task_id)
        
        # Проверяем существование файла
        task_file = TaskFile.query.get_or_404(file_id)
        
        if task_file.task_id != task_id:
            return jsonify({'error': 'File does not belong to this task'}), 400
        
        # Проверяем права доступа
        can_delete = (
            task.assignee_id == current_user.id or
            task.created_by == current_user.id or
            current_user.is_admin() or
            current_user.is_manager()
        )
        
        if not can_delete:
            return jsonify({'error': 'Нет прав для удаления файлов этой задачи'}), 403
        
        # Удаляем файл с диска
        backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
        file_path = os.path.join(backend_dir, 'uploads', task_file.file_path)
        if os.path.exists(file_path):
            os.remove(file_path)
        
        # Удаляем запись из базы данных
        db.session.delete(task_file)
        db.session.commit()
        
        logger.info(f"File {task_file.original_filename} deleted from task {task_id} by user {current_user.id}")
        return jsonify({'message': 'File deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error deleting file {file_id} from task {task_id}: {e}")
        return jsonify({'error': str(e)}), 500
