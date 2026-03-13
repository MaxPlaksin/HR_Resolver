#!/bin/bash
# Пример скрипта деплоя (обезличен).
# Адаптируйте HOST, REPO_URL и REMOTE_DIR под свою инфраструктуру или удалите скрипт, если он не нужен.

set -e
HOST="root@your-server-ip-or-hostname"
REPO_URL="https://github.com/your-org/demo-hr-system.git"
REMOTE_DIR="/root/demo-hr-system"

echo "Подключение к $HOST (введите пароль по запросу)..."
ssh -o StrictHostKeyChecking=accept-new "$HOST" bash -s "$REPO_URL" "$REMOTE_DIR" << 'REMOTE'
  REPO_URL="$1"
  REMOTE_DIR="$2"
  echo "Клонирование или обновление репозитория..."
  if [ -d "$REMOTE_DIR" ]; then
    cd "$REMOTE_DIR" && git pull
  else
    git clone "$REPO_URL" "$REMOTE_DIR" && cd "$REMOTE_DIR"
  fi
  echo "Сборка и запуск контейнеров..."
  docker compose up -d --build
  echo "Миграция БД (если нужна)..."
  docker compose exec -T app python init_db.py 2>/dev/null || true
  echo "Готово. Приложение: http://your-server-ip-or-hostname:5001"
REMOTE

echo "Деплой завершён."
