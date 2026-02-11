"""
Скрипт для создания отделов в базе данных.
AGB-HR-SYSTEM: система для сотрудников на испытательном сроке.
Пока один отдел — Отдел комплектации и снабжения; остальные можно добавить позже.
"""
from app_refactored import app, db
from models import Department

def create_departments():
    """Создает отделы (для испытательного срока)."""
    with app.app_context():
        # Отделы для системы испытательного срока (пока один)
        departments_data = [
            {'name': 'Отдел комплектации и снабжения', 'description': 'Комплектация и снабжение'},
            # Другие отделы можно добавить позже:
            # {'name': 'Название отдела', 'description': 'Описание'},
        ]
        
        created_count = 0
        for dept_data in departments_data:
            # Проверяем, существует ли отдел
            existing = Department.query.filter_by(name=dept_data['name']).first()
            if not existing:
                department = Department(
                    name=dept_data['name'],
                    description=dept_data['description']
                )
                db.session.add(department)
                created_count += 1
                print(f"✅ Создан отдел: {dept_data['name']}")
            else:
                print(f"⏭️  Отдел уже существует: {dept_data['name']}")
        
        db.session.commit()
        print(f"\n✅ Всего создано отделов: {created_count}")
        print(f"📊 Всего отделов в БД: {Department.query.count()}")

if __name__ == '__main__':
    create_departments()
