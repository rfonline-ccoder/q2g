require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);

// Логирование переменных окружения для отладки
console.log('🔧 Environment variables:');
console.log('🔧 NODE_ENV =', process.env.NODE_ENV);
console.log('🔧 JWT_SECRET =', process.env.JWT_SECRET ? 'SET' : 'NOT SET');
console.log('🔧 SESSION_SECRET =', process.env.SESSION_SECRET ? 'SET' : 'NOT SET');
console.log('🔧 DB_HOST =', process.env.DB_HOST || '89.169.1.168');
console.log('🔧 DB_PORT =', process.env.DB_PORT || 3306);
console.log('🔧 DB_NAME =', process.env.DB_NAME || 'q2g');
console.log('🔧 DB_USER =', process.env.DB_USER || 'hesus');
console.log('🔧 DB_PASSWORD =', process.env.DB_PASSWORD ? 'SET' : 'NOT SET');

// Импорт моделей и конфигурации
const { sequelize, testConnection, syncModels } = require('./models');
const { errorHandler, requestLogger } = require('./middleware/auth');

// Импорт маршрутов
const authRoutes = require('./routes/auth');
const quizRoutes = require('./routes/quiz');
const userRoutes = require('./routes/user');
const categoriesRoutes = require('./routes/categories');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3333; // Изменен на 3333

// Настройка rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 минут
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // максимум 100 запросов
  message: {
    error: 'Слишком много запросов с этого IP, попробуйте позже.'
  }
});

// Настройка CORS для продакшена
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS ? 
    process.env.ALLOWED_ORIGINS.split(',') : 
    [
      'http://localhost:3000', 
      'http://localhost:3001', 
      'http://localhost:8080',
      'http://89.169.1.168',
      'http://89.169.1.168:3000',
      'https://89.169.1.168',
      'https://89.169.1.168:3000'
    ],
  credentials: true,
  optionsSuccessStatus: 200
};

// Middleware
app.use(helmet());
app.use(cors(corsOptions));
app.use(limiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Настройка сессий
app.use(session({
  store: new MySQLStore({
    host: process.env.DB_HOST || '89.169.1.168',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'hesus',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'q2g',
    createDatabaseTable: true
  }),
  secret: process.env.SESSION_SECRET || 'your-session-secret-key-here',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 часа
  }
}));

// Логирование запросов
app.use(requestLogger);

// Проверка здоровья сервера
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    port: PORT,
    jwt_secret: process.env.JWT_SECRET ? 'SET' : 'NOT SET',
    database: {
      host: process.env.DB_HOST || '89.169.1.168',
      port: process.env.DB_PORT || 3306,
      name: process.env.DB_NAME || 'q2g'
    }
  });
});

// API маршруты
app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/user', userRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/admin', adminRoutes);

// Обработка ошибок
app.use(errorHandler);

// Обработка 404
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Маршрут не найден',
    path: req.originalUrl
  });
});

// Инициализация базы данных и запуск сервера
const startServer = async () => {
  try {
    // Тестируем подключение к MySQL
    const isConnected = await testConnection();
    if (!isConnected) {
      throw new Error('Не удалось подключиться к базе данных');
    }

    // Синхронизируем модели (создаем таблицы)
    // await syncModels(false); // false = не пересоздавать таблицы
    console.log('⚠️ Синхронизация моделей отключена - используйте SQL-скрипт для создания таблиц');

    // Запускаем сервер
    app.listen(PORT, '0.0.0.0', () => { // Слушаем на всех интерфейсах
      console.log(`🚀 Сервер запущен на порту ${PORT}`);
      console.log(`🌐 Доступен по адресу: http://89.169.1.168:${PORT}`);
      console.log(`📊 Проверка здоровья: http://89.169.1.168:${PORT}/health`);
      console.log(`🔗 API доступен по адресу: http://89.169.1.168:${PORT}/api`);
      console.log(`💾 База данных: MySQL ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
    });

  } catch (error) {
    console.error('❌ Ошибка запуска сервера:', error.message);
    process.exit(1);
  }
};

// Обработка необработанных ошибок
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Необработанное отклонение промиса:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Необработанное исключение:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('🔄 Получен сигнал SIGTERM, закрываем сервер...');
  await sequelize.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('🔄 Получен сигнал SIGINT, закрываем сервер...');
  await sequelize.close();
  process.exit(0);
});

// Запуск сервера
startServer();
