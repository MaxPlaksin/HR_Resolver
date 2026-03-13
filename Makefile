# Demo HR System: локальный запуск и пример деплоя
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
	@echo "Готово. Приложение: http://localhost:5001 (admin / demo-admin)"

# Остановка локально
local-down:
	docker compose down

# Только миграции и админ (после local-up)
local-init:
	docker compose exec app python init_db.py
	docker compose exec app python create_admin.py

# Пример цели деплоя (обезличен). Адаптируйте под свой сервер или удалите этот таргет.
deploy:
	@echo "Настройте параметры деплоя (сервер, путь, домен) под свою инфраструктуру."
