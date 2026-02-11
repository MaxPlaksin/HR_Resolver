# Changelog

Все значимые изменения в проекте документируются в этом файле.

Формат основан на [Keep a Changelog](https://keepachangelog.com/ru/1.0.0/),
и проект следует [Semantic Versioning](https://semver.org/lang/ru/).

## [2.0.0] - 2024-12-31

### Исправлено
- Исправлен конфликт зависимостей в notifications service (python-engineio>=4.8.0)
- Исправлена ошибка Werkzeug в notifications service (добавлен allow_unsafe_werkzeug=True)
- Исправлена конфигурация nginx (добавлен DNS resolver для динамического разрешения имен)
- Добавлен keepalive для upstream серверов в nginx

### Добавлено
- **Nginx Reverse Proxy** - единая точка входа для всех сервисов
  - Маршрутизация `/api/*` → API Gateway
  - Маршрутизация `/notifications/*` → Notifications Service
  - Маршрутизация `/statistics/*` → Statistics Service
  - Поддержка WebSocket для real-time уведомлений
  - Кэширование статических файлов
- **Единая цветовая схема** - создан `src/theme.js` с централизованными цветами
- **Скролл в настройках** - добавлен кастомный скроллбар в компоненте Settings
- **Dockerfile.nginx** - контейнер для nginx reverse proxy
- **NGINX_SETUP.md** - документация по настройке nginx

### Изменено
- **Дизайн унифицирован** - убраны все градиенты из компонентов
  - Login.js - фон и кнопка используют единый цвет `#4a90e2`
  - Settings.js - аватар и кнопки без градиентов
  - UserInfo.js - аватар без градиента
- **docker-compose.microservices.yml** - добавлен nginx сервис
  - Все сервисы теперь доступны только через nginx (порт 80)
  - Прямые порты закрыты для безопасности
- **Settings.js** - добавлен скролл с кастомным скроллбаром
  - Высота контейнера: `100vh`
  - `overflow-y: auto`
  - Кастомный стиль скроллбара

### Удалено
- Градиенты из всех компонентов (linear-gradient)
- Документация (ARCHITECTURE.md, DEPLOY.md, GITLAB_PUSH.md, REFACTORING_SUMMARY.md) - перенесена в README

### Технические детали
- Nginx конфигурация: `nginx/nginx.conf`
- Максимальный размер загружаемых файлов: 50MB
- Таймауты: 60 секунд
- Кэширование статики: 30 дней

## [1.0.0] - 2024-12-30

### Добавлено
- Микросервисная архитектура
  - API Gateway (порт 5000)
  - Notifications Service (порт 5001) с WebSocket
  - Statistics Service (порт 5002) с кэшированием
- Версионирование API (v1)
- Layered Architecture (API → Services → Repositories → DB)
- DTOs для валидации данных
- Кастомные исключения с кодами ошибок
- Централизованное логирование
- Асинхронная отправка уведомлений
- Docker Compose для микросервисов

### Технические детали
- React 18 фронтенд
- Flask backend с SQLAlchemy
- PostgreSQL 15 база данных
- Docker контейнеризация

---

## Формат версий

- **MAJOR** - несовместимые изменения API
- **MINOR** - новая функциональность с обратной совместимостью
- **PATCH** - исправления ошибок с обратной совместимостью

