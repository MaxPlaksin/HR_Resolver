# Настройка Nginx для Task Manager

## Обзор

Nginx настроен как reverse proxy для всех микросервисов. Все запросы проходят через единую точку входа на порту 80.

## Маршрутизация

### API Gateway
- `/api/*` → `api-gateway:5000`
- `/admin` → `api-gateway:5000`

### Notifications Service
- `/notifications/*` → `notifications:5001`

### Statistics Service
- `/statistics/*` → `statistics:5002`

### Frontend
- `/` → `frontend:3000`
- `/static/*` → `frontend:3000` (с кэшированием)

## WebSocket Support

Nginx настроен для поддержки WebSocket соединений:
- Для API Gateway (уведомления)
- Для Frontend (hot reload в development)

## Запуск

```bash
docker-compose -f docker-compose.microservices.yml up --build
```

После запуска все сервисы доступны через:
- **http://localhost** - основной доступ через nginx

## Прямой доступ (только для разработки)

Для отладки можно временно открыть порты в docker-compose:
- API Gateway: `5000:5000`
- Notifications: `5001:5001`
- Statistics: `5002:5002`
- Frontend: `3000:3000`

## Конфигурация

Файл конфигурации: `nginx/nginx.conf`

Основные настройки:
- Максимальный размер загружаемых файлов: 50MB
- Таймауты: 60 секунд
- Кэширование статических файлов: 30 дней

