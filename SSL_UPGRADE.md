# Инструкция по обновлению на Let's Encrypt сертификат

## Текущий статус

✅ **HTTPS настроен и работает!**
- Используется самоподписанный сертификат (временный)
- HTTPS доступен по адресу: https://31.130.135.205
- Редирект с HTTP на HTTPS работает
- Все заголовки безопасности настроены

## Важно

Самоподписанный сертификат будет показывать предупреждение в браузере. Это нормально. После получения сертификата от Let's Encrypt предупреждение исчезнет.

## Шаг 1: Настройка DNS

Настройте DNS A записи для домена:

```
agb-taskflow.ru      A    31.130.135.205
www.agb-taskflow.ru  A    31.130.135.205
```

Подождите 5-30 минут для распространения DNS.

## Шаг 2: Проверка DNS

```bash
dig +short agb-taskflow.ru
dig +short www.agb-taskflow.ru
```

Оба должны возвращать: `31.130.135.205`

## Шаг 3: Получение Let's Encrypt сертификата

После настройки DNS выполните на сервере:

```bash
ssh root@31.130.135.205

# Остановите Nginx временно для получения сертификата
systemctl stop nginx

# Получите сертификат через standalone режим
certbot certonly --standalone \
  -d agb-taskflow.ru \
  -d www.agb-taskflow.ru \
  --email admin@agb-taskflow.ru \
  --agree-tos \
  --non-interactive

# Обновите конфигурацию Nginx на Let's Encrypt сертификат
cd /root/taskmanager
cp nginx/agb-taskflow.ru.conf /etc/nginx/sites-available/agb-taskflow.ru

# Проверьте конфигурацию
nginx -t

# Запустите Nginx
systemctl start nginx
systemctl reload nginx
```

## Шаг 4: Автоматическое обновление

Certbot автоматически настроит обновление сертификата. Проверьте:

```bash
systemctl status certbot.timer
```

## Проверка после обновления

1. Откройте https://agb-taskflow.ru в браузере
2. Проверьте что нет предупреждения о сертификате
3. Проверьте безопасность на:
   - https://www.ssllabs.com/ssltest/analyze.html?d=agb-taskflow.ru
   - https://securityheaders.com/?q=https://agb-taskflow.ru

## Текущие настройки безопасности

### SSL/TLS:
- Протоколы: TLSv1.2, TLSv1.3
- Современные шифры
- Отключены устаревшие протоколы

### Заголовки безопасности:
- Strict-Transport-Security (HSTS)
- X-Frame-Options: SAMEORIGIN
- X-Content-Type-Options: nosniff
- X-XSS-Protection: 1; mode=block
- Referrer-Policy: strict-origin-when-cross-origin
- Content-Security-Policy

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
