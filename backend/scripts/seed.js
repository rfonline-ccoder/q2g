require('dotenv').config();
const { User, Question, Coupon, sequelize } = require('../models');
const bcrypt = require('bcryptjs');

// Функция для перевода вопросов на разные языки
const translateQuestion = (question, language) => {
  const translations = {
    en: question,
    ru: `${question} (на русском)`,
    sl: `${question} (v slovenščini)`,
    de: `${question} (auf Deutsch)`,
    it: `${question} (in italiano)`,
    fr: `${question} (en français)`,
    uk: `${question} (українською)`
  };
  return translations[language] || question;
};

// Создание тестовых вопросов
const createQuestions = async () => {
  console.log('📝 Создаю тестовые вопросы...');
  
  const questions = [
    {
      question: 'What is the capital of Slovenia?',
      options: ['Ljubljana', 'Maribor', 'Celje', 'Koper'],
      correctAnswer: 0,
      categoryId: 'geography',
      difficulty: 'easy',
      language: 'en',
      points: 10
    },
    {
      question: 'Which year did Slovenia gain independence?',
      options: ['1989', '1990', '1991', '1992'],
      correctAnswer: 2,
      categoryId: 'history',
      difficulty: 'medium',
      language: 'en',
      points: 15
    },
    {
      question: 'What is the traditional Slovenian dish?',
      options: ['Goulash', 'Paella', 'Schnitzel', 'Potica'],
      correctAnswer: 3,
      categoryId: 'food',
      difficulty: 'medium',
      language: 'en',
      points: 15
    },
    {
      question: 'Which mountain range is in Slovenia?',
      options: ['Alps', 'Pyrenees', 'Carpathians', 'Balkans'],
      correctAnswer: 0,
      categoryId: 'geography',
      difficulty: 'easy',
      language: 'en',
      points: 10
    },
    {
      question: 'What is the main religion in Slovenia?',
      options: ['Orthodox', 'Protestant', 'Catholic', 'Muslim'],
      correctAnswer: 2,
      categoryId: 'culture',
      difficulty: 'medium',
      language: 'en',
      points: 15
    }
  ];

  // Создаем вопросы на всех поддерживаемых языках
  const allQuestions = [];
  const languages = ['en', 'ru', 'sl', 'de', 'it', 'fr', 'uk'];
  
  for (const question of questions) {
    for (const language of languages) {
      allQuestions.push({
        ...question,
        question: translateQuestion(question.question, language),
        options: question.options.map(option => translateQuestion(option, language)),
        language
      });
    }
  }

  await Question.bulkCreate(allQuestions);
  console.log(`✅ Создано ${allQuestions.length} вопросов`);
};

// Создание тестовых купонов
const createCoupons = async () => {
  console.log('🎫 Создаю тестовые купоны...');
  
  const coupons = [
    {
      title: 'Скидка в ресторане Ljubljana Castle',
      description: 'Получите 20% скидку на ужин в элитном ресторане',
      discountType: 'percentage',
      discountValue: 20,
      establishment: 'Ljubljana Castle Restaurant',
      establishmentAddress: 'Grajska planota 1, 1000 Ljubljana',
      categoryId: 'food',
      minScore: 70,
      maxScore: 100,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 дней
      maxUsage: 100,
      isActive: true
    },
    {
      title: 'Бесплатная экскурсия по городу',
      description: 'Бесплатная пешая экскурсия по историческому центру',
      discountType: 'free',
      discountValue: 0,
      establishment: 'Ljubljana Walking Tours',
      establishmentAddress: 'Prešernov trg 1, 1000 Ljubljana',
      categoryId: 'culture',
      minScore: 50,
      maxScore: 100,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 дней
      maxUsage: 50,
      isActive: true
    },
    {
      title: 'Скидка в музее',
      description: 'Скидка 5€ на вход в Национальный музей',
      discountType: 'fixed',
      discountValue: 5,
      establishment: 'National Museum of Slovenia',
      establishmentAddress: 'Muzejska ulica 1, 1000 Ljubljana',
      categoryId: 'culture',
      minScore: 30,
      maxScore: 100,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 дней
      maxUsage: 200,
      isActive: true
    }
  ];

  await Coupon.bulkCreate(coupons);
  console.log(`✅ Создано ${coupons.length} купонов`);
};

// Создание администратора
const createAdmin = async () => {
  console.log('👑 Создаю администратора...');
  
  const adminExists = await User.findOne({ where: { email: 'admin@quiz2go.com' } });
  
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash('admin123', 12);
    
    await User.create({
      username: 'admin',
      email: 'admin@quiz2go.com',
      password: hashedPassword,
      firstName: 'Администратор',
      lastName: 'Системы',
      role: 'admin',
      isActive: true
    });
    
    console.log('✅ Администратор создан (admin@quiz2go.com / admin123)');
  } else {
    console.log('ℹ️ Администратор уже существует');
  }
};

// Основная функция заполнения базы данных
const seedDatabase = async () => {
  try {
    console.log('🌱 Начинаю заполнение базы данных...');
    
    // Создаем администратора
    await createAdmin();
    
    // Создаем тестовые вопросы
    await createQuestions();
    
    // Создаем тестовые купоны
    await createCoupons();
    
    console.log('✅ База данных успешно заполнена!');
    console.log('🚀 Теперь можно запускать приложение');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка заполнения базы данных:', error.message);
    process.exit(1);
  }
};

// Запуск заполнения
seedDatabase();
