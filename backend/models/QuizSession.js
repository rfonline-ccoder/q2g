const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');
const { v4: uuidv4 } = require('uuid');

const QuizSession = sequelize.define('QuizSession', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  sessionId: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    unique: true,
    allowNull: false
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  categoryId: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  language: {
    type: DataTypes.ENUM('en', 'ru', 'sl', 'de', 'it', 'fr', 'uk'),
    defaultValue: 'en'
  },
  questions: {
    type: DataTypes.JSON,
    allowNull: false
  },
  answers: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  currentQuestionIndex: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  score: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  totalQuestions: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  isCompleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  startedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  timeSpent: {
    type: DataTypes.INTEGER, // в секундах
    defaultValue: 0
  },
  hintsUsed: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('active', 'paused', 'completed', 'abandoned'),
    defaultValue: 'active'
  }
}, {
  tableName: 'quiz_sessions',
  timestamps: true,
  indexes: [
    {
      fields: ['userId', 'categoryId']
    },
    {
      fields: ['sessionId']
    },
    {
      fields: ['status']
    },
    {
      fields: ['createdAt']
    }
  ]
});

// Методы экземпляра
QuizSession.prototype.addAnswer = function(questionIndex, selectedOption, isCorrect, timeSpent = 0) {
  if (!this.answers) {
    this.answers = [];
  }
  
  this.answers.push({
    questionIndex,
    selectedOption,
    isCorrect,
    timeSpent,
    answeredAt: new Date()
  });
  
  if (isCorrect) {
    this.score += 10; // Базовые очки за правильный ответ
  }
  
  this.currentQuestionIndex = questionIndex + 1;
  this.timeSpent += timeSpent;
  
  return this.save();
};

QuizSession.prototype.completeSession = function() {
  this.isCompleted = true;
  this.completedAt = new Date();
  this.status = 'completed';
  
  // Вычисляем процент правильных ответов
  const correctAnswers = this.answers.filter(answer => answer.isCorrect).length;
  this.score = Math.round((correctAnswers / this.totalQuestions) * 100);
  
  return this.save();
};

QuizSession.prototype.isSessionComplete = function() {
  return this.currentQuestionIndex >= this.totalQuestions || this.isCompleted;
};

QuizSession.prototype.getProgress = function() {
  return {
    current: this.currentQuestionIndex,
    total: this.totalQuestions,
    percentage: Math.round((this.currentQuestionIndex / this.totalQuestions) * 100)
  };
};

QuizSession.prototype.pauseSession = function() {
  this.status = 'paused';
  return this.save();
};

QuizSession.prototype.resumeSession = function() {
  this.status = 'active';
  return this.save();
};

// Статические методы
QuizSession.findActiveSession = async function(userId, categoryId) {
  return await this.findOne({
    where: {
      userId,
      categoryId,
      status: 'active'
    }
  });
};

QuizSession.cleanupOldSessions = async function() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  return await this.destroy({
    where: {
      createdAt: {
        [sequelize.Op.lt]: thirtyDaysAgo
      },
      status: ['completed', 'abandoned']
    }
  });
};

module.exports = QuizSession;
