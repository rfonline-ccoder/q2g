# Quiz2Go Backend API

Полноценный Node.js API сервер для приложения Quiz2Go - мультиязычной викторины о Словении.

## 🚀 Возможности

- **Аутентификация**: JWT токены с 30-дневным сроком действия
- **Викторины**: 6 категорий с 20 вопросами каждая
- **Мультиязычность**: Поддержка 7 языков (EN, RU, SL, DE, IT, FR, UK)
- **Система купонов**: Автоматическое награждение за высокие баллы
- **Прогресс пользователя**: Отслеживание завершенных категорий
- **Мобильная готовность**: Оптимизировано для Android/iOS приложений

## 📋 Требования

- Node.js 18+ 
- MongoDB 4.4+
- npm или yarn

## 🛠️ Установка

1. **Клонируйте репозиторий**
```bash
git clone <your-repo-url>
cd backend
```

2. **Установите зависимости**
```bash
npm install
```

3. **Настройте переменные окружения**
```bash
cp env.example .env
```

Отредактируйте `.env` файл:
```env
NODE_ENV=development
PORT=8001
MONGODB_URI=mongodb://localhost:27017/quiz2go
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=30d
BCRYPT_ROUNDS=12
```

4. **Запустите MongoDB**
```bash
# Локально
mongod

# Или используйте Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

5. **Инициализируйте базу данных**
```bash
npm run init-db
```

6. **Запустите сервер**
```bash
# Режим разработки
npm run dev

# Продакшн
npm start
```

## 📚 API Endpoints

### Аутентификация
- `POST /api/auth/register` - Регистрация пользователя
- `POST /api/auth/login` - Вход пользователя
- `POST /api/auth/refresh` - Обновление токена
- `POST /api/auth/logout` - Выход пользователя
- `GET /api/auth/me` - Профиль пользователя
- `PUT /api/auth/profile` - Обновление профиля

### Категории
- `GET /api/categories` - Все категории
- `GET /api/categories/:id` - Конкретная категория
- `GET /api/categories/:id/stats` - Статистика категории
- `GET /api/categories/:id/leaderboard` - Таблица лидеров
- `GET /api/categories/:id/questions/count` - Количество вопросов

### Викторины
- `GET /api/quiz/:categoryId/questions` - Вопросы для викторины
- `POST /api/quiz/:categoryId/submit` - Отправка ответов
- `GET /api/quiz/:categoryId/session/:sessionId` - Информация о сессии
- `DELETE /api/quiz/:categoryId/session/:sessionId` - Отмена сессии
- `GET /api/quiz/:categoryId/hint` - Получение подсказки
- `POST /api/quiz/:categoryId/pause` - Приостановка викторины

### Пользователи
- `GET /api/user/progress` - Прогресс пользователя
- `GET /api/user/coupons` - Купоны пользователя
- `GET /api/user/coupons/:id` - Конкретный купон
- `POST /api/user/coupons/:id/use` - Использование купона
- `GET /api/user/statistics` - Общая статистика
- `GET /api/user/history` - История викторин
- `GET /api/user/achievements` - Достижения

## 🔐 Аутентификация

Все защищенные endpoints требуют JWT токен в заголовке:
```
Authorization: Bearer <your-jwt-token>
```

## 📱 Мобильная готовность

API оптимизирован для мобильных приложений:

- **CORS**: Настроен для Capacitor и Ionic
- **Rate Limiting**: Защита от злоупотреблений
- **Офлайн поддержка**: Возможность приостановки викторин
- **Push уведомления**: Готовность для интеграции
- **Геолокация**: Поддержка для будущих функций

## 🗄️ Структура базы данных

### Коллекции
- **Users** - Пользователи и их прогресс
- **Questions** - Вопросы викторин
- **QuizSessions** - Сессии викторин
- **Coupons** - Доступные купоны
- **UserCoupons** - Купоны пользователей

### Индексы
Оптимизированы для быстрых запросов по:
- Категориям и языкам
- Пользователям и сессиям
- Купонам и их статусам

## 🧪 Тестирование

```bash
# Запуск тестов
npm test

# Тесты с покрытием
npm run test:coverage
```

## 📊 Мониторинг

- **Health Check**: `GET /api/health`
- **Логирование**: Структурированные логи
- **Обработка ошибок**: Централизованная обработка
- **Валидация**: Express-validator для входных данных

## 🚀 Развертывание

### Docker
```bash
docker build -t quiz2go-backend .
docker run -p 8001:8001 quiz2go-backend
```

### Kubernetes
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: quiz2go-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: quiz2go-backend
  template:
    metadata:
      labels:
        app: quiz2go-backend
    spec:
      containers:
      - name: backend
        image: quiz2go-backend:latest
        ports:
        - containerPort: 8001
        env:
        - name: MONGODB_URI
          valueFrom:
            secretKeyRef:
              name: mongodb-secret
              key: uri
```

### Environment Variables
- `NODE_ENV` - Окружение (development/production)
- `PORT` - Порт сервера
- `MONGODB_URI` - URI MongoDB
- `JWT_SECRET` - Секрет для JWT
- `JWT_EXPIRES_IN` - Время жизни JWT токена

## 🔧 Разработка

### Структура проекта
```
backend/
├── models/          # Mongoose модели
├── routes/          # Express маршруты
├── middleware/      # Middleware функции
├── scripts/         # Скрипты инициализации
├── tests/           # Тесты
├── server.js        # Основной файл сервера
├── package.json     # Зависимости
└── README.md        # Документация
```

### Добавление новых endpoints
1. Создайте маршрут в соответствующем файле в `routes/`
2. Добавьте валидацию входных данных
3. Обработайте ошибки
4. Добавьте тесты
5. Обновите документацию

### Добавление новых моделей
1. Создайте схему в `models/`
2. Добавьте индексы для оптимизации
3. Создайте методы модели
4. Добавьте валидацию

## 📈 Производительность

- **Кэширование**: Готовность для Redis
- **Сжатие**: Gzip для ответов
- **Оптимизация запросов**: Агрегация MongoDB
- **Пагинация**: Для больших списков
- **Rate Limiting**: Защита от DDoS

## 🔒 Безопасность

- **JWT токены**: Безопасная аутентификация
- **Хеширование паролей**: bcrypt с 12 раундами
- **CORS**: Настроен для мобильных приложений
- **Helmet**: Заголовки безопасности
- **Rate Limiting**: Защита от брутфорса
- **Валидация**: Проверка всех входных данных

## 🌐 Интернационализация

Поддержка 7 языков:
- Английский (EN)
- Русский (RU)
- Словенский (SL)
- Немецкий (DE)
- Итальянский (IT)
- Французский (FR)
- Украинский (UK)

## 📞 Поддержка

- **Issues**: GitHub Issues
- **Документация**: API документация
- **Примеры**: Тестовые данные и скрипты

## 📄 Лицензия

MIT License - см. файл LICENSE для деталей.

---

**Quiz2Go Backend** - Готов для мобильной разработки! 🚀📱
