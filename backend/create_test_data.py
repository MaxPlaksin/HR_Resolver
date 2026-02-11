"""
Скрипт для создания тестовых данных: проекта и задачи с привязкой к проекту
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app_refactored import app, db
from models import User, Project, ProjectStage, Task, PROJECT_STAGES
from datetime import datetime

def create_test_data():
    with app.app_context():
        # Находим первого пользователя (админа)
        admin = User.query.filter_by(role='admin').first()
        if not admin:
            print("❌ Администратор не найден. Сначала запустите init_db.py")
            return
        
        # Создаем тестовый проект
        print("Создание тестового проекта...")
        test_project = Project(
            name='Тестовый проект для проверки',
            description='Этот проект создан для тестирования функциональности привязки задач к проектам',
            status='active',
            current_stage='idea',
            created_by=admin.id
        )
        
        # Создаем стадии проекта
        stages_order = ['idea', 'mvp', 'specification', 'implementation', 'testing', 'production']
        for i, stage_type in enumerate(stages_order):
            stage = ProjectStage(
                project=test_project,
                stage_type=stage_type,
                name=PROJECT_STAGES[stage_type],
                description=f'Стадия {PROJECT_STAGES[stage_type]}',
                order=i,
                status='not_started' if i == 0 else 'not_started'
            )
            db.session.add(stage)
        
        db.session.add(test_project)
        db.session.commit()
        
        print(f"✅ Проект создан: {test_project.name} (ID: {test_project.id})")
        
        # Получаем первую стадию (idea)
        idea_stage = test_project.stages[0]
        
        # Создаем тестовую задачу, привязанную к проекту и стадии
        print("Создание тестовой задачи с привязкой к проекту...")
        test_task = Task(
            title='Тестовая задача с проектом',
            description='Эта задача создана для проверки отображения проекта при редактировании',
            status='active',
            priority='high',
            progress='in_progress',
            start_date=datetime.now(),
            due_date=datetime(2025, 1, 31),
            created_by=admin.id,
            assignee_id=admin.id,
            project_id=test_project.id,  # Привязываем к проекту
            stage_id=idea_stage.id  # Привязываем к стадии
        )
        
        db.session.add(test_task)
        db.session.commit()
        
        print(f"✅ Задача создана: {test_task.title} (ID: {test_task.id})")
        print(f"   Привязана к проекту: {test_project.name} (ID: {test_project.id})")
        print(f"   Привязана к стадии: {idea_stage.name} (ID: {idea_stage.id})")
        print(f"   project_id в БД: {test_task.project_id}")
        print(f"   stage_id в БД: {test_task.stage_id}")
        
        # Проверяем, что данные правильно сохранились
        task_from_db = Task.query.get(test_task.id)
        print(f"\n📋 Проверка данных из БД:")
        print(f"   task.project_id = {task_from_db.project_id}")
        print(f"   task.stage_id = {task_from_db.stage_id}")
        print(f"   task.to_dict()['projectId'] = {task_from_db.to_dict().get('projectId')}")
        print(f"   task.to_dict()['stageId'] = {task_from_db.to_dict().get('stageId')}")
        
        print("\n✅ Тестовые данные успешно созданы!")
        print("   Теперь откройте задачу для редактирования и проверьте, что проект подтягивается.")

if __name__ == '__main__':
    create_test_data()

