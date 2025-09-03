# 🚀 Quiz2Go Frontend - Production Setup

## 📋 **Конфигурация для продакшена:**

### **API сервер:**
- **IP:** 89.169.1.168
- **Порт:** 3333
- **URL:** http://89.169.1.168:3333

### **Frontend:**
- **Порт:** 3000 (или любой доступный)
- **API Base URL:** http://89.169.1.168:3333/api

## 🔧 **Настройка для продакшена:**

### **1. Автоматическое определение окружения:**
Frontend автоматически определяет, работает ли он в продакшене:
- Если `NODE_ENV === 'production'` → использует продакшен API
- Если `hostname !== 'localhost'` → использует продакшен API

### **2. API конфигурация:**
```javascript
// frontend/src/config/api.js
PRODUCTION: {
  BASE_URL: 'http://89.169.1.168:3333',
  API_URL: 'http://89.169.1.168:3333/api',
  WS_URL: 'ws://89.169.1.168:3333',
  TIMEOUT: 30000
}
```

## 🚀 **Запуск в продакшене:**

### **Сборка для продакшена:**
```bash
npm run build
```

### **Запуск production сервера:**
```bash
# Установить serve глобально
npm install -g serve

# Запустить на порту 3000
serve -s build -l 3000

# Или на любом другом порту
serve -s build -l 8080
```

### **Или через nginx/apache:**
Настройте веб-сервер для раздачи папки `build/`

## 🌐 **Доступные endpoints:**

### **Frontend:**
```
http://89.169.1.168:3000/          # Главная страница
http://89.169.1.168:3000/login     # Страница входа
http://89.169.1.168:3000/quiz      # Страница квиза
```

### **API (через frontend):**
```
POST http://89.169.1.168:3333/api/auth/login
POST http://89.169.1.168:3333/api/auth/register
GET  http://89.169.1.168:3333/api/quiz/categories
GET  http://89.169.1.168:3333/api/quiz/questions/:categoryId
```

## 📱 **Мобильная версия:**

### **Сборка для мобильных устройств:**
```bash
# Собрать веб-версию
npm run build

# Синхронизировать с мобильными платформами
npm run mobile:sync

# Открыть Android Studio
npm run mobile:android

# Открыть Xcode (только на macOS)
npm run mobile:ios
```

## 🔒 **Безопасность:**

- **CORS** настроен на backend для frontend
- **API ключи** передаются через заголовки
- **Session management** через localStorage
- **Rate limiting** на backend

## 📝 **Переменные окружения:**

Frontend автоматически определяет окружение, но можно создать `.env.production`:
```env
REACT_APP_BACKEND_URL=http://89.169.1.168:3333
REACT_APP_API_BASE_URL=http://89.169.1.168:3333/api
REACT_APP_WS_URL=ws://89.169.1.168:3333
```

## 🚨 **Важные моменты:**

1. **Backend** должен быть запущен на 89.169.1.168:3333
2. **MySQL** должен быть доступен на 89.169.1.168:3306
3. **Порт 3333** должен быть открыт в файрволе
4. **CORS** настроен на backend для frontend

## 🔍 **Проверка работы:**

1. **Запустите backend:** `npm run prod` (в папке backend)
2. **Соберите frontend:** `npm run build`
3. **Запустите frontend:** `serve -s build -l 3000`
4. **Откройте:** http://89.169.1.168:3000
5. **Проверьте API:** http://89.169.1.168:3333/health

## 📊 **Логи и отладка:**

### **Frontend консоль:**
- Проверьте Network tab в DevTools
- Все API запросы должны идти на 89.169.1.168:3333

### **Backend логи:**
- Сервер должен показывать входящие запросы
- CORS ошибки должны отсутствовать

## 🔄 **Обновление:**

### **После изменений в коде:**
1. **Frontend:** `npm run build`
2. **Backend:** перезапустить сервер
3. **Мобильная версия:** `npm run mobile:sync`

---

**Примечание:** Frontend автоматически подключается к продакшен API, когда работает не на localhost.
