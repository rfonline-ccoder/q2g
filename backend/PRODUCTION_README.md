# 🚀 Quiz2Go Backend - Production Setup

## 📋 **Конфигурация для продакшена:**

### **Сервер:**
- **IP:** 89.169.1.168
- **Порт:** 3333
- **База данных:** MySQL на 89.169.1.168:3306

### **База данных:**
- **DB_NAME:** q2g
- **DB_USER:** hesus
- **DB_PASSWORD:** (пустой)
- **DB_HOST:** 89.169.1.168
- **DB_PORT:** 3306

## 🔧 **Запуск в продакшене:**

### **Linux/Mac:**
```bash
npm run prod
```

### **Windows:**
```bash
npm run prod:windows
```

### **Ручной запуск:**
```bash
NODE_ENV=production PORT=3333 node server.js
```

## 🌐 **Доступные endpoints:**

### **Проверка здоровья:**
```
GET http://89.169.1.168:3333/health
```

### **API endpoints:**
```
POST http://89.169.1.168:3333/api/auth/login
POST http://89.169.1.168:3333/api/auth/register
GET  http://89.169.1.168:3333/api/quiz/categories
GET  http://89.169.1.168:3333/api/quiz/questions/:categoryId
POST http://89.169.1.168:3333/api/quiz/submit
POST http://89.169.1.168:3333/api/quiz/complete
GET  http://89.169.1.168:3333/api/user/profile
GET  http://89.169.1.168:3333/api/coupons
```

## 📊 **Логи при запуске:**

После успешного запуска вы увидите:
```
🚀 Сервер запущен на порту 3333
🌐 Доступен по адресу: http://89.169.1.168:3333
📊 Проверка здоровья: http://89.169.1.168:3333/health
🔗 API доступен по адресу: http://89.169.1.168:3333/api
💾 База данных: MySQL 89.169.1.168:3306/q2g
```

## 🔒 **Безопасность:**

- **CORS** настроен для продакшена
- **Rate limiting** включен (100 запросов/15 минут)
- **Helmet** для защиты заголовков
- **Session store** в MySQL

## 📝 **Переменные окружения:**

Создайте файл `.env` в папке backend:
```env
NODE_ENV=production
PORT=3333
DB_NAME=q2g
DB_USER=hesus
DB_PASSWORD=
DB_HOST=89.169.1.168
DB_PORT=3306
SESSION_SECRET=your-production-session-secret-key-here
ALLOWED_ORIGINS=http://89.169.1.168:3000,https://89.169.1.168:3000
```

## 🚨 **Важные моменты:**

1. **Порт 3333** должен быть открыт в файрволе
2. **MySQL** должен быть доступен на 89.169.1.168:3306
3. **Frontend** должен быть настроен на работу с этим API
4. **CORS** настроен для frontend на порту 3000

## 🔍 **Проверка работы:**

1. **Запустите сервер:** `npm run prod`
2. **Проверьте здоровье:** `curl http://89.169.1.168:3333/health`
3. **Проверьте API:** `curl http://89.169.1.168:3333/api/categories`

## 📱 **Frontend интеграция:**

Frontend уже настроен для работы с этим API через:
- `frontend/src/config/api.js`
- `frontend/src/services/api.js`

Все запросы будут автоматически направляться на `89.169.1.168:3333` в продакшене.
