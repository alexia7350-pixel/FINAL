from flask import Flask, render_template, request, jsonify
from datetime import datetime
from config import Config
from models import db, Task
from scheduler import start_scheduler

app = Flask(__name__)
app.config.from_object(Config)
db.init_app(app)

with app.app_context():
    db.create_all()
    start_scheduler(app)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    tasks = Task.query.order_by(Task.deadline).all()
    return jsonify([task.to_dict() for task in tasks])

@app.route('/api/tasks', methods=['POST'])
def add_task():
    data = request.json
    try:
        deadline = datetime.fromisoformat(data['deadline'].replace('Z', '+00:00'))
        reminder_time = datetime.fromisoformat(data['reminder_time'].replace('Z', '+00:00'))
        
        new_task = Task(
            title=data['title'],
            course=data['course'],
            deadline=deadline,
            reminder_time=reminder_time
        )
        db.session.add(new_task)
        db.session.commit()
        return jsonify(new_task.to_dict()), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    task = Task.query.get_or_404(task_id)
    db.session.delete(task)
    db.session.commit()
    return '', 204

@app.route('/api/tasks/<int:task_id>/toggle', methods=['PATCH'])
def toggle_task(task_id):
    task = Task.query.get_or_404(task_id)
    task.is_completed = not task.is_completed
    db.session.commit()
    return jsonify(task.to_dict())

if __name__ == '__main__':
    # use_reloader=False 避免重複啟動排程器
    app.run(debug=True, use_reloader=False)
