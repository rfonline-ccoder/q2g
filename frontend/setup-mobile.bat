@echo off
echo 🚀 Настройка мобильной версии Quiz2Go...
echo.

echo 📦 Установка зависимостей...
call npm install

echo.
echo 📱 Добавление мобильных платформ...
call npm run mobile:add

echo.
echo 🔨 Сборка проекта...
call npm run mobile:build

echo.
echo ✅ Готово! Теперь вы можете:
echo.
echo 📱 Для Android: npm run mobile:android
echo 🍎 Для iOS: npm run mobile:ios
echo.
echo 📖 Подробная инструкция в файле MOBILE_SETUP.md
pause
