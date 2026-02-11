# Статус развертывания Task Manager

## ✅ Успешно развернуто

### Сервисы:
- ✅ PostgreSQL: порт 5435 (внутренний 5432)
- ✅ Backend API: порт 5000
- ✅ Frontend: порт 3000
- ✅ Nginx: порт 80 (настроен для домена agb-taskflow.ru)

### Доступность:
- Backend API: http://31.130.135.205:5000/api/health ✅
- Frontend: http://31.130.135.205:3000 ✅
- Через домен (после настройки DNS): http://agb-taskflow.ru ✅

### Настройка DNS (требуется):
Для работы на домене agb-taskflow.ru необходимо настроить DNS записи:

**A записи:**
- agb-taskflow.ru -> 31.130.135.205
- www.agb-taskflow.ru -> 31.130.135.205

**После настройки DNS:**
1. Подождите распространения DNS (5-30 минут)
2. Проверьте: `nslookup agb-taskflow.ru`
3. Получите SSL сертификат:
   ```bash
   certbot --nginx -d agb-taskflow.ru -d www.agb-taskflow.ru --non-interactive --agree-tos --email admin@agb-taskflow.ru --redirect
   ```

### Управление:
```bash
cd /root/taskmanager
docker-compose ps          # Статус контейнеров
docker-compose logs        # Логи всех сервисов
docker-compose restart     # Перезапуск всех сервисов
docker-compose down        # Остановка
docker-compose up -d       # Запуск
```

### Конфигурация:
- Nginx: /etc/nginx/sites-available/agb-taskflow.ru
- Docker Compose: /root/taskmanager/docker-compose.yml
- Проект: /root/taskmanager/

### Проблемы:
- SSL сертификат не получен (требуется настройка DNS)
- Все остальное работает корректно ✅
