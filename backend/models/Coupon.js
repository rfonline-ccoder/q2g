const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Coupon = sequelize.define('Coupon', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  code: {
    type: DataTypes.STRING(20),
    unique: true,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  discountType: {
    type: DataTypes.ENUM('percentage', 'fixed', 'free'),
    defaultValue: 'percentage'
  },
  discountValue: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  establishment: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  establishmentAddress: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  establishmentPhone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  establishmentWebsite: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  categoryId: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  minScore: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 100
    }
  },
  maxScore: {
    type: DataTypes.INTEGER,
    defaultValue: 100,
    validate: {
      min: 0,
      max: 100
    }
  },
  validFrom: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  validUntil: {
    type: DataTypes.DATE,
    allowNull: true
  },
  maxUsage: {
    type: DataTypes.INTEGER,
    defaultValue: -1, // -1 означает неограниченное использование
    validate: {
      min: -1
    }
  },
  currentUsage: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  image: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  terms: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  tags: {
    type: DataTypes.JSON,
    defaultValue: []
  }
}, {
  tableName: 'coupons',
  timestamps: true,
  indexes: [
    {
      fields: ['code']
    },
    {
      fields: ['categoryId']
    },
    {
      fields: ['isActive']
    },
    {
      fields: ['validFrom', 'validUntil']
    }
  ],
  hooks: {
    beforeCreate: (coupon) => {
      if (!coupon.code) {
        coupon.code = coupon.generateCode();
      }
    }
  }
});

// Методы экземпляра
Coupon.prototype.generateCode = function() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

Coupon.prototype.isValid = function(score = null) {
  const now = new Date();
  
  // Проверяем активность
  if (!this.isActive) return false;
  
  // Проверяем срок действия
  if (this.validFrom && now < this.validFrom) return false;
  if (this.validUntil && now > this.validUntil) return false;
  
  // Проверяем лимит использования
  if (this.maxUsage > 0 && this.currentUsage >= this.maxUsage) return false;
  
  // Проверяем минимальный балл
  if (score !== null && score < this.minScore) return false;
  
  // Проверяем максимальный балл
  if (score !== null && score > this.maxScore) return false;
  
  return true;
};

Coupon.prototype.use = function() {
  if (this.maxUsage > 0) {
    this.currentUsage += 1;
    return this.save();
  }
  return Promise.resolve(this);
};

Coupon.prototype.getDiscountText = function() {
  switch (this.discountType) {
    case 'percentage':
      return `${this.discountValue}% скидка`;
    case 'fixed':
      return `Скидка ${this.discountValue}€`;
    case 'free':
      return 'Бесплатно';
    default:
      return 'Скидка';
  }
};

// Статические методы
Coupon.getRandomCoupon = async function(categoryId = null, score = null) {
  const whereClause = {
    isActive: true
  };
  
  if (categoryId) {
    whereClause.categoryId = categoryId;
  }
  
  if (score !== null) {
    whereClause.minScore = { [sequelize.Op.lte]: score };
    whereClause.maxScore = { [sequelize.Op.gte]: score };
  }
  
  const coupons = await this.findAll({
    where: whereClause,
    order: sequelize.random(),
    limit: 1
  });
  
  return coupons[0] || null;
};

Coupon.getCouponsByType = async function(discountType) {
  return await this.findAll({
    where: {
      discountType,
      isActive: true
    }
  });
};

Coupon.getActiveCoupons = async function() {
  return await this.findAll({
    where: {
      isActive: true
    },
    order: [['createdAt', 'DESC']]
  });
};

module.exports = Coupon;
