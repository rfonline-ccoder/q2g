@echo off
chcp 65001 >nul
echo 🚀 Запуск Quiz2Go Backend API...

REM Проверяем, установлен ли Docker
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker не установлен. Пожалуйста, установите Docker и попробуйте снова.
    pause
    exit /b 1
)

REM Проверяем, установлен ли Docker Compose
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose не установлен. Пожалуйста, установите Docker Compose и попробуйте снова.
    pause
    exit /b 1
)

REM Проверяем, запущен ли Docker
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker не запущен. Пожалуйста, запустите Docker и попробуйте снова.
    pause
    exit /b 1
)

echo ✅ Docker и Docker Compose готовы

REM Останавливаем существующие контейнеры
echo 🛑 Останавливаем существующие контейнеры...
docker-compose down

REM Собираем и запускаем контейнеры
echo 🔨 Собираем и запускаем контейнеры...
docker-compose up --build -d

REM Ждем, пока MongoDB запустится
echo ⏳ Ждем запуска MongoDB...
timeout /t 10 /nobreak >nul

REM Проверяем статус контейнеров
echo 📊 Статус контейнеров:
docker-compose ps

echo.
echo 🎉 Quiz2Go Backend API запущен!
echo.
echo 📱 API доступен по адресу: http://localhost:8001
echo 🔍 Health check: http://localhost:8001/api/health
echo 🗄️ MongoDB: localhost:27017
echo 🌐 MongoDB Express: http://localhost:8081 (admin/password123)
echo.
echo 📚 Документация API: http://localhost:8001/api
echo.
echo 🛑 Для остановки используйте: docker-compose down
echo 📝 Для просмотра логов используйте: docker-compose logs -f
echo.
pause
