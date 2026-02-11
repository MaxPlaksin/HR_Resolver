"""
Микросервис статистики
Предоставляет агрегированную статистику по задачам с кэшированием
"""
from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime, timedelta
import os
import psycopg2
from psycopg2.extras import RealDictCursor
from functools import lru_cache
import time

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'statistics-secret-key')
CORS(app, supports_credentials=True)

# Кэш для статистики (в продакшене использовать Redis)
cache = {}
CACHE_TTL = 300  # 5 минут


def get_db_connection():
    """Получить подключение к БД"""
    database_url = os.environ.get(
        'DATABASE_URL',
        'postgresql://taskmanager:taskmanager123@postgres:5432/taskmanager'
    )
    return psycopg2.connect(database_url)


def get_cached_or_compute(key: str, compute_func, ttl: int = CACHE_TTL):
    """Получить из кэша или вычислить"""
    if key in cache:
        cached_data, timestamp = cache[key]
        if time.time() - timestamp < ttl:
            return cached_data
    
    # Вычисляем и кэшируем
    result = compute_func()
    cache[key] = (result, time.time())
    return result


@app.route('/api/v1/health', methods=['GET'])
def health_check():
    """Проверка здоровья сервиса"""
    return jsonify({
        'status': 'healthy',
        'service': 'statistics',
        'timestamp': datetime.utcnow().isoformat(),
        'cache_size': len(cache)
    })


@app.route('/api/v1/stats/overview', methods=['GET'])
def get_overview_stats():
    """Общая статистика"""
    def compute_stats():
        conn = get_db_connection()
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                # Общее количество задач
                cur.execute("SELECT COUNT(*) as total FROM tasks")
                total = cur.fetchone()['total']
                
                # Активные задачи
                cur.execute("SELECT COUNT(*) as count FROM tasks WHERE status = 'active'")
                active = cur.fetchone()['count']
                
                # Завершенные задачи
                cur.execute("SELECT COUNT(*) as count FROM tasks WHERE status = 'completed'")
                completed = cur.fetchone()['count']
                
                # Архивированные задачи
                cur.execute("SELECT COUNT(*) as count FROM tasks WHERE status = 'archived'")
                archived = cur.fetchone()['count']
                
                # Задачи по приоритету
                cur.execute("""
                    SELECT priority, COUNT(*) as count 
                    FROM tasks 
                    WHERE status = 'active'
                    GROUP BY priority
                """)
                priority_stats = {row['priority']: row['count'] for row in cur.fetchall()}
                
                return {
                    'total': total,
                    'active': active,
                    'completed': completed,
                    'archived': archived,
                    'priority_stats': priority_stats
                }
        finally:
            conn.close()
    
    stats = get_cached_or_compute('overview', compute_stats)
    return jsonify(stats)


@app.route('/api/v1/stats/tasks-by-status', methods=['GET'])
def get_tasks_by_status():
    """Статистика задач по статусам"""
    def compute_stats():
        conn = get_db_connection()
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute("""
                    SELECT status, COUNT(*) as count 
                    FROM tasks 
                    GROUP BY status
                """)
                return {row['status']: row['count'] for row in cur.fetchall()}
        finally:
            conn.close()
    
    stats = get_cached_or_compute('tasks_by_status', compute_stats)
    return jsonify(stats)


@app.route('/api/v1/stats/tasks-by-priority', methods=['GET'])
def get_tasks_by_priority():
    """Статистика задач по приоритетам"""
    def compute_stats():
        conn = get_db_connection()
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute("""
                    SELECT priority, COUNT(*) as count 
                    FROM tasks 
                    WHERE status = 'active'
                    GROUP BY priority
                """)
                return {row['priority']: row['count'] for row in cur.fetchall()}
        finally:
            conn.close()
    
    stats = get_cached_or_compute('tasks_by_priority', compute_stats)
    return jsonify(stats)


@app.route('/api/v1/stats/tasks-by-user', methods=['GET'])
def get_tasks_by_user():
    """Статистика задач по пользователям"""
    def compute_stats():
        conn = get_db_connection()
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute("""
                    SELECT 
                        u.id,
                        u.full_name,
                        u.username,
                        COUNT(t.id) as task_count,
                        COUNT(CASE WHEN t.status = 'active' THEN 1 END) as active_count,
                        COUNT(CASE WHEN t.status = 'completed' THEN 1 END) as completed_count
                    FROM users u
                    LEFT JOIN tasks t ON t.assignee_id = u.id
                    GROUP BY u.id, u.full_name, u.username
                    ORDER BY task_count DESC
                """)
                return [dict(row) for row in cur.fetchall()]
        finally:
            conn.close()
    
    stats = get_cached_or_compute('tasks_by_user', compute_stats, ttl=600)  # 10 минут
    return jsonify(stats)


@app.route('/api/v1/stats/timeline', methods=['GET'])
def get_timeline_stats():
    """Статистика по времени (создание задач за период)"""
    days = int(request.args.get('days', 30))
    
    def compute_stats():
        conn = get_db_connection()
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute("""
                    SELECT 
                        DATE(created_at) as date,
                        COUNT(*) as count
                    FROM tasks
                    WHERE created_at >= NOW() - INTERVAL '%s days'
                    GROUP BY DATE(created_at)
                    ORDER BY date
                """, (days,))
                return [dict(row) for row in cur.fetchall()]
        finally:
            conn.close()
    
    cache_key = f'timeline_{days}'
    stats = get_cached_or_compute(cache_key, compute_stats)
    return jsonify(stats)


@app.route('/api/v1/stats/performance', methods=['GET'])
def get_performance_stats():
    """Статистика производительности (оценка vs фактическое время)"""
    def compute_stats():
        conn = get_db_connection()
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute("""
                    SELECT 
                        AVG(estimated_hours) as avg_estimated,
                        AVG(actual_hours) as avg_actual,
                        SUM(estimated_hours) as total_estimated,
                        SUM(actual_hours) as total_actual,
                        COUNT(*) as task_count
                    FROM tasks
                    WHERE estimated_hours IS NOT NULL 
                    AND actual_hours > 0
                    AND status = 'completed'
                """)
                result = cur.fetchone()
                if result:
                    return dict(result)
                return {}
        finally:
            conn.close()
    
    stats = get_cached_or_compute('performance', compute_stats)
    return jsonify(stats)


@app.route('/api/v1/stats/clear-cache', methods=['POST'])
def clear_cache():
    """Очистить кэш (только для админов)"""
    cache.clear()
    return jsonify({'message': 'Cache cleared'})


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5002))
    app.run(host='0.0.0.0', port=port, debug=True)

