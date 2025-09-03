const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware для проверки JWT токена
const authenticateToken = async (req, res, next) => {
  try {
    console.log('🔍 Auth: authenticateToken called');
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    
    console.log('🔍 Auth: authHeader =', authHeader);
    console.log('🔍 Auth: token =', token ? 'EXISTS' : 'MISSING');

    if (!token) {
      console.log('❌ Auth: No token provided');
      return res.status(401).json({
        success: false,
        message: 'Токен доступа не предоставлен'
      });
    }

    // Проверяем токен
    const secret = process.env.JWT_SECRET || 'quiz2go-super-secret-jwt-key-2024-production';
    const decoded = jwt.verify(token, secret);
    console.log('🔍 Auth: Token decoded successfully, userId =', decoded.userId);
    
    // Получаем пользователя из базы данных
    const user = await User.findByPk(decoded.userId);
    console.log('🔍 Auth: User from database =', user ? 'FOUND' : 'NOT FOUND');
    
    if (!user) {
      console.log('❌ Auth: User not found in database');
      return res.status(401).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    console.log('🔍 Auth: User role =', user.role);
    console.log('🔍 Auth: User isAdmin method =', typeof user.isAdmin);

    // Добавляем пользователя в объект запроса
    req.user = user;
    console.log('✅ Auth: User added to request, proceeding');
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      console.log('❌ Auth: Invalid token');
      return res.status(401).json({
        success: false,
        message: 'Недействительный токен'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      console.log('❌ Auth: Token expired');
      return res.status(401).json({
        success: false,
        message: 'Токен истек'
      });
    }

    console.error('❌ Auth: Authentication error:', error);
    return res.status(500).json({
      success: false,
      message: 'Ошибка аутентификации'
    });
  }
};

// Middleware для проверки роли (для будущего расширения)
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Требуется аутентификация'
      });
    }

    // Проверяем, есть ли у пользователя одна из требуемых ролей
    if (roles && !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Недостаточно прав'
      });
    }

    next();
  };
};

// Middleware для проверки владельца ресурса
const requireOwnership = (resourceModel) => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params.id || req.params.userId;
      const resource = await resourceModel.findByPk(resourceId);
      
      if (!resource) {
        return res.status(404).json({
          success: false,
          message: 'Ресурс не найден'
        });
      }

      // Проверяем, принадлежит ли ресурс пользователю
      if (resource.userId && resource.userId !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Доступ запрещен'
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      console.error('Ошибка проверки владельца:', error);
      return res.status(500).json({
        success: false,
        message: 'Ошибка проверки прав доступа'
      });
    }
  };
};

// Middleware для логирования запросов
const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);
  });
  
  next();
};

// Middleware для обработки ошибок
const errorHandler = (err, req, res, next) => {
  console.error('Ошибка:', err);

  // Ошибки валидации Sequelize
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map(error => error.message);
    return res.status(400).json({
      success: false,
      message: 'Ошибка валидации',
      errors: errors
    });
  }

  // Ошибки дублирования ключей Sequelize
  if (err.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors[0]?.path || 'поле';
    return res.status(400).json({
      success: false,
      message: `${field} уже существует`
    });
  }

  // Ошибки кастования Sequelize
  if (err.name === 'SequelizeDatabaseError') {
    return res.status(400).json({
      success: false,
      message: 'Ошибка базы данных'
    });
  }

  // Общие ошибки сервера
  res.status(500).json({
    success: false,
    message: 'Внутренняя ошибка сервера'
  });
};

module.exports = {
  authenticateToken,
  requireRole,
  requireOwnership,
  requestLogger,
  errorHandler
};
