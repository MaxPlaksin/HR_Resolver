# Настройка DNS для agb-taskflow.ru

Для работы приложения на домене agb-taskflow.ru необходимо настроить DNS записи:

## A записи:
- agb-taskflow.ru -> 31.130.135.205
- www.agb-taskflow.ru -> 31.130.135.205

## После настройки DNS:
1. Подождите распространения DNS (обычно 5-30 минут)
2. Проверьте: nslookup agb-taskflow.ru
3. Запустите certbot для получения SSL сертификата:
   certbot --nginx -d agb-taskflow.ru -d www.agb-taskflow.ru --non-interactive --agree-tos --email admin@agb-taskflow.ru --redirect

## Текущий статус:
- Backend: http://31.130.135.205:5000 (работает)
- Frontend: http://31.130.135.205:3000 (работает)
- Nginx: настроен для домена agb-taskflow.ru (ожидает DNS)
