const mongoose = require('mongoose');
require('dotenv').config();

const Question = require('../models/Question');
const Coupon = require('../models/Coupon');

// Подключение к MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/quiz2go', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Подключение к MongoDB установлено'))
.catch(err => console.error('❌ Ошибка подключения к MongoDB:', err));

// Тестовые вопросы для каждой категории
const questionsData = {
  history: [
    {
      question: "Когда Словения объявила независимость?",
      options: ["1991", "1992", "1990", "1993"],
      correctAnswer: 0,
      difficulty: "medium"
    },
    {
      question: "Какая династия правила Словенией в средние века?",
      options: ["Габсбурги", "Романовы", "Бурбоны", "Гогенцоллерны"],
      correctAnswer: 0,
      difficulty: "hard"
    },
    {
      question: "В каком году Словения присоединилась к ЕС?",
      options: ["2004", "2007", "2010", "2013"],
      correctAnswer: 0,
      difficulty: "easy"
    },
    {
      question: "Кто был первым президентом независимой Словении?",
      options: ["Милан Кучан", "Янез Дрновшек", "Данило Тюрк", "Борут Пахор"],
      correctAnswer: 0,
      difficulty: "medium"
    },
    {
      question: "В каком году Словения приняла евро?",
      options: ["2007", "2009", "2011", "2013"],
      correctAnswer: 0,
      difficulty: "medium"
    }
  ],
  geography: [
    {
      question: "Какая гора является самой высокой в Словении?",
      options: ["Триглав", "Мангарт", "Шишка", "Планица"],
      correctAnswer: 0,
      difficulty: "easy"
    },
    {
      question: "Какое озеро является крупнейшим в Словении?",
      options: ["Бохинь", "Блед", "Церкница", "Люблянско"],
      correctAnswer: 0,
      difficulty: "medium"
    },
    {
      question: "С какими странами граничит Словения?",
      options: ["Австрия, Италия, Венгрия, Хорватия", "Австрия, Германия, Чехия, Польша", "Италия, Франция, Испания, Португалия", "Венгрия, Румыния, Болгария, Греция"],
      correctAnswer: 0,
      difficulty: "medium"
    },
    {
      question: "Какая река протекает через Любляну?",
      options: ["Сава", "Драва", "Любляница", "Соча"],
      correctAnswer: 2,
      difficulty: "easy"
    },
    {
      question: "Какой регион Словении известен своими виноградниками?",
      options: ["Приморска", "Гореньска", "Штаерска", "Корошка"],
      correctAnswer: 0,
      difficulty: "medium"
    }
  ],
  culture: [
    {
      question: "Кто написал словенский гимн?",
      options: ["Франце Прешерн", "Иван Цанкар", "Драготин Кетте", "Сречко Косовел"],
      correctAnswer: 0,
      difficulty: "medium"
    },
    {
      question: "Какой праздник отмечается 8 февраля в Словении?",
      options: ["День культуры", "День независимости", "День поэзии", "День Словении"],
      correctAnswer: 0,
      difficulty: "hard"
    },
    {
      question: "Какое традиционное словенское блюдо готовят на Рождество?",
      options: ["Потица", "Струкли", "Жганцы", "Все вышеперечисленное"],
      correctAnswer: 3,
      difficulty: "medium"
    },
    {
      question: "Какой танец считается национальным в Словении?",
      options: ["Вальс", "Полка", "Крайнка", "Мазурка"],
      correctAnswer: 2,
      difficulty: "hard"
    },
    {
      question: "Кто из словенских художников известен своими гравюрами?",
      options: ["Якоб Савец", "Рихард Якопич", "Иван Грохар", "Все вышеперечисленное"],
      correctAnswer: 3,
      difficulty: "hard"
    }
  ],
  food: [
    {
      question: "Что такое 'потица'?",
      options: ["Суп", "Пирог", "Салат", "Напиток"],
      correctAnswer: 1,
      difficulty: "easy"
    },
    {
      question: "Какое мясо чаще всего используется в словенской кухне?",
      options: ["Говядина", "Свинина", "Баранина", "Курица"],
      correctAnswer: 1,
      difficulty: "medium"
    },
    {
      question: "Что такое 'штрукли'?",
      options: ["Вареники", "Пельмени", "Равиоли", "Все вышеперечисленное"],
      correctAnswer: 3,
      difficulty: "medium"
    },
    {
      question: "Какой сыр производится в Словении?",
      options: ["Трнич", "Моцарелла", "Чеддер", "Бри"],
      correctAnswer: 0,
      difficulty: "hard"
    },
    {
      question: "Что такое 'жганцы'?",
      options: ["Каша", "Хлеб", "Суп", "Десерт"],
      correctAnswer: 0,
      difficulty: "medium"
    }
  ],
  cities: [
    {
      question: "Какая столица Словении?",
      options: ["Марибор", "Целе", "Крань", "Любляна"],
      correctAnswer: 3,
      difficulty: "easy"
    },
    {
      question: "Какой город известен как 'город вина'?",
      options: ["Марибор", "Птуй", "Нова Горица", "Все вышеперечисленное"],
      correctAnswer: 3,
      difficulty: "medium"
    },
    {
      question: "В каком городе находится замок Блед?",
      options: ["Блед", "Радовлица", "Лесце", "Бохинь"],
      correctAnswer: 0,
      difficulty: "easy"
    },
    {
      question: "Какой город является центром словенского Приморья?",
      options: ["Копер", "Изола", "Пиран", "Порторош"],
      correctAnswer: 0,
      difficulty: "medium"
    },
    {
      question: "В каком городе находится университет Святого Станислава?",
      options: ["Любляна", "Марибор", "Целе", "Крань"],
      correctAnswer: 0,
      difficulty: "hard"
    }
  ],
  sports: [
    {
      question: "Какой вид спорта самый популярный в Словении?",
      options: ["Футбол", "Баскетбол", "Хоккей", "Лыжный спорт"],
      correctAnswer: 0,
      difficulty: "easy"
    },
    {
      question: "Кто из словенских спортсменов выиграл Олимпийские игры?",
      options: ["Тина Мазе", "Петер Каузер", "Уршка Жолнар", "Все вышеперечисленное"],
      correctAnswer: 3,
      difficulty: "medium"
    },
    {
      question: "В каком году Словения впервые участвовала в Олимпийских играх?",
      options: ["1992", "1996", "2000", "2004"],
      correctAnswer: 0,
      difficulty: "hard"
    },
    {
      question: "Какой горнолыжный курорт самый известный в Словении?",
      options: ["Краньска Гора", "Марибор", "Рогла", "Все вышеперечисленное"],
      correctAnswer: 3,
      difficulty: "medium"
    },
    {
      question: "В каком виде спорта Словения добилась наибольших успехов?",
      options: ["Плавание", "Легкая атлетика", "Горнолыжный спорт", "Теннис"],
      correctAnswer: 2,
      difficulty: "medium"
    }
  ]
};

