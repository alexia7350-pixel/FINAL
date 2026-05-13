import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

class Config:
    # Flask configuration
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'a-very-secret-key-for-project'
    
    # SQLAlchemy configuration
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or \
        'sqlite:///' + os.path.join(BASE_DIR, 'app.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # LINE Notify API token (請填入您的 Token)
    LINE_NOTIFY_TOKEN = os.environ.get('LINE_NOTIFY_TOKEN') or 'YOUR_LINE_NOTIFY_TOKEN'
