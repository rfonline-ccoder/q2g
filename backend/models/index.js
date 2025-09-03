const { sequelize, testConnection } = require('../config/sequelize');
const User = require('./User');
const Question = require('./Question');
const QuizSession = require('./QuizSession');
const Coupon = require('./Coupon');
const UserCoupon = require('./UserCoupon');

// Определение ассоциаций
User.hasMany(QuizSession, {
  foreignKey: 'userId',
  as: 'quizSessions'
});

QuizSession.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

User.hasMany(UserCoupon, {
  foreignKey: 'userId',
  as: 'userCoupons'
});

UserCoupon.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

Coupon.hasMany(UserCoupon, {
  foreignKey: 'couponId',
  as: 'userCoupons'
});

UserCoupon.belongsTo(Coupon, {
  foreignKey: 'couponId',
  as: 'coupon'
});

QuizSession.hasMany(UserCoupon, {
  foreignKey: 'quizSessionId',
  as: 'userCoupons'
});

UserCoupon.belongsTo(QuizSession, {
  foreignKey: 'quizSessionId',
  as: 'quizSession'
});

// Синхронизация моделей с базой данных
const syncModels = async (force = false) => {
  try {
    await sequelize.sync({ force });
    console.log('✅ Модели синхронизированы с базой данных');
  } catch (error) {
    console.error('❌ Ошибка синхронизации моделей:', error.message);
    throw error;
  }
};

module.exports = {
  sequelize,
  testConnection,
  User,
  Question,
  QuizSession,
  Coupon,
  UserCoupon,
  syncModels
};
