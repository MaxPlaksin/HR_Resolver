#!/usr/bin/env python3
"""Инициализация БД AGB-HR-SYSTEM: создание таблиц."""
from app import app, db

def init_db():
    with app.app_context():
        db.create_all()
        print("✅ Таблицы созданы. Для создания администратора запустите: python create_admin.py")

if __name__ == '__main__':
    init_db()
