const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Question = sequelize.define('Question', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  categoryId: {
    type: DataTypes.STRING(50),
    allowNull: false,
    index: true
  },
  question: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  options: {
    type: DataTypes.JSON,
    allowNull: false,
    validate: {
      isValidOptions(value) {
        if (!Array.isArray(value) || value.length < 2) {
          throw new Error('Вопрос должен иметь минимум 2 варианта ответа');
        }
      }
    }
  },
  correctAnswer: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0,
      max: 3
    }
  },
  explanation: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  difficulty: {
    type: DataTypes.ENUM('easy', 'medium', 'hard'),
    defaultValue: 'medium'
  },
  language: {
    type: DataTypes.ENUM('en', 'ru', 'sl', 'de', 'it', 'fr', 'uk'),
    defaultValue: 'en',
    index: true
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  points: {
    type: DataTypes.INTEGER,
    defaultValue: 10,
    validate: {
      min: 1,
      max: 100
    }
  },
  tags: {
    type: DataTypes.JSON,
    defaultValue: []
  }
}, {
  tableName: 'questions',
  timestamps: true,
  indexes: [
    {
      fields: ['categoryId', 'language']
    },
    {
      fields: ['difficulty', 'language']
    },
    {
      fields: ['isActive']
    }
  ]
});

// Методы экземпляра
Question.prototype.getShuffledOptions = function() {
  const options = [...this.options];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
};

Question.prototype.isCorrectAnswer = function(selectedOption) {
  return selectedOption === this.correctAnswer;
};

// Статические методы
Question.getRandomQuestions = async function(categoryId, language, count = 10, difficulty = null) {
  const whereClause = {
    categoryId,
    language,
    isActive: true
  };
  
  if (difficulty) {
    whereClause.difficulty = difficulty;
  }
  
  return await this.findAll({
    where: whereClause,
    order: sequelize.random(),
    limit: count
  });
};

Question.getQuestionsByDifficulty = async function(categoryId, language, difficulty) {
  return await this.findAll({
    where: {
      categoryId,
      language,
      difficulty,
      isActive: true
    },
    order: sequelize.random()
  });
};

Question.getQuestionsCount = async function(categoryId, language) {
  return await this.count({
    where: {
      categoryId,
      language,
      isActive: true
    }
  });
};

module.exports = Question;
