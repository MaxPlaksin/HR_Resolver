"""
API v1 для статистики (прокси к микросервису статистики)
"""
from flask import Blueprint, request, jsonify
from flask_login import login_required
from services.statistics.client import StatisticsClient
from utils.logger import logger

stats_bp = Blueprint('statistics_v1', __name__)
stats_client = StatisticsClient()


@stats_bp.route('/stats', methods=['GET'])
@login_required
def get_stats():
    """Получить общую статистику"""
    try:
        stats = stats_client.get_overview()
        if stats:
            return jsonify(stats), 200
        return jsonify({'error': 'Statistics service unavailable'}), 503
    except Exception as e:
        logger.error(f"Error getting statistics: {e}")
        return jsonify({'error': 'Internal server error'}), 500


@stats_bp.route('/stats/tasks-by-status', methods=['GET'])
@login_required
def get_tasks_by_status():
    """Статистика по статусам"""
    try:
        stats = stats_client.get_tasks_by_status()
        if stats:
            return jsonify(stats), 200
        return jsonify({'error': 'Statistics service unavailable'}), 503
    except Exception as e:
        logger.error(f"Error getting status statistics: {e}")
        return jsonify({'error': 'Internal server error'}), 500


@stats_bp.route('/stats/tasks-by-priority', methods=['GET'])
@login_required
def get_tasks_by_priority():
    """Статистика по приоритетам"""
    try:
        stats = stats_client.get_tasks_by_priority()
        if stats:
            return jsonify(stats), 200
        return jsonify({'error': 'Statistics service unavailable'}), 503
    except Exception as e:
        logger.error(f"Error getting priority statistics: {e}")
        return jsonify({'error': 'Internal server error'}), 500


@stats_bp.route('/stats/tasks-by-user', methods=['GET'])
@login_required
def get_tasks_by_user():
    """Статистика по пользователям"""
    try:
        stats = stats_client.get_tasks_by_user()
        if stats:
            return jsonify(stats), 200
        return jsonify({'error': 'Statistics service unavailable'}), 503
    except Exception as e:
        logger.error(f"Error getting user statistics: {e}")
        return jsonify({'error': 'Internal server error'}), 500

