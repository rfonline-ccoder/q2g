require('dotenv').config();

module.exports = {
  development: {
    username: process.env.DB_USER || 'hesus',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'q2g',
    host: process.env.DB_HOST || '89.169.1.168',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: console.log,
    define: {
      timestamps: true,
      underscored: false, // Убрал underscored: true чтобы Sequelize не преобразовывал camelCase в snake_case
      freezeTableName: true
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },
  test: {
    username: process.env.DB_USER || 'hesus',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'q2g_test',
    host: process.env.DB_HOST || '89.169.1.168',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false,
    define: {
      timestamps: true,
      underscored: false, // Убрал underscored: true чтобы Sequelize не преобразовывал camelCase в snake_case
      freezeTableName: true
    }
  },
  production: {
    username: process.env.DB_USER || 'hesus',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'q2g',
    host: process.env.DB_HOST || '89.169.1.168',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false,
    define: {
      timestamps: true,
      underscored: false, // Убрал underscored: true чтобы Sequelize не преобразовывал camelCase в snake_case
      freezeTableName: true
    },
    pool: {
      max: 10,
      min: 2,
      acquire: 30000,
      idle: 10000
    }
  }
};
