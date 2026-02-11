#!/usr/bin/env python3
"""
Скрипт для создания администратора
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app_refactored import app, db
from models import User
from werkzeug.security import generate_password_hash

def create_admin():
    """Создание администратора"""
    with app.app_context():
        # Проверяем, существует ли уже админ с таким username
        existing_admin = User.query.filter_by(username='admin').first()
        
        if existing_admin:
            # Обновляем пароль существующего админа
            existing_admin.password_hash = generate_password_hash('agb-admin')
            existing_admin.email = 'admin@agb-taskflow.ru'
            existing_admin.full_name = 'Администратор AGB'
            existing_admin.role = 'admin'
            existing_admin.is_active = True
            db.session.commit()
            print("✅ Пароль администратора обновлен")
            print("   Username: admin")
            print("   Password: agb-admin")
        else:
            # Создаем нового администратора
            admin = User(
                username='admin',
                email='admin@agb-taskflow.ru',
                password_hash=generate_password_hash('agb-admin'),
                full_name='Администратор AGB',
                role='admin',
                is_active=True
            )
            
            db.session.add(admin)
            db.session.commit()
            
            print("✅ Администратор создан:")
            print("   Username: admin")
            print("   Password: agb-admin")

if __name__ == '__main__':
    create_admin()
