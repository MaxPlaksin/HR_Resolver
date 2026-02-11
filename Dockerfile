# AGB-HR-SYSTEM: один образ — фронт (React build) + бэкенд (Flask)
# Сборка фронта
FROM node:18-alpine AS frontend
WORKDIR /app
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
# Сборка без REACT_APP_API_URL — в одном контейнере запросы идут на тот же хост
RUN npm run build

# Бэкенд + статика фронта
FROM python:3.9-slim
WORKDIR /app

RUN apt-get update && apt-get install -y gcc libpq-dev && rm -rf /var/lib/apt/lists/*

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ .
RUN mkdir -p uploads uploads/reports

# Копируем собранный фронт в каталог static (Flask будет раздавать его)
COPY --from=frontend /app/build ./static

ENV FLASK_SERVE_STATIC=1
EXPOSE 5000

CMD ["python", "app.py"]
