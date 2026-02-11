import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or \
        'postgresql://agb_hr:agb_hr_secure@localhost:5432/agb_hr'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Flask-Admin settings
    FLASK_ADMIN_SWATCH = 'cerulean'
    
    # CORS settings
    CORS_ORIGINS = [
        'http://localhost:3000', 
        'http://127.0.0.1:3000',
        'https://agb-taskflow.ru',
        'https://www.agb-taskflow.ru',
        'http://agb-taskflow.ru',
        'http://www.agb-taskflow.ru'
    ]
