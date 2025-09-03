ю.#!/bin/bash

echo "🚀 Запуск Quiz2Go Backend API..."

# Проверяем, установлен ли Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен. Пожалуйста, установите Docker и попробуйте снова."
    exit 1
fi

# Проверяем, установлен ли Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose не установлен. Пожалуйста, установите Docker Compose и попробуйте снова."
    exit 1
fi

# Проверяем, запущен ли Docker
if ! docker info &> /dev/null; then
    echo "❌ Docker не запущен. Пожалуйста, запустите Docker и попробуйте снова."
    exit 1
fi

echo "✅ Docker и Docker Compose готовы"

# Останавливаем существующие контейнеры
echo "🛑 Останавливаем существующие контейнеры..."
docker-compose down

# Собираем и запускаем контейнеры
echo "🔨 Собираем и запускаем контейнеры..."
docker-compose up --build -d

# Ждем, пока MongoDB запустится
echo "⏳ Ждем запуска MongoDB..."
sleep 10

# Проверяем статус контейнеров
echo "📊 Статус контейнеров:"
docker-compose ps

echo ""
echo "🎉 Quiz2Go Backend API запущен!"
echo ""
echo "📱 API доступен по адресу: http://localhost:8001"
echo "🔍 Health check: http://localhost:8001/api/health"
echo "🗄️ MongoDB: localhost:27017"
echo "🌐 MongoDB Express: http://localhost:8081 (admin/password123)"
echo ""
echo "📚 Документация API: http://localhost:8001/api"
echo ""
echo "🛑 Для остановки используйте: docker-compose down"
echo "📝 Для просмотра логов используйте: docker-compose logs -f"
