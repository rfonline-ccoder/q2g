const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { User, Question, Coupon, QuizSession, UserCoupon, sequelize } = require('../models');
const { Op } = require('sequelize');

const router = express.Router();

// Middleware для проверки роли администратора
const requireAdmin = requireRole('admin');

// Валидация для создания/обновления вопросов
const questionValidation = [
  body('question').trim().isLength({ min: 10 }).withMessage('Вопрос должен содержать минимум 10 символов'),
  body('options').isArray({ min: 2, max: 6 }).withMessage('Должно быть от 2 до 6 вариантов ответа'),
  body('correctAnswer').isInt({ min: 0 }).withMessage('Правильный ответ должен быть числом от 0'),
  body('categoryId').trim().notEmpty().withMessage('ID категории обязателен'),
  body('language').isIn(['en', 'ru', 'sl', 'de', 'it', 'fr', 'uk']).withMessage('Неподдерживаемый язык'),
  body('difficulty').isIn(['easy', 'medium', 'hard']).withMessage('Неподдерживаемая сложность')
];

// Валидация для создания/обновления купонов
const couponValidation = [
  body('title').trim().isLength({ min: 3, max: 100 }).withMessage('Название должно содержать от 3 до 100 символов'),
  body('discountType').isIn(['percentage', 'fixed', 'free']).withMessage('Неподдерживаемый тип скидки'),
  body('discountValue').isFloat({ min: 0 }).withMessage('Значение скидки должно быть положительным числом'),
  body('establishment').trim().notEmpty().withMessage('Название заведения обязательно'),
  body('validFrom').optional().isISO8601().withMessage('Неверный формат даты начала'),
  body('validUntil').optional().isISO8601().withMessage('Неверный формат даты окончания')
];

// Middleware для проверки админ прав
const requireAdminMiddleware = async (req, res, next) => {
  try {
    console.log('🔍 Admin: requireAdminMiddleware called');
    console.log('🔍 Admin: req.user =', req.user);
    console.log('🔍 Admin: req.user.role =', req.user?.role);
    console.log('🔍 Admin: req.user.isAdmin =', typeof req.user?.isAdmin);
    
    if (!req.user) {
      console.log('❌ Admin: No user in request');
      return res.status(401).json({
        success: false,
        message: 'Пользователь не аутентифицирован'
      });
    }
    
    if (typeof req.user.isAdmin !== 'function') {
      console.log('❌ Admin: isAdmin is not a function, checking role directly');
      if (req.user.role !== 'admin') {
        console.log('❌ Admin: User role is not admin:', req.user.role);
        return res.status(403).json({
          success: false,
          message: 'Доступ запрещен. Требуются права администратора.'
        });
      }
    } else {
      if (!req.user.isAdmin()) {
        console.log('❌ Admin: isAdmin() returned false');
        return res.status(403).json({
          success: false,
          message: 'Доступ запрещен. Требуются права администратора.'
        });
      }
    }
    
    console.log('✅ Admin: User is admin, proceeding');
    next();
  } catch (error) {
    console.error('❌ Admin: Error in requireAdminMiddleware:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка проверки прав доступа'
    });
  }
};

// GET /api/admin/users - Получение списка всех пользователей
router.get('/users', authenticateToken, requireAdminMiddleware, async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: [
        'id', 'email', 'username', 'firstName', 'lastName', 
        'role', 'isActive', 'createdAt', 'lastLoginAt'
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      users: users.map(user => ({
        ...user.toJSON(),
        completedCategories: user.completedCategories || []
      }))
    });
  } catch (error) {
    console.error('Ошибка получения пользователей:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении списка пользователей'
    });
  }
});

// GET /api/admin/stats - Получение статистики
router.get('/stats', authenticateToken, requireAdminMiddleware, async (req, res) => {
  try {
    const totalUsers = await User.count();
    const activeUsers = await User.count({ where: { isActive: true } });
    const adminUsers = await User.count({ where: { role: 'admin' } });
    const moderatorUsers = await User.count({ where: { role: 'moderator' } });
    
    // Статистика по ролям
    const usersByRole = await User.findAll({
      attributes: [
        'role',
        [User.sequelize.fn('COUNT', User.sequelize.col('id')), 'count']
      ],
      group: ['role']
    });

    // Последние зарегистрированные пользователи
    const recentUsers = await User.findAll({
      attributes: ['id', 'email', 'username', 'role', 'createdAt'],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    res.json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        adminUsers,
        moderatorUsers,
        usersByRole: usersByRole.map(item => ({
          role: item.role,
          count: parseInt(item.dataValues.count)
        })),
        recentUsers
      }
    });
  } catch (error) {
    console.error('Ошибка получения статистики:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении статистики'
    });
  }
});

