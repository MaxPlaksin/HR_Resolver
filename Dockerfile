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

# Копируем собранный фронт: index.html и static/js, static/css в один каталог static,
# чтобы Flask по умолчанию отдавал /static/js/... из ./static/js/
COPY --from=frontend /app/build/index.html ./static/
COPY --from=frontend /app/build/static ./static/
COPY --from=frontend /app/build/logo.png ./static/
COPY --from=frontend /app/build/logo.svg ./static/
COPY --from=frontend /app/build/background ./static/background

ENV FLASK_SERVE_STATIC=1
EXPOSE 5000

CMD ["python", "app.py"]
