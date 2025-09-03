const express = require('express');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Данные категорий (в будущем можно вынести в базу данных)
const categories = [
  {
    id: 'history',
    nameKey: 'categories.history.name',
    descriptionKey: 'categories.history.description',
    icon: 'BookOpen',
    color: 'from-amber-500 to-orange-600',
    totalQuestions: 250,
    image: '/images/categories/history.jpg'
  },
  {
    id: 'geography',
    nameKey: 'categories.geography.name',
    descriptionKey: 'categories.geography.description',
    icon: 'Globe',
    color: 'from-blue-500 to-cyan-600',
    totalQuestions: 200,
    image: '/images/categories/geography.jpg'
  },
  {
    id: 'culture',
    nameKey: 'categories.culture.name',
    descriptionKey: 'categories.culture.description',
    icon: 'Palette',
    color: 'from-purple-500 to-pink-600',
    totalQuestions: 180,
    image: '/images/categories/culture.jpg'
  },
  {
    id: 'food',
    nameKey: 'categories.food.name',
    descriptionKey: 'categories.food.description',
    icon: 'Utensils',
    color: 'from-red-500 to-orange-600',
    totalQuestions: 150,
    image: '/images/categories/food.jpg'
  },
  {
    id: 'cities',
    nameKey: 'categories.cities.name',
    descriptionKey: 'categories.cities.description',
    icon: 'MapPin',
    color: 'from-green-500 to-emerald-600',
    totalQuestions: 120,
    image: '/images/categories/cities.jpg'
  },
  {
    id: 'sports',
    nameKey: 'categories.sports.name',
    descriptionKey: 'categories.sports.description',
    icon: 'Trophy',
    color: 'from-yellow-500 to-amber-600',
    totalQuestions: 100,
    image: '/images/categories/sports.jpg'
  }
];

// GET /api/categories - Получение всех категорий
router.get('/', authenticateToken, async (req, res) => {
  try {
    // Пока возвращаем базовые категории без прогресса
    // TODO: Добавить логику для отслеживания прогресса пользователя
    res.json({
      success: true,
      categories: categories.map(category => ({
        ...category,
        isCompleted: false,
        bestScore: 0,
        completedAt: null
      }))
    });
  } catch (error) {
    console.error('Ошибка получения категорий:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении категорий'
    });
  }
});

// GET /api/categories/:id - Получение конкретной категории
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const category = categories.find(cat => cat.id === id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Категория не найдена'
      });
    }

    // TODO: Добавить логику для отслеживания прогресса пользователя
    const categoryWithProgress = {
      ...category,
      isCompleted: false,
      bestScore: 0,
      completedAt: null,
      canRetake: true
    };

    res.json({
      success: true,
      category: categoryWithProgress
    });
  } catch (error) {
    console.error('Ошибка получения категории:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении категории'
    });
  }
});

// GET /api/categories/:id/stats - Получение статистики категории
router.get('/:id/stats', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const category = categories.find(cat => cat.id === id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Категория не найдена'
      });
    }

    // TODO: Добавить логику для отслеживания прогресса пользователя
    const stats = {
      categoryId: id,
      totalQuestions: category.totalQuestions,
      isCompleted: false,
      bestScore: 0,
      completedAt: null,
      canRetake: true,
      attempts: 0, // В будущем можно отслеживать количество попыток
      averageTime: null, // В будущем можно добавить отслеживание времени
      difficulty: 'medium' // В будущем можно добавить адаптивную сложность
    };

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Ошибка получения статистики категории:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении статистики категории'
    });
  }
});

// GET /api/categories/:id/leaderboard - Получение таблицы лидеров для категории
router.get('/:id/leaderboard', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 10 } = req.query;
    
    const category = categories.find(cat => cat.id === id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Категория не найдена'
      });
    }

    // В будущем здесь будет запрос к базе данных для получения лидеров
    // Пока что возвращаем заглушку
    const leaderboard = [
      {
        rank: 1,
        userId: 'user1',
        userName: 'Пользователь 1',
        score: 95,
        completedAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
      },
      {
        rank: 2,
        userId: 'user2',
        userName: 'Пользователь 2',
        score: 90,
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      }
    ];

    res.json({
      success: true,
      categoryId: id,
      leaderboard: leaderboard.slice(0, parseInt(limit))
    });
  } catch (error) {
    console.error('Ошибка получения таблицы лидеров:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении таблицы лидеров'
    });
  }
});

// GET /api/categories/:id/questions/count - Получение количества вопросов в категории
router.get('/:id/questions/count', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const category = categories.find(cat => cat.id === id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Категория не найдена'
      });
    }

    // В будущем здесь будет запрос к базе данных для подсчета вопросов
    // Пока что возвращаем статическое значение
    const questionCount = category.totalQuestions;

    res.json({
      success: true,
      categoryId: id,
      questionCount,
      availableForQuiz: 20 // Максимальное количество вопросов для одной викторины
    });
  } catch (error) {
    console.error('Ошибка получения количества вопросов:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении количества вопросов'
    });
  }
});

module.exports = router;
