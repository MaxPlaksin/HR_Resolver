# Инструкция по настройке SSL для agb-taskflow.ru

## Текущий статус

- ✅ Nginx настроен для работы с HTTP (временная конфигурация)
- ✅ Приложение работает на http://agb-taskflow.ru
- ⏳ Ожидается настройка DNS записей
- ⏳ SSL сертификат будет получен после настройки DNS

## Шаг 1: Настройка DNS записей

Необходимо настроить следующие A записи в DNS вашего домена:

```
agb-taskflow.ru      A    31.130.135.205
www.agb-taskflow.ru  A    31.130.135.205
```

После настройки DNS подождите 5-30 минут для распространения изменений.

## Шаг 2: Проверка DNS

После настройки DNS, проверьте что записи работают:

```bash
dig +short agb-taskflow.ru
dig +short www.agb-taskflow.ru
```

Оба должны возвращать: `31.130.135.205`

## Шаг 3: Получение SSL сертификата

После того как DNS записи настроены и распространились, выполните на сервере:

```bash
ssh root@31.130.135.205

# Обновите конфигурацию Nginx на HTTPS версию
cd /root/taskmanager
cp nginx/agb-taskflow.ru.conf /etc/nginx/sites-available/agb-taskflow.ru

# Сначала получите сертификат (standalone режим, так как Nginx еще не настроен на HTTPS)
certbot certonly --standalone -d agb-taskflow.ru -d www.agb-taskflow.ru \
  --email admin@agb-taskflow.ru \
  --agree-tos \
  --non-interactive

# После получения сертификата, обновите конфигурацию Nginx
nginx -t
systemctl reload nginx
```

## Шаг 4: Автоматическое обновление сертификата

Certbot автоматически настроит cron для обновления сертификата. Проверьте:

```bash
systemctl status certbot.timer
```

## Шаг 5: Переключение на HTTPS конфигурацию

После получения сертификата, конфигурация Nginx автоматически переключится на HTTPS с редиректом с HTTP.

## Проверка безопасности

После настройки HTTPS, проверьте безопасность на:
- https://www.ssllabs.com/ssltest/analyze.html?d=agb-taskflow.ru
- https://securityheaders.com/?q=https://agb-taskflow.ru

## Текущая конфигурация безопасности

### Nginx заголовки:
- X-Frame-Options: SAMEORIGIN
- X-Content-Type-Options: nosniff
- X-XSS-Protection: 1; mode=block
- Referrer-Policy: strict-origin-when-cross-origin
- Strict-Transport-Security (HSTS) - будет добавлен после HTTPS
- Content-Security-Policy

### Flask приложение:
- CSRF Protection (Flask-WTF)
- Rate Limiting (Flask-Limiter)
- Input Validation
- XSS Protection (HTML escaping)
- Secure File Uploads
- Password Strength Validation

## Устранение проблем

### Если DNS не распространился:
Подождите до 48 часов. Обычно это занимает 5-30 минут.

### Если Certbot не может получить сертификат:
1. Убедитесь что DNS записи настроены правильно
2. Проверьте что порты 80 и 443 открыты в firewall
3. Убедитесь что домен указывает на правильный IP

### Если Nginx не запускается:
```bash
nginx -t  # Проверка конфигурации
journalctl -xeu nginx  # Просмотр логов
```
