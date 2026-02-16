#!/usr/bin/env python3
"""Инициализация БД AGB-HR-SYSTEM (PostgreSQL): создание таблиц и миграции."""
from app import app, db
from sqlalchemy import text

def init_db():
    with app.app_context():
        db.create_all()
        # Для существующей БД (ранее email был NOT NULL): разрешить NULL (PostgreSQL)
        try:
            db.session.execute(text('ALTER TABLE users ALTER COLUMN email DROP NOT NULL'))
            db.session.commit()
            print("✅ Колонка users.email обновлена (email можно не указывать).")
        except Exception:
            db.session.rollback()
        for col, typ in [('admin_rating', 'INTEGER'), ('admin_comment', 'TEXT')]:
            try:
                db.session.execute(text(f'ALTER TABLE tasks ADD COLUMN {col} {typ}'))
                db.session.commit()
                print(f"✅ Добавлена колонка tasks.{col}")
            except Exception:
                db.session.rollback()
        # PostgreSQL: BOOLEAN с DEFAULT FALSE
        try:
            db.session.execute(text('ALTER TABLE users ADD COLUMN probation_passed BOOLEAN DEFAULT FALSE'))
            db.session.commit()
            print("✅ Добавлена колонка users.probation_passed")
        except Exception:
            db.session.rollback()
        try:
            db.session.execute(text('ALTER TABLE work_reports ADD COLUMN archived BOOLEAN DEFAULT FALSE'))
            db.session.commit()
            print("✅ Добавлена колонка work_reports.archived")
        except Exception:
            db.session.rollback()
        for col, typ in [('probation_failed_at', 'TIMESTAMP'), ('probation_comment', 'TEXT')]:
            try:
                db.session.execute(text(f'ALTER TABLE users ADD COLUMN {col} {typ}'))
                db.session.commit()
                print(f"✅ Добавлена колонка users.{col}")
            except Exception:
                db.session.rollback()
        for col, typ in [('employment_start_date', 'DATE'), ('probation_end_date', 'DATE')]:
            try:
                db.session.execute(text(f'ALTER TABLE users ADD COLUMN {col} {typ}'))
                db.session.commit()
                print(f"✅ Добавлена колонка users.{col}")
            except Exception:
                db.session.rollback()
        print("✅ Таблицы созданы (PostgreSQL). Для создания администратора: python create_admin.py")

if __name__ == '__main__':
    init_db()
