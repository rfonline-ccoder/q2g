const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const Question = require('../models/Question');
const QuizSession = require('../models/QuizSession');
const User = require('../models/User');
const Coupon = require('../models/Coupon');
const UserCoupon = require('../models/UserCoupon');

const router = express.Router();

// Валидация отправки ответов
const validateQuizSubmission = [
  body('sessionId')
    .notEmpty()
    .withMessage('ID сессии обязателен'),
  body('answers')
    .isArray({ min: 1 })
    .withMessage('Ответы должны быть массивом'),
  body('answers.*.questionId')
    .notEmpty()
    .withMessage('ID вопроса обязателен'),
  body('answers.*.selectedAnswer')
    .isInt({ min: 0, max: 3 })
    .withMessage('Выбранный ответ должен быть от 0 до 3')
];

// GET /api/quiz/:categoryId/questions - Получение вопросов для викторины
router.get('/:categoryId/questions', authenticateToken, async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { language = 'en' } = req.query;
    const userId = req.user._id;

    // Проверяем, есть ли активная сессия для этой категории
    let activeSession = await QuizSession.findActiveSession(userId, categoryId);
    
    if (!activeSession) {
      // Создаем новую сессию
      const questions = await Question.getRandomQuestions(categoryId, language, 20);
      
      if (questions.length < 20) {
        return res.status(400).json({
          success: false,
          message: 'Недостаточно вопросов для этой категории'
        });
      }

      // Создаем новую сессию викторины
      activeSession = new QuizSession({
        userId,
        categoryId,
        questions: questions.map(q => q._id),
        language
      });

      await activeSession.save();
    }

    // Получаем вопросы для текущей сессии
    const sessionQuestions = await QuizSession.findById(activeSession._id)
      .populate('questions')
      .exec();

    // Перемешиваем опции для каждого вопроса (безопасность)
    const questionsWithShuffledOptions = sessionQuestions.questions.map(question => {
      const shuffled = question.getShuffledOptions();
      return {
        id: question._id,
        question: question.question,
        options: shuffled.options,
        correctAnswer: shuffled.correctAnswer, // Этот индекс будет скрыт на клиенте
        image: question.image
      };
    });

    res.json({
      success: true,
      questions: questionsWithShuffledOptions,
      sessionId: activeSession.sessionId,
      progress: activeSession.getProgress()
    });
  } catch (error) {
    console.error('Ошибка получения вопросов:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении вопросов'
    });
  }
});

// POST /api/quiz/:categoryId/submit - Отправка ответов и получение результатов
router.post('/:categoryId/submit', authenticateToken, validateQuizSubmission, async (req, res) => {
  try {
    // Проверяем ошибки валидации
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Ошибка валидации',
        errors: errors.array()
      });
    }

    const { categoryId } = req.params;
    const { sessionId, answers } = req.body;
    const userId = req.user._id;

    // Находим сессию викторины
    const session = await QuizSession.findOne({
      sessionId,
      userId,
      categoryId,
      isCompleted: false
    }).populate('questions');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Сессия викторины не найдена'
      });
    }

    // Проверяем, что все вопросы отвечены
    if (answers.length !== session.questions.length) {
      return res.status(400).json({
        success: false,
        message: 'Не все вопросы отвечены'
      });
    }

    // Обрабатываем ответы
    for (const answer of answers) {
      const question = session.questions.find(q => q._id.toString() === answer.questionId);
      if (!question) {
        return res.status(400).json({
          success: false,
          message: 'Вопрос не найден'
        });
      }

      const isCorrect = answer.selectedAnswer === question.correctAnswer;
      await session.addAnswer(answer.questionId, answer.selectedAnswer, isCorrect);
    }

    // Завершаем сессию
    await session.completeSession();

    // Получаем результаты
    const score = session.score;
    const canRetake = score.percentage < 50;

    // Проверяем, нужно ли наградить купоном
    let coupon = null;
    if (score.percentage >= 50) {
      try {
        // Получаем случайный купон
        const randomCoupon = await Coupon.getRandomCoupon();
        
        if (randomCoupon) {
          // Создаем пользовательский купон
          const userCoupon = new UserCoupon({
            userId,
            couponId: randomCoupon._id,
            quizSessionId: sessionId,
            establishmentName: randomCoupon.establishmentName,
            discount: randomCoupon.discount,
            location: randomCoupon.location,
            type: randomCoupon.type,
            description: randomCoupon.description,
            validUntil: randomCoupon.validUntil,
            code: randomCoupon.code
          });

          await userCoupon.save();
          
          coupon = {
            id: userCoupon._id,
            establishmentName: randomCoupon.establishmentName,
            discount: randomCoupon.discount,
            location: randomCoupon.location,
            type: randomCoupon.type,
            validUntil: randomCoupon.validUntil,
            description: randomCoupon.description,
            code: randomCoupon.code
          };
        }
      } catch (couponError) {
        console.error('Ошибка при создании купона:', couponError);
        // Купон не критичен, продолжаем без него
      }
    }

    // Обновляем прогресс пользователя только если результат >= 50%
    if (score.percentage >= 50) {
      await req.user.addCompletedCategory(categoryId, score.percentage, sessionId);
    }

    res.json({
      success: true,
      score: {
        percentage: score.percentage,
        correct: score.correct,
        total: score.total
      },
      coupon,
      canRetake,
      sessionId: session.sessionId,
      completedAt: session.completedAt
    });
  } catch (error) {
    console.error('Ошибка отправки ответов:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при отправке ответов'
    });
  }
});

