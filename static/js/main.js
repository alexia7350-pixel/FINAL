document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('add-task-form');
    const taskList = document.getElementById('task-list');
    const tabs = document.querySelectorAll('.tab');
    
    let currentFilter = 'pending';
    let tasks = [];

    // Fetch tasks
    async function fetchTasks() {
        try {
            const res = await fetch('/api/tasks');
            tasks = await res.json();
            renderTasks();
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
            taskList.innerHTML = `<div style="color: var(--danger); text-align: center; padding: 2rem;">無法載入任務 🥲</div>`;
        }
    }

    // Render tasks based on filter
    function renderTasks() {
        taskList.innerHTML = '';
        const filteredTasks = tasks.filter(task => 
            currentFilter === 'completed' ? task.is_completed : !task.is_completed
        );

        if (filteredTasks.length === 0) {
            taskList.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 2rem;">目前沒有${currentFilter === 'completed' ? '已完成' : '待完成'}的任務 🎉</div>`;
            return;
        }

        filteredTasks.forEach(task => {
            // Convert UTC to local
            const deadlineLocal = new Date(task.deadline);
            const isUrgent = deadlineLocal - new Date() < 86400000 && !task.is_completed && deadlineLocal > new Date(); // less than 24h
            const isOverdue = deadlineLocal < new Date() && !task.is_completed;

            const card = document.createElement('div');
            card.className = `task-card ${task.is_completed ? 'completed' : ''}`;
            
            card.innerHTML = `
                <div class="checkbox-wrapper" onclick="toggleTask(${task.id})">
                    <i class="ph ${task.is_completed ? 'ph-check-circle-fill' : 'ph-circle'}"></i>
                </div>
                <div class="task-info">
                    <div class="task-title">${escapeHTML(task.title)}</div>
                    <div class="task-meta">
                        <span class="meta-item"><i class="ph ph-book"></i> ${escapeHTML(task.course)}</span>
                        <span class="meta-item ${isUrgent || isOverdue ? 'urgent' : ''}">
                            <i class="ph ${isOverdue ? 'ph-warning' : 'ph-clock'}"></i> 
                            ${isOverdue ? '已逾期：' : '截止：'}${formatDate(deadlineLocal)}
                        </span>
                    </div>
                </div>
                <button class="btn-delete" onclick="deleteTask(${task.id})" title="刪除任務">
                    <i class="ph ph-trash"></i>
                </button>
            `;
            taskList.appendChild(card);
        });
    }

    // Add Task
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Disable button during submission
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> 建立中...';
        submitBtn.disabled = true;

        const newTask = {
            title: document.getElementById('title').value,
            course: document.getElementById('course').value,
            deadline: new Date(document.getElementById('deadline').value).toISOString(),
            reminder_time: new Date(document.getElementById('reminder_time').value).toISOString()
        };

        try {
            const res = await fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newTask)
            });
            if (res.ok) {
                form.reset();
                // Switch back to pending tab if on completed
                if (currentFilter === 'completed') {
                    tabs[0].click();
                } else {
                    fetchTasks();
                }
            } else {
                alert('新增失敗');
            }
        } catch (error) {
            console.error('Failed to add task:', error);
            alert('新增失敗，請檢查網路連線');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });

    // Toggle Task status
    window.toggleTask = async (id) => {
        try {
            await fetch(`/api/tasks/${id}/toggle`, { method: 'PATCH' });
            fetchTasks();
        } catch (error) {
            console.error('Failed to toggle task:', error);
        }
    };

    // Delete Task
    window.deleteTask = async (id) => {
        if (!confirm('確定要刪除這個任務嗎？')) return;
        try {
            await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
            fetchTasks();
        } catch (error) {
            console.error('Failed to delete task:', error);
        }
    };

    // Tab switching
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.dataset.filter;
            renderTasks();
        });
    });

    // Utilities
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    function formatDate(date) {
        return `${date.getMonth()+1}/${date.getDate()} ${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;
    }

    // Set default datetime values for convenience
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    now.setDate(now.getDate() + 1); // tomorrow
    document.getElementById('deadline').value = now.toISOString().slice(0, 16);
    
    const reminder = new Date(now);
    reminder.setHours(reminder.getHours() - 12); // remind 12h before
    document.getElementById('reminder_time').value = reminder.toISOString().slice(0, 16);

    // Initial load
    fetchTasks();
});
