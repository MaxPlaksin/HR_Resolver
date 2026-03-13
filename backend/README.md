# HR Demo Backend

Flask API: пользователи, задачи, отчёты о работе (со скриншотами).

**База данных: только PostgreSQL. Своя БД `hr_demo_system` — не пересекается с другими проектами.**

При первом запуске локально: `cp .env.example .env` и при необходимости отредактируйте `DATABASE_URL` и `SECRET_KEY`.

## Запуск (с Docker Compose — Postgres уже в составе)

```bash
# из корня проекта
docker-compose up -d postgres
# затем (backend можно запускать локально или в Docker):
export DATABASE_URL=postgresql://hr_demo_system:hr_demo_secure@localhost:5436/hr_demo_system
cd backend && pip install -r requirements.txt
python init_db.py
python create_admin.py
python app.py
```

Порт backend: 5000. Postgres в docker-compose проброшен на **5436** (внутри сети — 5432).

## Запуск без Docker (PostgreSQL должен быть установлен локально)

Создайте БД и пользователя (например, БД `hr_demo_system`), затем:

```bash
export DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/hr_demo_system
python init_db.py
python create_admin.py
python app.py
```
