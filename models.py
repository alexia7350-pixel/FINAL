from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    course = db.Column(db.String(100), nullable=False)
    deadline = db.Column(db.DateTime, nullable=False)
    reminder_time = db.Column(db.DateTime, nullable=False)
    is_completed = db.Column(db.Boolean, default=False)
    is_reminded = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'course': self.course,
            'deadline': self.deadline.isoformat(),
            'reminder_time': self.reminder_time.isoformat(),
            'is_completed': self.is_completed,
            'created_at': self.created_at.isoformat()
        }

    def __repr__(self):
        return f'<Task {self.title}>'