// PUT /api/admin/users/:id/role - Изменение роли пользователя
router.put('/users/:id/role', authenticateToken, requireAdminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['user', 'moderator', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Недопустимая роль. Доступные роли: user, moderator, admin'
      });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    // Нельзя изменить роль последнего админа
    if (user.role === 'admin' && role !== 'admin') {
      const adminCount = await User.count({ where: { role: 'admin' } });
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'Нельзя изменить роль последнего администратора'
        });
      }
    }

    await user.update({ role });

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        isActive: user.isActive
      },
      message: `Роль пользователя изменена на ${role}`
    });
  } catch (error) {
    console.error('Ошибка изменения роли:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при изменении роли пользователя'
    });
  }
});

// PUT /api/admin/users/:id/status - Изменение статуса пользователя
router.put('/users/:id/status', authenticateToken, requireAdminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    // Нельзя деактивировать последнего админа
    if (user.role === 'admin' && !isActive) {
      const adminCount = await User.count({ where: { role: 'admin' } });
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'Нельзя деактивировать последнего администратора'
        });
      }
    }

    await user.update({ isActive });

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        isActive: user.isActive
      },
      message: `Статус пользователя изменен на ${isActive ? 'активный' : 'неактивный'}`
    });
  } catch (error) {
    console.error('Ошибка изменения статуса:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при изменении статуса пользователя'
    });
  }
});

// DELETE /api/admin/users/:id - Удаление пользователя
router.delete('/users/:id', authenticateToken, requireAdminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    // Нельзя удалить последнего админа
    if (user.role === 'admin') {
      const adminCount = await User.count({ where: { role: 'admin' } });
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'Нельзя удалить последнего администратора'
        });
      }
    }

    await user.destroy();

    res.json({
      success: true,
      message: 'Пользователь успешно удален'
    });
  } catch (error) {
    console.error('Ошибка удаления пользователя:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при удалении пользователя'
    });
  }
});

// GET /api/admin/dashboard - Получение данных для админ панели
router.get('/dashboard', authenticateToken, requireAdminMiddleware, async (req, res) => {
  try {
    const totalUsers = await User.count();
    const activeUsers = await User.count({ where: { isActive: true } });
    const todayUsers = await User.count({
      where: {
        createdAt: {
          [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
        }
      }
    });

    // График регистраций по дням (последние 7 дней)
    const registrationsByDay = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const startOfDay = new Date(date.setHours(0, 0, 0, 0));
      const endOfDay = new Date(date.setHours(23, 59, 59, 999));

      const count = await User.count({
        where: {
          createdAt: {
            [Op.between]: [startOfDay, endOfDay]
          }
        }
      });

      registrationsByDay.push({
        date: startOfDay.toISOString().split('T')[0],
        count
      });
    }

    res.json({
      success: true,
      dashboard: {
        totalUsers,
        activeUsers,
        todayUsers,
        registrationsByDay
      }
    });
  } catch (error) {
    console.error('Ошибка получения данных dashboard:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении данных dashboard'
    });
  }
});

// ===== УПРАВЛЕНИЕ ВОПРОСАМИ =====

// Получение списка вопросов с пагинацией
router.get('/questions', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const categoryId = req.query.categoryId;
    const language = req.query.language;
    const difficulty = req.query.difficulty;

    const whereClause = {};
    if (categoryId) whereClause.categoryId = categoryId;
    if (language) whereClause.language = language;
    if (difficulty) whereClause.difficulty = difficulty;

    const { count, rows: questions } = await Question.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        questions,
        pagination: {
          page,
          limit,
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при получении вопросов',
      details: error.message
    });
  }
});

// Создание нового вопроса
router.post('/questions', authenticateToken, requireAdmin, questionValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Ошибка валидации',
        details: errors.array()
      });
    }

    const question = await Question.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Вопрос создан успешно',
      data: question
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при создании вопроса',
      details: error.message
    });
  }
});

// Обновление вопроса
router.put('/questions/:id', authenticateToken, requireAdmin, questionValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Ошибка валидации',
        details: errors.array()
      });
    }

    const question = await Question.findByPk(req.params.id);
    if (!question) {
      return res.status(404).json({
        success: false,
        error: 'Вопрос не найден'
      });
    }

    await question.update(req.body);

    res.json({
      success: true,
      message: 'Вопрос обновлен успешно',
      data: question
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при обновлении вопроса',
      details: error.message
    });
  }
});

