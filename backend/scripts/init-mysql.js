const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

async function initDatabase() {
  let connection;
  
  try {
    console.log('🔌 Подключение к MySQL...');
    
    // Подключаемся к MySQL
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || '89.169.1.168',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'hesus',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'q2g'
    });

    console.log('✅ Подключение к MySQL установлено');

    // Читаем SQL-скрипт
    const sqlScript = await fs.readFile(
      path.join(__dirname, 'create-tables.sql'), 
      'utf8'
    );

    // Выполняем SQL-скрипт
    console.log('📝 Создание таблиц...');
    const statements = sqlScript.split(';').filter(stmt => stmt.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        await connection.execute(statement);
      }
    }

    console.log('✅ Таблицы созданы');

    // Добавляем тестовые данные
    console.log('📊 Добавление тестовых данных...');
    
    // Тестовый пользователь
    const testUser = {
      username: 'testuser',
      email: 'test@example.com',
      password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uO.G', // password123
      firstName: 'Тест',
      lastName: 'Пользователь',
      role: 'user'
    };

    await connection.execute(
      'INSERT IGNORE INTO users (username, email, password, firstName, lastName, role) VALUES (?, ?, ?, ?, ?, ?)',
      [testUser.username, testUser.email, testUser.password, testUser.firstName, testUser.lastName, testUser.role]
    );

    // Тестовые вопросы
    const testQuestions = [
      {
        categoryId: 'history',
        question: 'Когда Словения объявила независимость?',
        options: JSON.stringify(['1991', '1992', '1990', '1993']),
        correctAnswer: 0,
        difficulty: 'medium',
        language: 'ru'
      },
      {
        categoryId: 'geography',
        question: 'Какая гора является самой высокой в Словении?',
        options: JSON.stringify(['Триглав', 'Мангарт', 'Шишка', 'Планица']),
        correctAnswer: 0,
        difficulty: 'easy',
        language: 'ru'
      },
      {
        categoryId: 'culture',
        question: 'Кто написал словенский гимн?',
        options: JSON.stringify(['Франце Прешерн', 'Иван Цанкар', 'Драготин Кетте', 'Сречко Косовел']),
        correctAnswer: 0,
        difficulty: 'medium',
        language: 'ru'
      }
    ];

    for (const question of testQuestions) {
      await connection.execute(
        'INSERT IGNORE INTO questions (categoryId, question, options, correctAnswer, difficulty, language) VALUES (?, ?, ?, ?, ?, ?)',
        [question.categoryId, question.question, question.options, question.correctAnswer, question.difficulty, question.language]
      );
    }

    // Тестовые купоны
    const testCoupons = [
      {
        code: 'HISTORY10',
        categoryId: 'history',
        discount: 10,
        establishmentName: 'Музей истории Словении',
        location: 'Любляна',
        type: 'attraction',
        description: 'Скидка 10% на вход в музей',
        validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      },
      {
        code: 'GEOGRAPHY15',
        categoryId: 'geography',
        discount: 15,
        establishmentName: 'Туристическое агентство',
        location: 'Блед',
        type: 'service',
        description: 'Скидка 15% на экскурсии',
        validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      }
    ];

    for (const coupon of testCoupons) {
      await connection.execute(
        'INSERT IGNORE INTO coupons (code, categoryId, discount, establishmentName, location, type, description, validUntil) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [coupon.code, coupon.categoryId, coupon.discount, coupon.establishmentName, coupon.location, coupon.type, coupon.description, coupon.validUntil]
      );
    }

    console.log('✅ Тестовые данные добавлены');
    console.log('🎉 База данных успешно инициализирована!');

  } catch (error) {
    console.error('❌ Ошибка инициализации базы данных:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Соединение с MySQL закрыто');
    }
  }
}

// Запуск скрипта
if (require.main === module) {
  initDatabase()
    .then(() => {
      console.log('✅ Скрипт завершен успешно');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Скрипт завершился с ошибкой:', error);
      process.exit(1);
    });
}

module.exports = { initDatabase };