// Тестовые купоны
const couponsData = [
  {
    establishmentName: "Ресторан Gostilna As",
    discount: 20,
    location: "Любляна",
    type: "restaurant",
    description: "Традиционная словенская кухня в центре Любляны",
    validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 год
    usageLimit: 100
  },
  {
    establishmentName: "Отель InterContinental",
    discount: 15,
    location: "Любляна",
    type: "hotel",
    description: "Роскошный отель в историческом центре",
    validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    usageLimit: 50
  },
  {
    establishmentName: "Музей современного искусства",
    discount: 25,
    location: "Любляна",
    type: "museum",
    description: "Посещение постоянной экспозиции",
    validUntil: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // 6 месяцев
    usageLimit: 200
  },
  {
    establishmentName: "Кафе Zvezda",
    discount: 30,
    location: "Любляна",
    type: "restaurant",
    description: "Кофе и десерты в исторической атмосфере",
    validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 3 месяца
    usageLimit: 150
  },
  {
    establishmentName: "Магазин сувениров Souvenirs.si",
    discount: 10,
    location: "Любляна",
    type: "shop",
    description: "Традиционные словенские сувениры",
    validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    usageLimit: 300
  }
];

// Функция для создания вопросов на разных языках
async function createQuestions() {
  console.log('📝 Создание вопросов...');
  
  const languages = ['en', 'ru', 'sl', 'de', 'it', 'fr', 'uk'];
  
  for (const [categoryId, questions] of Object.entries(questionsData)) {
    for (const questionData of questions) {
      for (const language of languages) {
        // Создаем переводы для каждого языка
        const translatedQuestion = await translateQuestion(questionData, language);
        
        const question = new Question({
          categoryId,
          ...translatedQuestion,
          language
        });
        
        await question.save();
      }
    }
  }
  
  console.log('✅ Вопросы созданы');
}