// Удаление вопроса
router.delete('/questions/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const question = await Question.findByPk(req.params.id);
    if (!question) {
      return res.status(404).json({
        success: false,
        error: 'Вопрос не найден'
      });
    }

    await question.destroy();

    res.json({
      success: true,
      message: 'Вопрос удален успешно'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при удалении вопроса',
      details: error.message
    });
  }
});

// ===== УПРАВЛЕНИЕ КУПОНАМИ =====

// Получение списка купонов
router.get('/coupons', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const { count, rows: coupons } = await Coupon.findAndCountAll({
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        coupons,
        pagination: {
          page,
          limit,
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при получении купонов',
      details: error.message
    });
  }
});

// Создание нового купона
router.post('/coupons', authenticateToken, requireAdmin, couponValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Ошибка валидации',
        details: errors.array()
      });
    }

    const coupon = await Coupon.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Купон создан успешно',
      data: coupon
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при создании купона',
      details: error.message
    });
  }
});

// Обновление купона
router.put('/coupons/:id', authenticateToken, requireAdmin, couponValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Ошибка валидации',
        details: errors.array()
      });
    }

    const coupon = await Coupon.findByPk(req.params.id);
    if (!coupon) {
      return res.status(404).json({
        success: false,
        error: 'Купон не найден'
      });
    }

    await coupon.update(req.body);

    res.json({
      success: true,
      message: 'Купон обновлен успешно',
      data: coupon
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при обновлении купона',
      details: error.message
    });
  }
});

// Удаление купона
router.delete('/coupons/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const coupon = await Coupon.findByPk(req.params.id);
    if (!coupon) {
      return res.status(404).json({
        success: false,
        error: 'Купон не найден'
      });
    }

    await coupon.destroy();

    res.json({
      success: true,
      message: 'Купон удален успешно'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при удалении купона',
      details: error.message
    });
  }
});

// ===== СТАТИСТИКА И АНАЛИТИКА =====

// Статистика по категориям
router.get('/stats/categories', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const stats = await QuizSession.findAll({
      attributes: [
        'categoryId',
        [sequelize.fn('COUNT', sequelize.col('id')), 'totalSessions'],
        [sequelize.fn('AVG', sequelize.col('score')), 'averageScore'],
        [sequelize.fn('COUNT', sequelize.literal('CASE WHEN isCompleted = 1 THEN 1 END')), 'completedSessions'],
        [sequelize.fn('COUNT', sequelize.literal('CASE WHEN status = "abandoned" THEN 1 END')), 'abandonedSessions']
      ],
      group: ['categoryId'],
      raw: true
    });

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при получении статистики по категориям',
      details: error.message
    });
  }
});

// Статистика по пользователям
router.get('/stats/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const stats = await User.findAll({
      attributes: [
        [sequelize.fn('COUNT', sequelize.col('id')), 'totalUsers'],
        [sequelize.fn('COUNT', sequelize.literal('CASE WHEN role = "admin" THEN 1 END')), 'adminUsers'],
        [sequelize.fn('COUNT', sequelize.literal('CASE WHEN role = "moderator" THEN 1 END')), 'moderatorUsers'],
        [sequelize.fn('COUNT', sequelize.literal('CASE WHEN isActive = 1 THEN 1 END')), 'activeUsers'],
        [sequelize.fn('COUNT', sequelize.literal('CASE WHEN lastLoginAt >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END')), 'recentUsers']
      ],
      raw: true
    });

    res.json({
      success: true,
      data: stats[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при получении статистики по пользователям',
      details: error.message
    });
  }
});

// Экспорт данных
router.get('/export/:type', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { type } = req.params;
    let data;

    switch (type) {
      case 'users':
        data = await User.findAll({
          attributes: { exclude: ['password'] },
          include: [{
            model: QuizSession,
            as: 'quizSessions',
            attributes: ['categoryId', 'score', 'createdAt']
          }]
        });
        break;
      case 'questions':
        data = await Question.findAll();
        break;
      case 'coupons':
        data = await Coupon.findAll();
        break;
      case 'sessions':
        data = await QuizSession.findAll({
          include: [{
            model: User,
            as: 'user',
            attributes: ['username', 'email']
          }]
        });
        break;
      default:
        return res.status(400).json({
          success: false,
          error: 'Неподдерживаемый тип экспорта'
        });
    }

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${type}_${new Date().toISOString().split('T')[0]}.json"`);
    
    res.json({
      success: true,
      data,
      exportedAt: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при экспорте данных',
      details: error.message
    });
  }
});

module.exports = router;
