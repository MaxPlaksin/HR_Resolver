-- Миграция для добавления отделов и связи с пользователями и задачами

-- Создание таблицы отделов
CREATE TABLE IF NOT EXISTS departments (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Добавление поля department_id в таблицу users
ALTER TABLE users ADD COLUMN IF NOT EXISTS department_id INTEGER REFERENCES departments(id);

-- Добавление поля department_id в таблицу tasks
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS department_id INTEGER REFERENCES departments(id);

-- Создание индексов для оптимизации запросов
CREATE INDEX IF NOT EXISTS idx_users_department_id ON users(department_id);
CREATE INDEX IF NOT EXISTS idx_tasks_department_id ON tasks(department_id);

-- Вставка отделов для системы испытательного срока (AGB-HR-SYSTEM)
INSERT INTO departments (name, description) VALUES
    ('Отдел комплектации и снабжения', 'Комплектация и снабжение')
ON CONFLICT (name) DO NOTHING;

