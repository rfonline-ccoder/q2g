@echo off
echo 🚀 Быстрый запуск мобильной версии Quiz2Go...
echo.

echo 📦 Проверяю зависимости...
if not exist "node_modules" (
    echo Устанавливаю зависимости...
    call npm install
) else (
    echo Зависимости уже установлены
)

echo.
echo 📱 Добавляю мобильные платформы...
if not exist "android" (
    call npx cap add android
) else (
    echo Android платформа уже добавлена
)

if not exist "ios" (
    call npx cap add ios
) else (
    echo iOS платформа уже добавлена
)

echo.
echo 🔨 Собираю проект...
call npm run build

echo.
echo 🔄 Синхронизирую с мобильными платформами...
call npx cap sync

echo.
echo ✅ Готово! Теперь вы можете:
echo.
echo 📱 Для Android: npm run mobile:android
echo 🍎 Для iOS: npm run mobile:ios
echo.
echo 📖 Подробная инструкция в файле MOBILE_SETUP.md
pause
