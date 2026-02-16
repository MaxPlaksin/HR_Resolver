# AGB-HR-SYSTEM

**Отдельный проект с нуля.** Идея взята за основу (таск-мессенджер для испытательного срока), но это не форк и не копия: свой код, своя база данных, тот проект не трогаем и его данные не используем.

Система для сотрудников на **испытательном сроке** (стиль [Алмазгеобур](https://almazgeobur.ru)): админ создаёт пользователей и задачи, сотрудник сдаёт отчёты с текстом, скриншотами и статусом.

## Возможности

- **Администратор:** создание пользователей, постановка задач (назначение, дата постановки, срок выполнения), просмотр всех отчётов с скриншотами и статусами.
- **Сотрудник:** просмотр своих задач, сдача отчёта по задаче: что сделано, комментарий, статус (выполнил / не выполнил / в процессе), **обязательно** прикрепление скриншотов.

## Стек

- **Backend:** Flask, PostgreSQL, Flask-Login.
- **Frontend:** React, styled-components.
- **БД:** отдельная база PostgreSQL `agb_hr_system` (свои имя БД, пользователь, пароль и порт — не пересекается с другими проектами).

## Структура проекта

```
AGB-HR-SYSTEM/
├── backend/          # Flask API
├── frontend/         # React SPA
├── Dockerfile        # Один образ: сборка фронта + бэкенд, Flask раздаёт статику и API
├── docker-compose.yml
└── README.md
```

## Запуск

### Вариант А — разработка (npm start)

БД в Docker, бэкенд и фронт локально. Переменные окружения для фронта **не нужны** — запросы идут через proxy на `localhost:5001`.

**Шаг 1.** Поднять только БД:

```bash
docker compose up -d postgres
```

**Шаг 2.** Бэкенд локально (в одном терминале):

```bash
cd backend && pip install -r requirements.txt && export DATABASE_URL=postgresql://agb_hr_system:agbhr_system_secure@localhost:5436/agb_hr_system && python app.py
```

**Шаг 3.** Фронт (в другом терминале):

```bash
cd frontend && npm install && npm start
```

**Шаг 4.** В браузере: http://localhost:3001, войти **admin** / **agb-admin**.

### Docker — один образ (фронт + бэкенд в одном контейнере)

**Вариант 1 — через Makefile (рекомендуется):**

Запустите Docker Desktop, затем в корне проекта:

```bash
make local-up
```

Поднимет контейнеры, выполнит миграции и создаст админа. Приложение: **http://localhost:5001** (логин **admin** / **agb-admin**).

Остановка: `make local-down`.

**Вариант 2 — вручную:**

```bash
docker compose up --build -d
# после готовности postgres (≈5 сек):
docker compose exec app python init_db.py
docker compose exec app python create_admin.py
```

- **Приложение:** http://localhost:5001 (интерфейс и API в одном контейнере).
- Сервисы: **postgres** и **app**.

### Первый запуск (таблицы и админ)

После первого запуска (Docker), если не использовали `make local-up`:

```bash
docker compose exec app python init_db.py
docker compose exec app python create_admin.py
```

Логин: **admin** / **agb-admin**.

### Деплой на сервер

После доработок локально — залить проект на сервер и запустить:

```bash
# Укажите пароль (или используйте ssh-ключ и команды без sshpass)
export SSH_PASS='ваш_пароль_от_root@185.152.93.76'
make deploy
```

Либо вручную: rsync проекта в `/root/AGB-HR-SYSTEM/` на сервере, затем на сервере `docker compose build --no-cache app`, `docker compose up -d`, `docker compose exec app python init_db.py`.

Сайт после деплоя: **http://185.152.93.76:5001**.

## Важно

- **Тот проект** (что был за основу) **не меняется**: его код и база данных остаются как есть.
- **Данные и БД не забираем**: у AGB-HR-SYSTEM своя база **`agb_hr_system`**, свой пользователь БД, свой порт (5436), свои тома Docker — общих данных и ресурсов с другим проектом нет.
- Всё сделано **с нуля** под эту задачу: свой бэкенд, свой фронт, только идея взята за основу.

## Репозиторий

https://github.com/AlmazGeoBurIT/AGB-HR-SYSTEM
