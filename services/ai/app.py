"""
AI сервис для обработки задач и автоматического создания задач из описания менеджера
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
import requests
from datetime import datetime
from typing import Dict, List, Any, Optional

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'ai-service-secret-key')
CORS(app, supports_credentials=True)

# URL основного API (для создания задач)
API_GATEWAY_URL = os.environ.get('API_GATEWAY_URL', 'http://api-gateway:5000')

# Используем OpenAI API или локальную модель
OPENAI_API_KEY = os.environ.get('OPENAI_API_KEY', '')
OPENAI_API_URL = os.environ.get('OPENAI_API_URL', 'https://api.openai.com/v1/chat/completions')

# Если нет OpenAI API, используем простой rule-based подход
USE_OPENAI = bool(OPENAI_API_KEY)


def analyze_task_description(description: str) -> Dict[str, Any]:
    """
    Анализирует описание задачи и извлекает структурированную информацию
    """
    if USE_OPENAI and OPENAI_API_KEY:
        return analyze_with_openai(description)
    else:
        return analyze_with_rules(description)


def analyze_with_openai(description: str) -> Dict[str, Any]:
    """Анализ с использованием OpenAI API"""
    try:
        headers = {
            'Authorization': f'Bearer {OPENAI_API_KEY}',
            'Content-Type': 'application/json'
        }
        
        prompt = f"""Проанализируй описание задачи и извлеки следующую информацию в формате JSON:
{{
    "title": "краткое название задачи",
    "description": "подробное описание",
    "priority": "low/medium/high",
    "estimatedHours": число в часах,
    "tasks": [
        {{
            "title": "название подзадачи",
            "description": "описание подзадачи",
            "assigneeDepartment": "название отдела или null",
            "priority": "low/medium/high"
        }}
    ]
}}

Описание задачи:
{description}

Верни только валидный JSON без дополнительных комментариев."""

        payload = {
            'model': 'gpt-3.5-turbo',
            'messages': [
                {'role': 'system', 'content': 'Ты помощник для анализа задач и создания структурированных задач для разработчиков.'},
                {'role': 'user', 'content': prompt}
            ],
            'temperature': 0.3,
            'max_tokens': 2000
        }
        
        response = requests.post(OPENAI_API_URL, headers=headers, json=payload, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            content = result['choices'][0]['message']['content']
            # Извлекаем JSON из ответа
            import re
            json_match = re.search(r'\{.*\}', content, re.DOTALL)
            if json_match:
                return json.loads(json_match.group())
        
        # Если OpenAI не сработал, используем rule-based
        return analyze_with_rules(description)
        
    except Exception as e:
        print(f"Ошибка при анализе с OpenAI: {e}")
        return analyze_with_rules(description)


def analyze_with_rules(description: str) -> Dict[str, Any]:
    """Простой rule-based анализ задачи"""
    description_lower = description.lower()
    
    # Определяем приоритет по ключевым словам
    priority = 'medium'
    if any(word in description_lower for word in ['срочно', 'urgent', 'критично', 'critical', 'важно', 'important']):
        priority = 'high'
    elif any(word in description_lower for word in ['неважно', 'low priority', 'можно позже']):
        priority = 'low'
    
    # Оценка времени (простая эвристика)
    estimated_hours = 8.0  # По умолчанию
    if 'простой' in description_lower or 'simple' in description_lower:
        estimated_hours = 2.0
    elif 'сложный' in description_lower or 'complex' in description_lower:
        estimated_hours = 16.0
    elif 'большой' in description_lower or 'large' in description_lower:
        estimated_hours = 24.0
    
    # Определяем отдел по ключевым словам
    department = None
    if any(word in description_lower for word in ['frontend', 'интерфейс', 'ui', 'ux', 'верстка']):
        department = 'Frontend'
    elif any(word in description_lower for word in ['backend', 'api', 'сервер', 'база данных', 'database']):
        department = 'Backend'
    elif any(word in description_lower for word in ['mobile', 'мобильный', 'ios', 'android']):
        department = 'Mobile'
    elif any(word in description_lower for word in ['devops', 'инфраструктура', 'deploy', 'docker']):
        department = 'DevOps'
    
    # Разбиваем на подзадачи по предложениям или ключевым фразам
    tasks = []
    sentences = description.split('.')
    
    for i, sentence in enumerate(sentences[:5]):  # Максимум 5 подзадач
        sentence = sentence.strip()
        if len(sentence) > 10:  # Игнорируем очень короткие предложения
            tasks.append({
                'title': f"Подзадача {i+1}: {sentence[:50]}",
                'description': sentence,
                'assigneeDepartment': department,
                'priority': priority
            })
    
    # Если не удалось разбить на подзадачи, создаем одну
    if not tasks:
        tasks.append({
            'title': description[:100],
            'description': description,
            'assigneeDepartment': department,
            'priority': priority
        })
    
    return {
        'title': description.split('.')[0][:100] if description else 'Новая задача',
        'description': description,
        'priority': priority,
        'estimatedHours': estimated_hours,
        'tasks': tasks
    }


@app.route('/api/v1/health', methods=['GET'])
def health_check():
    """Проверка здоровья сервиса"""
    return jsonify({
        'status': 'healthy',
        'service': 'ai',
        'timestamp': datetime.utcnow().isoformat(),
        'openai_enabled': USE_OPENAI
    })


@app.route('/api/v1/ai/analyze', methods=['POST'])
def analyze_task():
    """Анализ описания задачи и создание структурированных задач"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        description = data.get('description', '')
        if not description:
            return jsonify({'error': 'Описание задачи обязательно'}), 400
        
        # Анализируем описание
        analysis = analyze_task_description(description)
        
        return jsonify(analysis), 200
        
    except Exception as e:
        return jsonify({'error': f'Ошибка анализа: {str(e)}'}), 500


