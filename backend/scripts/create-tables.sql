-- Quiz2Go Database Schema
-- MySQL 8.0+

-- Создание базы данных (если не существует)
CREATE DATABASE IF NOT EXISTS q2g CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE q2g;

-- Удаление существующих таблиц в правильном порядке (если нужно пересоздать)
DROP TABLE IF EXISTS user_coupons;
DROP TABLE IF EXISTS quiz_sessions;
DROP TABLE IF EXISTS questions;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS sessions;

-- Таблица пользователей - camelCase как в backend модели
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  firstName VARCHAR(50), -- camelCase как в backend модели
  lastName VARCHAR(50),  -- camelCase как в backend модели
  role ENUM('user', 'admin', 'moderator') DEFAULT 'user',
  isActive BOOLEAN DEFAULT TRUE, -- camelCase как в backend модели
  lastLoginAt TIMESTAMP NULL, -- camelCase как в backend модели
  preferences JSON,
  completedCategories JSON, -- camelCase как в backend модели
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- camelCase как в backend модели
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, -- camelCase как в backend модели
  
  INDEX idx_email (email),
  INDEX idx_username (username),
  INDEX idx_role (role),
  INDEX idx_isActive (isActive), -- camelCase как в backend модели
  INDEX idx_createdAt (createdAt) -- camelCase как в backend модели
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица категорий - camelCase как в backend модели
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  imageUrl VARCHAR(255), -- camelCase как в backend модели
  isActive BOOLEAN DEFAULT TRUE, -- camelCase как в backend модели
  sortOrder INT DEFAULT 0, -- camelCase как в backend модели
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- camelCase как в backend модели
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, -- camelCase как в backend модели
  
  INDEX idx_isActive (isActive), -- camelCase как в backend модели
  INDEX idx_sortOrder (sortOrder) -- camelCase как в backend модели
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица вопросов - camelCase как в backend модели
CREATE TABLE questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  categoryId INT NOT NULL, -- camelCase как в backend модели
  question TEXT NOT NULL,
  options JSON NOT NULL, -- ["option1", "option2", "option3", "option4"]
  correctAnswer INT NOT NULL, -- индекс правильного ответа (0-3) - camelCase как в backend модели
  explanation TEXT,
  difficulty ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
  isActive BOOLEAN DEFAULT TRUE, -- camelCase как в backend модели
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- camelCase как в backend модели
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, -- camelCase как в backend модели
  
  FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE CASCADE, -- camelCase как в backend модели
  INDEX idx_categoryId (categoryId), -- camelCase как в backend модели
  INDEX idx_difficulty (difficulty),
  INDEX idx_isActive (isActive) -- camelCase как в backend модели
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица сессий квизов - camelCase как в backend модели
CREATE TABLE quiz_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL, -- camelCase как в backend модели
  categoryId INT NOT NULL, -- camelCase как в backend модели
  score INT NOT NULL DEFAULT 0,
  totalQuestions INT NOT NULL DEFAULT 0, -- camelCase как в backend модели
  correctAnswers INT NOT NULL DEFAULT 0, -- camelCase как в backend модели
  timeSpent INT, -- в секундах - camelCase как в backend модели
  status ENUM('in_progress', 'completed', 'abandoned') DEFAULT 'in_progress',
  answers JSON, -- [{"questionId": 1, "userAnswer": 2, "isCorrect": false}]
  startedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- camelCase как в backend модели
  completedAt TIMESTAMP NULL, -- camelCase как в backend модели
  
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE, -- camelCase как в backend модели
  FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE CASCADE, -- camelCase как в backend модели
  INDEX idx_userId (userId), -- camelCase как в backend модели
  INDEX idx_categoryId (categoryId), -- camelCase как в backend модели
  INDEX idx_status (status),
  INDEX idx_startedAt (startedAt) -- camelCase как в backend модели
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица купонов - camelCase как в backend модели
CREATE TABLE coupons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  discountType ENUM('percentage', 'fixed') DEFAULT 'percentage', -- camelCase как в backend модели
  discountValue DECIMAL(10,2) NOT NULL, -- camelCase как в backend модели
  minScore INT DEFAULT 0, -- минимальный балл для получения купона - camelCase как в backend модели
  maxUses INT DEFAULT -1, -- -1 = безлимит - camelCase как в backend модели
  usedCount INT DEFAULT 0, -- camelCase как в backend модели
  isActive BOOLEAN DEFAULT TRUE, -- camelCase как в backend модели
  validFrom TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- camelCase как в backend модели
  validUntil TIMESTAMP NULL, -- camelCase как в backend модели
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- camelCase как в backend модели
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, -- camelCase как в backend модели
  
  INDEX idx_code (code),
  INDEX idx_isActive (isActive), -- camelCase как в backend модели
  INDEX idx_validFrom (validFrom), -- camelCase как в backend модели
  INDEX idx_validUntil (validUntil) -- camelCase как в backend модели
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица пользовательских купонов - camelCase как в backend модели
CREATE TABLE user_coupons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL, -- camelCase как в backend модели
  couponId INT NOT NULL, -- camelCase как в backend модели
  usedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- camelCase как в backend модели
  quizSessionId INT NULL, -- сессия, в которой был получен купон - camelCase как в backend модели
  
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE, -- camelCase как в backend модели
  FOREIGN KEY (couponId) REFERENCES coupons(id) ON DELETE CASCADE, -- camelCase как в backend модели
  FOREIGN KEY (quizSessionId) REFERENCES quiz_sessions(id) ON DELETE SET NULL, -- camelCase как в backend модели
  UNIQUE KEY unique_user_coupon (userId, couponId), -- camelCase как в backend модели
  INDEX idx_userId (userId), -- camelCase как в backend модели
  INDEX idx_couponId (couponId), -- camelCase как в backend модели
  INDEX idx_usedAt (usedAt) -- camelCase как в backend модели
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица сессий (для express-session)
CREATE TABLE sessions (
  session_id VARCHAR(128) NOT NULL PRIMARY KEY,
  expires INT UNSIGNED NOT NULL,
  data MEDIUMTEXT,
  
  INDEX idx_expires (expires)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Вставка базовых данных

-- Категории
INSERT IGNORE INTO categories (id, name, description, sortOrder) VALUES -- camelCase как в backend модели
(1, 'Общие знания', 'Общие вопросы о Словении', 1),
(2, 'История', 'История Словении', 2),
(3, 'География', 'География и природа Словении', 3),
(4, 'Культура', 'Культура, традиции и обычаи', 4),
(5, 'Спорт', 'Спорт в Словении', 5);

-- Примеры вопросов для категории "Общие знания"
INSERT IGNORE INTO questions (id, categoryId, question, options, correctAnswer, difficulty) VALUES -- camelCase как в backend модели
(1, 1, 'Столица Словении:', '["Любляна", "Марибор", "Целе", "Копер"]', 0, 'easy'),
(2, 1, 'Официальный язык Словении:', '["Словенский", "Хорватский", "Сербский", "Итальянский"]', 0, 'easy'),
(3, 1, 'Валюта Словении:', '["Евро", "Толар", "Крона", "Форинт"]', 0, 'easy'),
(4, 1, 'Словения стала независимой в:', '["1991", "1989", "1993", "1995"]', 0, 'medium'),
(5, 1, 'Население Словении составляет примерно:', '["2 миллиона", "5 миллионов", "10 миллионов", "15 миллионов"]', 0, 'medium');

-- Примеры вопросов для категории "История"
INSERT IGNORE INTO questions (id, categoryId, question, options, correctAnswer, difficulty) VALUES -- camelCase как в backend модели
(6, 2, 'Первая словенская книга была напечатана в:', '["1550", "1600", "1650", "1700"]', 0, 'hard'),
(7, 2, 'Словения была частью:', '["Австро-Венгрии", "Османской империи", "Российской империи", "Пруссии"]', 0, 'medium'),
(8, 2, 'День независимости Словении отмечается:', '["25 июня", "1 мая", "15 марта", "8 сентября"]', 0, 'easy'),
(9, 2, 'Словения присоединилась к ЕС в:', '["2004", "2007", "2010", "2013"]', 0, 'medium'),
(10, 2, 'Словения присоединилась к НАТО в:', '["2004", "2007", "2010", "2013"]', 0, 'medium');

-- Примеры вопросов для категории "География"
INSERT IGNORE INTO questions (id, categoryId, question, options, correctAnswer, difficulty) VALUES -- camelCase как в backend модели
(11, 3, 'Самая высокая гора Словении:', '["Триглав", "Мангарт", "Шкальница", "Грича"]', 0, 'easy'),
(12, 3, 'Крупнейшее озеро Словении:', '["Бохиньское", "Бледское", "Церкницкое", "Логарское"]', 0, 'medium'),
(13, 3, 'Словения граничит с:', '["4 странами", "5 странами", "6 странами", "7 странами"]', 0, 'medium'),
(14, 3, 'Крупнейший порт Словении:', '["Копер", "Пиран", "Изола", "Порторож"]', 0, 'medium'),
(15, 3, 'Площадь Словении составляет примерно:', '["20,000 км²", "30,000 км²", "40,000 км²", "50,000 км²"]', 0, 'medium');

-- Примеры вопросов для категории "Культура"
INSERT IGNORE INTO questions (id, categoryId, question, options, correctAnswer, difficulty) VALUES -- camelCase как в backend модели
(16, 4, 'Национальный цветок Словении:', '["Гвоздика", "Роза", "Тюльпан", "Лилия"]', 0, 'medium'),
(17, 4, 'Традиционный словенский танец:', '["Коло", "Хоро", "Полка", "Вальс"]', 0, 'hard'),
(18, 4, 'Известный словенский поэт:', '["Прешерн", "Космач", "Ковачич", "Жупанчич"]', 0, 'medium'),
(19, 4, 'Традиционное словенское блюдо:', '["Жиганьца", "Бурек", "Паста", "Пицца"]', 0, 'medium'),
(20, 4, 'Словенский национальный праздник:', '["Прешернов день", "День труда", "Рождество", "Пасха"]', 0, 'easy');

-- Примеры вопросов для категории "Спорт"
INSERT IGNORE INTO questions (id, categoryId, question, options, correctAnswer, difficulty) VALUES -- camelCase как в backend модели
(21, 5, 'Самый популярный вид спорта в Словении:', '["Футбол", "Баскетбол", "Хоккей", "Теннис"]', 0, 'easy'),
(22, 5, 'Словенский лыжник, олимпийский чемпион:', '["Петер Превц", "Тина Мазе", "Аня Парсон", "Илька Штухец"]', 0, 'medium'),
(23, 5, 'Словенская баскетбольная команда:', '["Олимпия", "Цедевита", "Партизан", "Црвена Звезда"]', 0, 'hard'),
(24, 5, 'Словенский футболист, игравший в топ-клубах:', '["Облиак", "Ханданович", "Иличич", "Все вышеперечисленные"]', 0, 'medium'),
(25, 5, 'Словения участвовала в ЧМ по футболу:', '["2002", "2010", "2018", "Все вышеперечисленные"]', 0, 'medium');

-- Купоны
INSERT IGNORE INTO coupons (id, code, name, description, discountType, discountValue, minScore) VALUES -- camelCase как в backend модели
(1, 'WELCOME10', 'Добро пожаловать', 'Скидка 10% для новых пользователей', 'percentage', 10.00, 0),
(2, 'QUIZ20', 'Отличный результат', 'Скидка 20% за высокий балл', 'percentage', 20.00, 80),
(3, 'PERFECT30', 'Идеальный результат', 'Скидка 30% за идеальный балл', 'percentage', 30.00, 100),
(4, 'FIRST5', 'Первые шаги', 'Скидка 5 евро за первый квиз', 'fixed', 5.00, 50);

-- Создание индексов для оптимизации
CREATE INDEX IF NOT EXISTS idx_questions_category_difficulty ON questions(categoryId, difficulty); -- camelCase как в backend модели
CREATE INDEX IF NOT EXISTS idx_quiz_sessions_user_category ON quiz_sessions(userId, categoryId); -- camelCase как в backend модели
CREATE INDEX IF NOT EXISTS idx_user_coupons_user ON user_coupons(userId); -- camelCase как в backend модели

-- Создание представления для статистики
CREATE OR REPLACE VIEW user_stats AS
SELECT 
  u.id,
  u.username,
  u.email,
  u.role,
  COUNT(qs.id) as totalQuizzes, -- camelCase как в backend модели
  AVG(qs.score) as averageScore, -- camelCase как в backend модели
  MAX(qs.score) as bestScore, -- camelCase как в backend модели
  SUM(CASE WHEN qs.score >= 80 THEN 1 ELSE 0 END) as excellentQuizzes, -- camelCase как в backend модели
  SUM(CASE WHEN qs.score >= 60 THEN 1 ELSE 0 END) as goodQuizzes -- camelCase как в backend модели
FROM users u
LEFT JOIN quiz_sessions qs ON u.id = qs.userId AND qs.status = 'completed' -- camelCase как в backend модели
GROUP BY u.id;

-- Создание представления для категорий статистики
CREATE OR REPLACE VIEW category_stats AS
SELECT 
  c.id,
  c.name,
  COUNT(qs.id) as totalSessions, -- camelCase как в backend модели
  AVG(qs.score) as averageScore, -- camelCase как в backend модели
  COUNT(DISTINCT qs.userId) as uniqueUsers -- camelCase как в backend модели
FROM categories c
LEFT JOIN quiz_sessions qs ON c.id = qs.categoryId AND qs.status = 'completed' -- camelCase как в backend модели
GROUP BY c.id;

-- Права доступа (если нужно)
-- GRANT ALL PRIVILEGES ON q2g.* TO 'hesus'@'%';
-- FLUSH PRIVILEGES;

-- Проверка созданных таблиц
SHOW TABLES;

-- Проверка данных
SELECT 'Users' as table_name, COUNT(*) as count FROM users
UNION ALL
SELECT 'Categories', COUNT(*) FROM categories
UNION ALL
SELECT 'Questions', COUNT(*) FROM questions
UNION ALL
SELECT 'Coupons', COUNT(*) FROM coupons;

-- Проверка структуры таблицы users
DESCRIBE users;

-- Проверка foreign keys
SELECT 
  TABLE_NAME,
  COLUMN_NAME,
  CONSTRAINT_NAME,
  REFERENCED_TABLE_NAME,
  REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE REFERENCED_TABLE_SCHEMA = 'q2g'
ORDER BY TABLE_NAME, COLUMN_NAME;
