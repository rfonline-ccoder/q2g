const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const User = require('../models/User');
const UserCoupon = require('../models/UserCoupon');
const QuizSession = require('../models/QuizSession');

const router = express.Router();

// GET /api/user/progress - Получение прогресса пользователя
router.get('/progress', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    
    // Получаем детальную информацию о завершенных категориях
    const completedCategories = user.completedCategories.map(cat => ({
      categoryId: cat.categoryId,
      score: cat.score,
      completedAt: cat.completedAt,
      couponAwarded: cat.score >= 50
    }));

    // Вычисляем общую статистику
    const totalCategories = 6; // Общее количество категорий
    const completedCount = completedCategories.length;
    const averageScore = completedCount > 0 
      ? Math.round(completedCategories.reduce((sum, cat) => sum + cat.score, 0) / completedCount)
      : 0;
    const completionPercentage = Math.round((completedCount / totalCategories) * 100);

    res.json({
      success: true,
      completedCategories,
      statistics: {
        totalCategories,
        completedCount,
        averageScore,
        completionPercentage,
        totalProgress: user.totalProgress
      }
    });
  } catch (error) {
    console.error('Ошибка получения прогресса:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении прогресса'
    });
  }
});

// GET /api/user/coupons - Получение купонов пользователя
router.get('/coupons', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;
    const { status = 'all' } = req.query;

    let coupons;
    switch (status) {
      case 'active':
        coupons = await UserCoupon.getActiveCoupons(userId);
        break;
      case 'used':
        coupons = await UserCoupon.getUsedCoupons(userId);
        break;
      case 'expired':
        coupons = await UserCoupon.find({
          userId,
          isUsed: false,
          validUntil: { $lt: new Date() }
        }).sort({ earnedAt: -1 });
        break;
      default:
        coupons = await UserCoupon.getAllUserCoupons(userId);
    }

    // Форматируем купоны для ответа
    const formattedCoupons = coupons.map(coupon => ({
      id: coupon._id,
      establishmentName: coupon.establishmentName,
      discount: coupon.discount,
      location: coupon.location,
      type: coupon.type,
      validUntil: coupon.validUntil,
      description: coupon.description,
      code: coupon.code,
      earnedAt: coupon.earnedAt,
      isUsed: coupon.isUsed,
      usedAt: coupon.usedAt,
      status: coupon.status,
      daysUntilExpiry: coupon.daysUntilExpiry
    }));

    res.json({
      success: true,
      coupons: formattedCoupons,
      total: formattedCoupons.length
    });
  } catch (error) {
    console.error('Ошибка получения купонов:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении купонов'
    });
  }
});

// GET /api/user/coupons/:id - Получение конкретного купона
router.get('/coupons/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const coupon = await UserCoupon.findOne({
      _id: id,
      userId
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Купон не найден'
      });
    }

    res.json({
      success: true,
      coupon: {
        id: coupon._id,
        establishmentName: coupon.establishmentName,
        discount: coupon.discount,
        location: coupon.location,
        type: coupon.type,
        validUntil: coupon.validUntil,
        description: coupon.description,
        code: coupon.code,
        earnedAt: coupon.earnedAt,
        isUsed: coupon.isUsed,
        usedAt: coupon.usedAt,
        status: coupon.status,
        daysUntilExpiry: coupon.daysUntilExpiry
      }
    });
  } catch (error) {
    console.error('Ошибка получения купона:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении купона'
    });
  }
});

// POST /api/user/coupons/:id/use - Использование купона
router.post('/coupons/:id/use', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const coupon = await UserCoupon.findOne({
      _id: id,
      userId
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Купон не найден'
      });
    }

    if (coupon.isUsed) {
      return res.status(400).json({
        success: false,
        message: 'Купон уже использован'
      });
    }

    if (coupon.validUntil < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Срок действия купона истек'
      });
    }

    // Используем купон
    await coupon.use();

    res.json({
      success: true,
      message: 'Купон успешно использован',
      coupon: {
        id: coupon._id,
        establishmentName: coupon.establishmentName,
        discount: coupon.discount,
        location: coupon.location,
        type: coupon.type,
        code: coupon.code,
        usedAt: coupon.usedAt
      }
    });
  } catch (error) {
    console.error('Ошибка использования купона:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при использовании купона'
    });
  }
});

