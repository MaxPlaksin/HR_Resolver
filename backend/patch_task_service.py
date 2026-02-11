#!/usr/bin/env python3
"""Патч task_service.py: скрытая видимость задач для m.plaksin."""
path = "/root/taskmanager/backend/services/task_service.py"

with open(path) as f:
    content = f.read()

old_import = "from flask_login import current_user"
new_import = "from flask_login import current_user\nfrom models import User"
content = content.replace(old_import, new_import, 1)

old_get_all = """    def get_all_tasks(self, status: Optional[str] = None) -> List[dict]:
        \"\"\"Получить все задачи\"\"\"
        tasks = self.repository.get_all(status)
        return [task.to_dict() for task in tasks]"""

new_get_all = """    def get_all_tasks(self, status: Optional[str] = None) -> List[dict]:
        \"\"\"Получить все задачи. Задачи пользователя m.plaksin видны только ему и админам.\"\"\"
        tasks = self.repository.get_all(status)
        hidden_user = User.query.filter_by(username="m.plaksin").first()
        if hidden_user:
            hidden_id = hidden_user.id
            if current_user.id == hidden_id:
                tasks = [t for t in tasks if t.created_by == hidden_id or t.assignee_id == hidden_id]
            elif not current_user.is_admin():
                tasks = [t for t in tasks if t.created_by != hidden_id and t.assignee_id != hidden_id]
        return [task.to_dict() for task in tasks]"""

content = content.replace(old_get_all, new_get_all, 1)

old_get_id = """    def get_task_by_id(self, task_id: int) -> dict:
        \"\"\"Получить задачу по ID\"\"\"
        task = self.repository.get_by_id(task_id)
        return task.to_dict()"""

new_get_id = """    def get_task_by_id(self, task_id: int) -> dict:
        \"\"\"Получить задачу по ID. Задачи m.plaksin недоступны для просмотра остальным.\"\"\"
        task = self.repository.get_by_id(task_id)
        hidden_user = User.query.filter_by(username="m.plaksin").first()
        if hidden_user and (task.created_by == hidden_user.id or task.assignee_id == hidden_user.id):
            if current_user.id != hidden_user.id and not current_user.is_admin():
                raise ForbiddenError("You don't have permission to view this task")
        return task.to_dict()"""

content = content.replace(old_get_id, new_get_id, 1)

with open(path, "w") as f:
    f.write(content)
print("OK: task_service.py patched")
