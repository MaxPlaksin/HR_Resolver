"""
Клиент для взаимодействия с микросервисом статистики
"""
import requests
from typing import Dict, Any, Optional
import os
import sys

# Добавляем путь к backend для импорта утилит
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../../backend'))

try:
    from utils.logger import logger
except ImportError:
    import logging
    logger = logging.getLogger(__name__)


class StatisticsClient:
    """Клиент для получения статистики"""
    
    def __init__(self):
        self.base_url = os.environ.get(
            'STATISTICS_SERVICE_URL',
            'http://localhost:5002'
        )
        self.timeout = 10
    
    def _get(self, endpoint: str, params: Optional[Dict] = None) -> Optional[Dict]:
        """GET запрос"""
        try:
            url = f"{self.base_url}{endpoint}"
            response = requests.get(url, params=params, timeout=self.timeout)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            logger.warning(f"Failed to get statistics: {e}")
            return None
    
    def get_overview(self) -> Optional[Dict]:
        """Получить общую статистику"""
        return self._get('/api/v1/stats/overview')
    
    def get_tasks_by_status(self) -> Optional[Dict]:
        """Статистика по статусам"""
        return self._get('/api/v1/stats/tasks-by-status')
    
    def get_tasks_by_priority(self) -> Optional[Dict]:
        """Статистика по приоритетам"""
        return self._get('/api/v1/stats/tasks-by-priority')
    
    def get_tasks_by_user(self) -> Optional[list]:
        """Статистика по пользователям"""
        return self._get('/api/v1/stats/tasks-by-user')
    
    def get_timeline(self, days: int = 30) -> Optional[list]:
        """Статистика по времени"""
        return self._get('/api/v1/stats/timeline', params={'days': days})
    
    def get_performance(self) -> Optional[Dict]:
        """Статистика производительности"""
        return self._get('/api/v1/stats/performance')

