# AGB-HR Backend

Flask API: пользователи, задачи, отчёты о работе (со скриншотами).

## Запуск

```bash
pip install -r requirements.txt
export DATABASE_URL=postgresql://agb_hr:agb_hr_secure@localhost:5435/agb_hr
python init_db.py
python create_admin.py
python app.py
```

Порт: 5000.
