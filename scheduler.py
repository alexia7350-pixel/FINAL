import requests
from apscheduler.schedulers.background import BackgroundScheduler
from datetime import datetime
from config import Config
from models import db, Task

scheduler = BackgroundScheduler()

def send_line_notify(message):
    token = Config.LINE_NOTIFY_TOKEN
    # If token is not set, we just print
    if token == 'YOUR_LINE_NOTIFY_TOKEN':
        print(f"[{datetime.now()}] [LINE Notify Mock] {message}")
        return
        
    url = 'https://notify-api.line.me/api/notify'
    headers = {
        'Authorization': f'Bearer {token}'
    }
    data = {
        'message': message
    }
    try:
        response = requests.post(url, headers=headers, data=data)
        if response.status_code == 200:
            print(f"[{datetime.now()}] LINE Notify sent successfully.")
        else:
            print(f"[{datetime.now()}] LINE Notify failed: {response.status_code}")
    except Exception as e:
        print(f"[{datetime.now()}] LINE Notify error: {e}")

def check_reminders(app):
    with app.app_context():
        now = datetime.now()
        # 尋找尚未完成、且尚未提醒、且提醒時間已到的作業
        tasks = Task.query.filter(
            Task.is_completed == False,
            Task.is_reminded == False,
            Task.reminder_time <= now
        ).all()
        
        for task in tasks:
            message = f"\n📢 作業提醒！\n科目：{task.course}\n作業：{task.title}\n截止時間：{task.deadline.strftime('%Y-%m-%d %H:%M')}"
            send_line_notify(message)
            task.is_reminded = True
            db.session.commit()

def start_scheduler(app):
    # 每分鐘檢查一次
    scheduler.add_job(func=check_reminders, args=[app], trigger="interval", minutes=1)
    scheduler.start()
