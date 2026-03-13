import os
from dotenv import load_dotenv

load_dotenv()

# База данных — только PostgreSQL, отдельная для демонстрационного HR-приложения (не от другого проекта)
def _database_uri():
    url = os.environ.get('DATABASE_URL')
    if not url:
        return 'postgresql://hr_demo_system:hr_demo_secure@localhost:5436/hr_demo_system'
    # Heroku и др. могут отдавать postgres:// — SQLAlchemy требует postgresql://
    if url.startswith('postgres://'):
        url = 'postgresql://' + url[len('postgres://'):]
    return url

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    SQLALCHEMY_DATABASE_URI = _database_uri()
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {'pool_pre_ping': True}
    
    # Flask-Admin settings
    FLASK_ADMIN_SWATCH = 'cerulean'
    
    # CORS settings (добавлены порты для разработки: 3000, 3001, 3080, 3081)
    CORS_ORIGINS = [
        'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:3080',
        'http://localhost:3081',
        'http://127.0.0.1:3000',
        'http://127.0.0.1:3001',
        'http://127.0.0.1:3080',
        'http://127.0.0.1:3081',
        # Примеры доменов для продакшена (замените на свои при реальном развёртывании):
        'https://your-hr-demo.example.com',
        'https://www.your-hr-demo.example.com',
        'http://your-hr-demo.example.com',
        'http://www.your-hr-demo.example.com'
    ]