// GET /api/quiz/:categoryId/session/:sessionId - Получение информации о сессии
router.get('/:categoryId/session/:sessionId', authenticateToken, async (req, res) => {
  try {
    const { categoryId, sessionId } = req.params;
    const userId = req.user._id;

    const session = await QuizSession.findOne({
      sessionId,
      userId,
      categoryId
    }).populate('questions');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Сессия не найдена'
      });
    }

    res.json({
      success: true,
      session: {
        sessionId: session.sessionId,
        categoryId: session.categoryId,
        startedAt: session.startedAt,
        completedAt: session.completedAt,
        isCompleted: session.isCompleted,
        progress: session.getProgress(),
        score: session.score,
        language: session.language
      }
    });
  } catch (error) {
    console.error('Ошибка получения сессии:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении сессии'
    });
  }
});

// DELETE /api/quiz/:categoryId/session/:sessionId - Отмена сессии
router.delete('/:categoryId/session/:sessionId', authenticateToken, async (req, res) => {
  try {
    const { categoryId, sessionId } = req.params;
    const userId = req.user._id;

    const session = await QuizSession.findOne({
      sessionId,
      userId,
      categoryId,
      isCompleted: false
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Активная сессия не найдена'
      });
    }

    await QuizSession.findByIdAndDelete(session._id);

    res.json({
      success: true,
      message: 'Сессия отменена'
    });
  } catch (error) {
    console.error('Ошибка отмены сессии:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при отмене сессии'
    });
  }
});

// GET /api/quiz/:categoryId/hint - Получение подсказки (для будущего расширения)
router.get('/:categoryId/hint', authenticateToken, async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { questionId } = req.query;

    // В будущем здесь будет логика для предоставления подсказок
    // Пока что возвращаем заглушку
    
    res.json({
      success: true,
      hint: 'Подсказки пока не доступны',
      available: false
    });
  } catch (error) {
    console.error('Ошибка получения подсказки:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении подсказки'
    });
  }
});

// POST /api/quiz/:categoryId/pause - Приостановка викторины (для мобильных приложений)
router.post('/:categoryId/pause', authenticateToken, async (req, res) => {
  try {
    const { categoryId } = req.params;
    const userId = req.user._id;

    const activeSession = await QuizSession.findActiveSession(userId, categoryId);
    
    if (!activeSession) {
      return res.status(404).json({
        success: false,
        message: 'Активная сессия не найдена'
      });
    }

    // В будущем здесь можно добавить логику для приостановки
    // Пока что просто возвращаем информацию о сессии
    
    res.json({
      success: true,
      message: 'Викторина приостановлена',
      sessionId: activeSession.sessionId,
      progress: activeSession.getProgress()
    });
  } catch (error) {
    console.error('Ошибка приостановки викторины:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при приостановке викторины'
    });
  }
});

module.exports = router;
