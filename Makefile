# AGB-HR-SYSTEM: локальный запуск и деплой
# Использование: make local-up | local-down | deploy

.PHONY: local-up local-down local-init deploy

# Локальный запуск (Docker должен быть запущен)
local-up:
	docker compose up --build -d
	@echo "Ожидание готовности postgres..."
	@sleep 5
	@echo "Запуск миграций и создание админа..."
	docker compose exec -T app python init_db.py 2>/dev/null || true
	docker compose exec -T app python create_admin.py 2>/dev/null || true
	@echo "Готово. Приложение: http://localhost:5001 (admin / agb-admin)"

# Остановка локально
local-down:
	docker compose down

# Только миграции и админ (после local-up)
local-init:
	docker compose exec app python init_db.py
	docker compose exec app python create_admin.py

# Деплой на сервер (переменная SSH_PASS должна быть задана, либо используйте rsync/ssh вручную)
# Пример: SSH_PASS='пароль' make deploy
deploy:
	@echo "Синхронизация на сервер..."
	rsync -avz --delete \
	  --exclude='.git' --exclude='node_modules' --exclude='frontend/node_modules' --exclude='frontend/build' \
	  --exclude='backend/venv' --exclude='backend/__pycache__' --exclude='backend/uploads' --exclude='.env' --exclude='*.pyc' \
	  -e "sshpass -p '$${SSH_PASS}' ssh -o StrictHostKeyChecking=no" \
	  ./ root@185.152.93.76:/root/AGB-HR-SYSTEM/
	@echo "Сборка и запуск на сервере..."
	sshpass -p "$${SSH_PASS}" ssh -o StrictHostKeyChecking=no root@185.152.93.76 "cd /root/AGB-HR-SYSTEM && docker compose build --no-cache app && docker compose up -d && sleep 5 && docker compose exec -T app python init_db.py 2>/dev/null || true"
	@echo "Деплой завершён. Сайт: http://185.152.93.76:5001"
