# Quiz2Go Frontend

## Установка и запуск

### 1. Установка зависимостей
```bash
npm install
```

### 2. Запуск приложения
```bash
npm start
```

Приложение будет доступно по адресу: http://localhost:3000

## 🚀 Мобильная версия

### Быстрый запуск (Windows):
```bash
quick-mobile.bat
```

### Ручная настройка:
```bash
# 1. Установить зависимости
npm install

# 2. Добавить мобильные платформы
npm run mobile:add

# 3. Собрать и синхронизировать
npm run mobile:build
```

### Мобильные команды:
```bash
# Открыть Android Studio
npm run mobile:android

# Открыть Xcode (только на macOS)
npm run mobile:ios

# Синхронизировать изменения
npm run mobile:sync
```

## Что было исправлено

- ✅ Обновлен `react-scripts` до версии 5 (webpack 5)
- ✅ Обновлен `tailwindcss` до версии 3
- ✅ Обновлен `postcss` до версии 8
- ✅ Добавлен CRACO для настройки алиасов
- ✅ Добавлен Capacitor для мобильной версии
- ✅ Исправлены Babel плагины для современного JavaScript
- ✅ Настроены алиасы `@/*` для путей

## Технологии

- React 18
- Tailwind CSS 3
- PostCSS 8
- Webpack 5
- React Router 6
- Radix UI компоненты
- Capacitor (мобильная версия)

## 📱 Мобильная разработка

### Требования:
- **Android**: Android Studio, Android SDK, Java JDK 11+
- **iOS**: macOS, Xcode 14+, Apple Developer Account

### Результат:
- **Android APK** - готовый к установке
- **iOS приложение** - для установки через профиль разработчика

Подробная инструкция в файле `MOBILE_SETUP.md`
