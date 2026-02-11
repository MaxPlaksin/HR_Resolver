"""
API endpoints для работы с отделами
"""
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from models import db, Department, User
from utils.logger import logger

departments_bp = Blueprint('departments', __name__)

@departments_bp.route('/departments', methods=['GET'])
@login_required
def get_departments():
    """Получить список всех отделов"""
    try:
        departments = Department.query.all()
        return jsonify([dept.to_dict() for dept in departments]), 200
    except Exception as e:
        logger.error(f"Ошибка получения отделов: {str(e)}")
        return jsonify({'error': 'Ошибка получения отделов'}), 500

@departments_bp.route('/departments/<int:department_id>', methods=['GET'])
@login_required
def get_department(department_id):
    """Получить отдел по ID"""
    try:
        department = Department.query.get_or_404(department_id)
        dept_dict = department.to_dict()
        # Добавляем список пользователей отдела
        dept_dict['users'] = [user.to_dict() for user in department.users if user.is_active]
        return jsonify(dept_dict), 200
    except Exception as e:
        logger.error(f"Ошибка получения отдела: {str(e)}")
        return jsonify({'error': 'Ошибка получения отдела'}), 500

@departments_bp.route('/departments', methods=['POST'])
@login_required
def create_department():
    """Создать новый отдел (только для админов и менеджеров)"""
    try:
        if not (current_user.is_admin() or current_user.is_manager()):
            return jsonify({'error': 'Нет прав для создания отдела'}), 403
        
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        if not data.get('name'):
            return jsonify({'error': 'Название отдела обязательно'}), 400
        
        # Проверяем уникальность названия
        if Department.query.filter_by(name=data['name']).first():
            return jsonify({'error': 'Отдел с таким названием уже существует'}), 400
        
        department = Department(
            name=data['name'],
            description=data.get('description', '')
        )
        
        db.session.add(department)
        db.session.commit()
        
        logger.info(f"Отдел {department.name} создан пользователем {current_user.username}")
        return jsonify(department.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Ошибка создания отдела: {str(e)}")
        return jsonify({'error': 'Ошибка создания отдела'}), 500

@departments_bp.route('/departments/<int:department_id>', methods=['PUT'])
@login_required
def update_department(department_id):
    """Обновить отдел (только для админов и менеджеров)"""
    try:
        if not (current_user.is_admin() or current_user.is_manager()):
            return jsonify({'error': 'Нет прав для изменения отдела'}), 403
        
        department = Department.query.get_or_404(department_id)
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        if 'name' in data and data['name']:
            # Проверяем уникальность названия
            existing = Department.query.filter_by(name=data['name']).first()
            if existing and existing.id != department_id:
                return jsonify({'error': 'Отдел с таким названием уже существует'}), 400
            department.name = data['name']
        
        if 'description' in data:
            department.description = data['description']
        
        db.session.commit()
        
        logger.info(f"Отдел {department.id} обновлен пользователем {current_user.username}")
        return jsonify(department.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Ошибка обновления отдела: {str(e)}")
        return jsonify({'error': 'Ошибка обновления отдела'}), 500

@departments_bp.route('/departments/<int:department_id>', methods=['DELETE'])
@login_required
def delete_department(department_id):
    """Удалить отдел (только для админов)"""
    try:
        if not current_user.is_admin():
            return jsonify({'error': 'Нет прав для удаления отдела'}), 403
        
        department = Department.query.get_or_404(department_id)
        
        # Проверяем, что в отделе нет пользователей
        if department.users:
            return jsonify({'error': 'Нельзя удалить отдел, в котором есть пользователи'}), 400
        
        db.session.delete(department)
        db.session.commit()
        
        logger.info(f"Отдел {department_id} удален пользователем {current_user.username}")
        return jsonify({'message': 'Отдел успешно удален'}), 200
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Ошибка удаления отдела: {str(e)}")
        return jsonify({'error': 'Ошибка удаления отдела'}), 500

@departments_bp.route('/departments/<int:department_id>/users', methods=['GET'])
@login_required
def get_department_users(department_id):
    """Получить список пользователей отдела"""
    try:
        department = Department.query.get_or_404(department_id)
        users = [user.to_dict() for user in department.users if user.is_active]
        return jsonify(users), 200
    except Exception as e:
        logger.error(f"Ошибка получения пользователей отдела: {str(e)}")
        return jsonify({'error': 'Ошибка получения пользователей отдела'}), 500