// GET /api/user/statistics - Получение общей статистики пользователя
router.get('/statistics', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    
    // Получаем статистику по сессиям
    const totalSessions = await QuizSession.countDocuments({ userId: user._id });
    const completedSessions = await QuizSession.countDocuments({ 
      userId: user._id, 
      isCompleted: true 
    });

    // Вычисляем общую статистику
    const totalCategories = 6;
    const completedCategories = user.completedCategories.length;
    const averageScore = completedCategories > 0 
      ? Math.round(user.completedCategories.reduce((sum, cat) => sum + cat.score, 0) / completedCategories)
      : 0;

    // Получаем количество активных купонов
    const activeCoupons = await UserCoupon.countDocuments({
      userId: user._id,
      isUsed: false,
      validUntil: { $gt: new Date() }
    });

    // Получаем общее количество заработанных купонов
    const totalCoupons = await UserCoupon.countDocuments({ userId: user._id });

    const statistics = {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        joinedAt: user.createdAt,
        lastLoginAt: user.lastLoginAt
      },
      progress: {
        totalCategories,
        completedCategories,
        completionPercentage: Math.round((completedCategories / totalCategories) * 100),
        averageScore
      },
      quiz: {
        totalSessions,
        completedSessions,
        completionRate: totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0
      },
      coupons: {
        totalEarned: totalCoupons,
        active: activeCoupons,
        used: totalCoupons - activeCoupons
      },
      achievements: {
        // В будущем можно добавить систему достижений
        totalAchievements: 0,
        unlockedAchievements: []
      }
    };

    res.json({
      success: true,
      statistics
    });
  } catch (error) {
    console.error('Ошибка получения статистики:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении статистики'
    });
  }
});

// GET /api/user/history - Получение истории викторин
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 20, offset = 0 } = req.query;

    const sessions = await QuizSession.find({
      userId,
      isCompleted: true
    })
    .sort({ completedAt: -1 })
    .limit(parseInt(limit))
    .skip(parseInt(offset))
    .populate('questions', 'categoryId');

    const history = sessions.map(session => ({
      sessionId: session.sessionId,
      categoryId: session.categoryId,
      startedAt: session.startedAt,
      completedAt: session.completedAt,
      score: session.score,
      language: session.language,
      duration: session.duration
    }));

    const total = await QuizSession.countDocuments({
      userId,
      isCompleted: true
    });

    res.json({
      success: true,
      history,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + parseInt(limit) < total
      }
    });
  } catch (error) {
    console.error('Ошибка получения истории:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении истории'
    });
  }
});

// GET /api/user/achievements - Получение достижений пользователя (для будущего расширения)
router.get('/achievements', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    
    // В будущем здесь будет система достижений
    // Пока что возвращаем базовые достижения на основе прогресса
    
    const achievements = [];
    
    // Достижение за первую завершенную категорию
    if (user.completedCategories.length > 0) {
      achievements.push({
        id: 'first_category',
        name: 'Первые шаги',
        description: 'Завершите первую категорию',
        icon: '🎯',
        unlockedAt: user.completedCategories[0].completedAt,
        isUnlocked: true
      });
    }

    // Достижение за высокий балл
    const highScore = user.completedCategories.reduce((max, cat) => 
      cat.score > max ? cat.score : max, 0
    );
    
    if (highScore >= 90) {
      achievements.push({
        id: 'high_score',
        name: 'Отличник',
        description: 'Получите 90% или выше в любой категории',
        icon: '🏆',
        unlockedAt: user.completedCategories.find(cat => cat.score >= 90)?.completedAt,
        isUnlocked: true
      });
    }

    // Достижение за все категории
    if (user.completedCategories.length >= 6) {
      achievements.push({
        id: 'all_categories',
        name: 'Мастер Словении',
        description: 'Завершите все категории',
        icon: '👑',
        unlockedAt: user.completedCategories[user.completedCategories.length - 1].completedAt,
        isUnlocked: true
      });
    }

    res.json({
      success: true,
      achievements,
      total: achievements.length,
      unlocked: achievements.filter(a => a.isUnlocked).length
    });
  } catch (error) {
    console.error('Ошибка получения достижений:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении достижений'
    });
  }
});

module.exports = router;