@app.route('/api/v1/ai/create-tasks', methods=['POST'])
def create_tasks_from_description():
    """Создание задач из описания менеджера"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        description = data.get('description', '')
        project_id = data.get('projectId')
        stage_id = data.get('stageId')
        department_id = data.get('departmentId')  # ID отдела из запроса
        created_by = data.get('createdBy')  # ID менеджера
        
        if not description:
            return jsonify({'error': 'Описание задачи обязательно'}), 400
        
        if not created_by:
            return jsonify({'error': 'ID создателя обязателен'}), 400
        
        # Анализируем описание
        analysis = analyze_task_description(description)
        
        # Получаем список отделов для поиска по имени
        departments_map = {}
        try:
            dept_response = requests.get(
                f'{API_GATEWAY_URL}/api/v1/departments',
                timeout=5
            )
            if dept_response.status_code == 200:
                departments = dept_response.json()
                departments_map = {d['name']: d['id'] for d in departments}
        except Exception as e:
            print(f"Warning: Could not fetch departments: {e}")
        
        # Создаем задачи через API Gateway
        created_tasks = []
        errors = []
        total_estimated = analysis.get('estimatedHours', 8.0)
        tasks_count = len(analysis.get('tasks', [1]))
        hours_per_task = total_estimated / tasks_count if tasks_count > 0 else total_estimated
        
        for task_data in analysis.get('tasks', []):
            try:
                # Определяем departmentId: сначала из запроса, потом из анализа задачи
                final_department_id = department_id
                if not final_department_id:
                    department_name = task_data.get('assigneeDepartment')
                    if department_name and department_name in departments_map:
                        final_department_id = departments_map[department_name]
                
                task_payload = {
                    'title': task_data.get('title', 'Новая задача'),
                    'description': task_data.get('description', ''),
                    'priority': task_data.get('priority', 'medium'),
                    'status': 'active',
                    'progress': 'not_started',
                    'estimatedHours': hours_per_task,
                    'projectId': project_id,
                    'stageId': stage_id,
                    'departmentId': final_department_id
                }
                
                # Создаем задачу
                response = requests.post(
                    f'{API_GATEWAY_URL}/api/v1/tasks',
                    json=task_payload,
                    headers={'Content-Type': 'application/json'},
                    timeout=10
                )
                
                if response.status_code in [200, 201]:
                    created_tasks.append(response.json())
                else:
                    error_text = response.text
                    try:
                        error_json = response.json()
                        error_text = error_json.get('error', error_text)
                    except:
                        pass
                    errors.append(f"Ошибка создания задачи '{task_data.get('title')}': {error_text}")
                    
            except Exception as e:
                errors.append(f"Ошибка при создании задачи '{task_data.get('title')}': {str(e)}")
        
        return jsonify({
            'success': True,
            'createdTasks': created_tasks,
            'errors': errors,
            'totalCreated': len(created_tasks),
            'totalErrors': len(errors)
        }), 200 if not errors else 207  # 207 Multi-Status
        
    except Exception as e:
        return jsonify({'error': f'Ошибка создания задач: {str(e)}'}), 500


@app.route('/api/v1/ai/chat', methods=['POST'])
def chat():
    """Чат с ИИ для обсуждения задач"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        message = data.get('message', '')
        conversation_history = data.get('history', [])
        
        if not message:
            return jsonify({'error': 'Сообщение обязательно'}), 400
        
        if USE_OPENAI and OPENAI_API_KEY:
            response = chat_with_openai(message, conversation_history)
        else:
            response = chat_with_rules(message)
        
        return jsonify({
            'response': response,
            'timestamp': datetime.utcnow().isoformat()
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Ошибка чата: {str(e)}'}), 500


def chat_with_openai(message: str, history: List[Dict]) -> str:
    """Чат с использованием OpenAI"""
    try:
        headers = {
            'Authorization': f'Bearer {OPENAI_API_KEY}',
            'Content-Type': 'application/json'
        }
        
        messages = [
            {'role': 'system', 'content': 'Ты помощник менеджера проектов. Помогаешь создавать и планировать задачи для разработчиков.'}
        ]
        
        # Добавляем историю
        for h in history[-5:]:  # Последние 5 сообщений
            messages.append({'role': 'user', 'content': h.get('user', '')})
            messages.append({'role': 'assistant', 'content': h.get('assistant', '')})
        
        messages.append({'role': 'user', 'content': message})
        
        payload = {
            'model': 'gpt-3.5-turbo',
            'messages': messages,
            'temperature': 0.7,
            'max_tokens': 1000
        }
        
        response = requests.post(OPENAI_API_URL, headers=headers, json=payload, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            return result['choices'][0]['message']['content']
        else:
            return chat_with_rules(message)
            
    except Exception as e:
        print(f"Ошибка OpenAI чата: {e}")
        return chat_with_rules(message)


def chat_with_rules(message: str) -> str:
    """Простой rule-based чат"""
    message_lower = message.lower()
    
    if any(word in message_lower for word in ['привет', 'hello', 'hi']):
        return 'Привет! Я помогу вам создать задачи для разработчиков. Опишите, что нужно сделать.'
    
    if any(word in message_lower for word in ['создать задачу', 'create task', 'новая задача']):
        return 'Опишите задачу подробно, и я помогу разбить её на подзадачи и назначить их разработчикам.'
    
    if any(word in message_lower for word in ['помощь', 'help', 'что ты умеешь']):
        return 'Я могу:\n1. Анализировать описание задач\n2. Создавать структурированные задачи\n3. Назначать задачи на отделы разработки\n4. Помогать планировать работу'
    
    return 'Понял. Могу помочь создать задачи из вашего описания. Опишите задачу подробнее, и я разобью её на подзадачи для разработчиков.'


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5003))
    app.run(host='0.0.0.0', port=port, debug=True)

