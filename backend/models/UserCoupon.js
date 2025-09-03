const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const UserCoupon = sequelize.define('UserCoupon', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  couponId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'coupons',
      key: 'id'
    }
  },
  earnedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  usedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  isUsed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  quizSessionId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'quiz_sessions',
      key: 'id'
    }
  },
  score: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  categoryId: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'user_coupons',
  timestamps: true,
  indexes: [
    {
      fields: ['userId']
    },
    {
      fields: ['couponId']
    },
    {
      fields: ['isUsed']
    },
    {
      fields: ['earnedAt']
    },
    {
      fields: ['expiresAt']
    }
  ]
});

// Методы экземпляра
UserCoupon.prototype.use = function() {
  this.isUsed = true;
  this.usedAt = new Date();
  return this.save();
};

UserCoupon.prototype.isExpired = function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
};

UserCoupon.prototype.isValid = function() {
  return !this.isUsed && !this.isExpired();
};

// Статические методы
UserCoupon.getActiveCoupons = async function(userId) {
  return await this.findAll({
    where: {
      userId,
      isUsed: false
    },
    include: [{
      model: sequelize.models.Coupon,
      as: 'coupon',
      where: { isActive: true }
    }],
    order: [['earnedAt', 'DESC']]
  });
};

UserCoupon.getUsedCoupons = async function(userId) {
  return await this.findAll({
    where: {
      userId,
      isUsed: true
    },
    include: [{
      model: sequelize.models.Coupon,
      as: 'coupon'
    }],
    order: [['usedAt', 'DESC']]
  });
};

UserCoupon.getAllUserCoupons = async function(userId) {
  return await this.findAll({
    where: { userId },
    include: [{
      model: sequelize.models.Coupon,
      as: 'coupon'
    }],
    order: [['earnedAt', 'DESC']]
  });
};

UserCoupon.hasActiveCoupon = async function(userId, couponId) {
  const count = await this.count({
    where: {
      userId,
      couponId,
      isUsed: false
    }
  });
  return count > 0;
};

UserCoupon.createFromQuiz = async function(userId, couponId, quizSessionId, score, categoryId) {
  // Проверяем, не получил ли пользователь уже этот купон
  const existing = await this.findOne({
    where: {
      userId,
      couponId
    }
  });
  
  if (existing) {
    return existing;
  }
  
  // Создаем новый купон для пользователя
  return await this.create({
    userId,
    couponId,
    quizSessionId,
    score,
    categoryId,
    earnedAt: new Date()
  });
};

module.exports = UserCoupon;
