#!/bin/bash
set -e

# Определение директории скрипта
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

echo "=== AnimeScoreML: Локальный запуск приложения (macOS) ==="

# 1. Проверка и подготовка Python окружения
if [ ! -d "venv" ]; then
    echo "1. Создание виртуального окружения Python..."
    python3 -m venv venv
fi

echo "2. Проверка и установка Python-зависимостей..."
./venv/bin/python3 -m pip install --upgrade pip --quiet
./venv/bin/python3 -m pip install -r requirements.txt --quiet || ./venv/bin/python3 -m pip install fastapi uvicorn torch pandas numpy scikit-learn httpx pytest --quiet

# 2. Проверка наличия файла датасета
DATASET_FILE="data/Anime.csv"
if [ ! -f "$DATASET_FILE" ]; then
    echo "ВНИМАНИЕ: Файл данных $DATASET_FILE не найден."
    echo "Пожалуйста, скачайте датасет с Kaggle:"
    echo "https://www.kaggle.com/datasets/vishalmane10/anime-dataset-2022/data"
    echo "и поместите файл 'Anime.csv' в папку '$SCRIPT_DIR/data/'."
    echo ""
    echo "Приложение будет запущено с демонстрационным режимом статуса."
else
    echo "Датасет обнаружен ($DATASET_FILE)."
fi

# 3. Обучение моделей при первом запуске, если артефакты отсутствуют
if [ ! -f "models/analytics.json" ] || [ ! -f "models/lr.pkl" ]; then
    if [ -f "$DATASET_FILE" ]; then
        echo "3. Артефакты моделей не найдены. Запуск первичного обучения пайплайна..."
        ./venv/bin/python3 scripts/train_all.py
    fi
else
    echo "3. Сохраненные модели и аналитика найдены в папке models/."
fi

# 4. Проверка и сборка фронтенда
echo "4. Проверка зависимостей React-фронтенда..."
cd frontend
if [ ! -d "node_modules" ]; then
    echo "Установка node_modules..."
    npm install
fi

echo "Сборка production build фронтенда..."
npm run build
cd "$SCRIPT_DIR"

# 5. Функция корректного завершения дочерних процессов
cleanup() {
    echo ""
    echo "Остановка серверов AnimeScoreML..."
    kill $BACKEND_PID 2>/dev/null || true
    kill $FRONTEND_PID 2>/dev/null || true
    exit 0
}
trap cleanup SIGINT SIGTERM EXIT

# 6. Запуск FastAPI backend
echo "5. Запуск FastAPI backend на http://localhost:8000..."
./venv/bin/python3 -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 &
BACKEND_PID=$!

# Ожидание готовности бэкенда
sleep 2

# 7. Запуск Vite dev/preview фронтенда
echo "6. Запуск React frontend на http://localhost:5173..."
cd frontend
npm run dev -- --host 127.0.0.1 --port 5173 &
FRONTEND_PID=$!
cd "$SCRIPT_DIR"

sleep 2

echo ""
echo "=========================================================="
echo " AnimeScoreML успешно запущен!"
echo " Веб-интерфейс: http://localhost:5173"
echo " REST API Docs: http://localhost:8000/docs"
echo "=========================================================="
echo "Для завершения работы нажмите Ctrl + C"
echo ""

# Попытка открыть в браузере на macOS
if command -v open >/dev/null 2>&1; then
    open "http://localhost:5173" || true
fi

# Ожидание завершения процессов
wait $BACKEND_PID $FRONTEND_PID