// Функция для перевода вопросов (упрощенная версия)
async function translateQuestion(questionData, language) {
  // В реальном приложении здесь будет API для перевода
  // Пока что используем базовые переводы
  
  const translations = {
    en: {
      "Когда Словения объявила независимость?": "When did Slovenia declare independence?",
      "Какая династия правила Словенией в средние века?": "Which dynasty ruled Slovenia in the Middle Ages?",
      "В каком году Словения присоединилась к ЕС?": "In which year did Slovenia join the EU?",
      "Кто был первым президентом независимой Словении?": "Who was the first president of independent Slovenia?",
      "В каком году Словения приняла евро?": "In which year did Slovenia adopt the euro?",
      "Какая гора является самой высокой в Словении?": "Which mountain is the highest in Slovenia?",
      "Какое озеро является крупнейшим в Словении?": "Which lake is the largest in Slovenia?",
      "С какими странами граничит Словения?": "Which countries border Slovenia?",
      "Какая река протекает через Любляну?": "Which river flows through Ljubljana?",
      "Какой регион Словении известен своими виноградниками?": "Which region of Slovenia is known for its vineyards?",
      "Кто написал словенский гимн?": "Who wrote the Slovenian anthem?",
      "Какой праздник отмечается 8 февраля в Словении?": "Which holiday is celebrated on February 8th in Slovenia?",
      "Какое традиционное словенское блюдо готовят на Рождество?": "Which traditional Slovenian dish is prepared for Christmas?",
      "Какой танец считается национальным в Словении?": "Which dance is considered national in Slovenia?",
      "Кто из словенских художников известен своими гравюрами?": "Which Slovenian artist is known for his engravings?",
      "Что такое 'потица'?": "What is 'potica'?",
      "Какое мясо чаще всего используется в словенской кухне?": "Which meat is most commonly used in Slovenian cuisine?",
      "Что такое 'штрукли'?": "What are 'štruklji'?",
      "Какой сыр производится в Словении?": "Which cheese is produced in Slovenia?",
      "Что такое 'жганцы'?": "What are 'žganci'?",
      "Какая столица Словении?": "What is the capital of Slovenia?",
      "Какой город известен как 'город вина'?": "Which city is known as the 'wine city'?",
      "В каком городе находится замок Блед?": "In which city is Bled Castle located?",
      "Какой город является центром словенского Приморья?": "Which city is the center of Slovenian Primorska?",
      "В каком городе находится университет Святого Станислава?": "In which city is the University of St. Stanislav located?",
      "Какой вид спорта самый популярный в Словении?": "Which sport is most popular in Slovenia?",
      "Кто из словенских спортсменов выиграл Олимпийские игры?": "Which Slovenian athlete won the Olympic Games?",
      "В каком году Словения впервые участвовала в Олимпийских играх?": "In which year did Slovenia first participate in the Olympic Games?",
      "Какой горнолыжный курорт самый известный в Словении?": "Which ski resort is most famous in Slovenia?",
      "В каком виде спорта Словения добилась наибольших успехов?": "In which sport has Slovenia achieved the greatest success?"
    },
    ru: {
      // Русские переводы уже есть в исходных данных
    },
    sl: {
      // Словенские переводы
      "Когда Словения объявила независимость?": "Kdaj je Slovenija razglasila neodvisnost?",
      "Какая династия правила Словенией в средние века?": "Katera dinastija je vladala Sloveniji v srednjem veku?",
      "В каком году Словения присоединилась к ЕС?": "V katerem letu se je Slovenija pridružila EU?",
      "Кто был первым президентом независимой Словении?": "Kdo je bil prvi predsednik neodvisne Slovenije?",
      "В каком году Словения приняла евро?": "V katerem letu je Slovenija sprejela evro?",
      "Какая гора является самой высокой в Словении?": "Katera gora je najvišja v Sloveniji?",
      "Какое озеро является крупнейшим в Словении?": "Katero jezero je največje v Sloveniji?",
      "С какими странами граничит Словения?": "S katerimi državami meji Slovenija?",
      "Какая река протекает через Любляну?": "Katera reka teče skozi Ljubljano?",
      "Какой регион Словении известен своими виноградниками?": "Katera regija Slovenije je znana po svojih vinogradih?",
      "Кто написал словенский гимн?": "Kdo je napisal slovensko himno?",
      "Какой праздник отмечается 8 февраля в Словении?": "Kateri praznik se praznuje 8. februarja v Sloveniji?",
      "Какое традиционное словенское блюдо готовят на Рождество?": "Katero tradicionalno slovensko jed pripravljajo za božič?",
      "Какой танец считается национальным в Словении?": "Kateri ples velja za narodni v Sloveniji?",
      "Кто из словенских художников известен своими гравюрами?": "Kateri slovenski umetnik je znan po svojih gravurah?",
      "Что такое 'потица'?": "Kaj je 'potica'?",
      "Какое мясо чаще всего используется в словенской кухне?": "Katero meso se najpogosteje uporablja v slovenski kuhinji?",
      "Что такое 'штрукли'?": "Kaj so 'štruklji'?",
      "Какой сыр производится в Словении?": "Kateri sir se proizvaja v Sloveniji?",
      "Что такое 'жганцы'?": "Kaj so 'žganci'?",
      "Какая столица Словении?": "Katero je glavno mesto Slovenije?",
      "Какой город известен как 'город вина'?": "Katero mesto je znano kot 'vinsko mesto'?",
      "В каком городе находится замок Блед?": "V katerem mestu se nahaja Blejski grad?",
      "Какой город является центром словенского Приморья?": "Katero mesto je center slovenske Primorske?",
      "В каком городе находится университет Святого Станислава?": "V katerem mestu se nahaja Univerza sv. Stanislava?",
      "Какой вид спорта самый популярный в Словении?": "Kateri šport je najbolj priljubljen v Sloveniji?",
      "Кто из словенских спортсменов выиграл Олимпийские игры?": "Kateri slovenski športnik je zmagal na olimpijskih igrah?",
      "В каком году Словения впервые участвовала в Олимпийских играх?": "V katerem letu je Slovenija prvič sodelovala na olimpijskih igrah?",
      "Какой горнолыжный курорт самый известный в Словении?": "Katero smučišče je najbolj znano v Sloveniji?",
      "В каком виде спорта Словения добилась наибольших успехов?": "V katerem športu je Slovenija dosegla največje uspehe?"
    }
  };

  if (translations[language] && translations[language][questionData.question]) {
    return {
      ...questionData,
      question: translations[language][questionData.question]
    };
  }

  // Если перевода нет, возвращаем оригинал
  return questionData;
}

// Функция для создания купонов
async function createCoupons() {
  console.log('🎫 Создание купонов...');
  
  for (const couponData of couponsData) {
    const coupon = new Coupon(couponData);
    await coupon.save();
  }
  
  console.log('✅ Купоны созданы');
}

// Основная функция инициализации
async function initializeDatabase() {
  try {
    console.log('🚀 Начинаем инициализацию базы данных...');
    
    // Очищаем существующие данные
    await Question.deleteMany({});
    await Coupon.deleteMany({});
    
    console.log('🗑️ Существующие данные очищены');
    
    // Создаем новые данные
    await createQuestions();
    await createCoupons();
    
    console.log('🎉 База данных успешно инициализирована!');
    console.log(`📊 Создано вопросов: ${await Question.countDocuments()}`);
    console.log(`🎫 Создано купонов: ${await Coupon.countDocuments()}`);
    
  } catch (error) {
    console.error('❌ Ошибка инициализации базы данных:', error);
  } finally {
    // Закрываем соединение
    await mongoose.connection.close();
    console.log('🔌 Соединение с базой данных закрыто');
  }
}

// Запускаем инициализацию
initializeDatabase();
