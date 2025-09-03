require('dotenv').config();
const { sequelize, syncModels } = require('../models');

const migrateDatabase = async () => {
  try {
    console.log('🔄 Начинаю миграцию базы данных...');
    
    // Синхронизируем модели (создаем таблицы)
    await syncModels(true); // true = пересоздаем таблицы
    
    console.log('✅ Миграция завершена успешно!');
    console.log('📊 Созданы таблицы:');
    console.log('   - users (пользователи)');
    console.log('   - questions (вопросы)');
    console.log('   - quiz_sessions (сессии викторин)');
    console.log('   - coupons (купоны)');
    console.log('   - user_coupons (купоны пользователей)');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка миграции:', error.message);
    process.exit(1);
  }
};

// Запуск миграции
migrateDatabase();
