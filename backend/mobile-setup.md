# 📱 Мобильная разработка с Quiz2Go API

Этот документ описывает, как использовать Quiz2Go Backend API для создания мобильных приложений на Android и iOS.

## 🚀 Быстрый старт

### 1. Запуск API сервера
```bash
# Используя Docker (рекомендуется)
./start.sh          # Linux/Mac
start.bat           # Windows

# Или вручную
npm install
npm run dev
```

### 2. Проверка работоспособности
```bash
curl http://localhost:8001/api/health
```

## 📱 Подготовка для мобильных приложений

### Ionic + Capacitor
```bash
# Создание нового Ionic проекта
ionic start quiz2go-mobile tabs --type=angular

# Добавление Capacitor
ionic capacitor add android
ionic capacitor add ios

# Настройка API URL
```

### React Native
```bash
# Создание нового React Native проекта
npx react-native init Quiz2GoMobile

# Установка зависимостей для API
npm install axios @react-native-async-storage/async-storage
```

### Flutter
```bash
# Создание нового Flutter проекта
flutter create quiz2go_mobile

# Добавление зависимостей в pubspec.yaml
dependencies:
  http: ^0.13.5
  shared_preferences: ^2.0.15
```

## 🔐 Аутентификация в мобильных приложениях

### 1. Регистрация пользователя
```javascript
// Ionic/React
const registerUser = async (email, password, name) => {
  try {
    const response = await fetch('http://localhost:8001/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, name })
    });
    
    const data = await response.json();
    
    if (data.success) {
      // Сохраняем токен
      await Storage.set({ key: 'auth_token', value: data.token });
      await Storage.set({ key: 'user', value: JSON.stringify(data.user) });
      return data;
    }
  } catch (error) {
    console.error('Ошибка регистрации:', error);
  }
};
```

### 2. Вход пользователя
```javascript
const loginUser = async (email, password) => {
  try {
    const response = await fetch('http://localhost:8001/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    
    if (data.success) {
      // Сохраняем токен
      await Storage.set({ key: 'auth_token', value: data.token });
      await Storage.set({ key: 'user', value: JSON.stringify(data.user) });
      return data;
    }
  } catch (error) {
    console.error('Ошибка входа:', error);
  }
};
```

### 3. Автоматическое добавление токена к запросам
```javascript
// Interceptor для автоматического добавления токена
const apiClient = axios.create({
  baseURL: 'http://localhost:8001/api',
  timeout: 10000,
});

apiClient.interceptors.request.use(
  async (config) => {
    const token = await Storage.get({ key: 'auth_token' });
    if (token.value) {
      config.headers.Authorization = `Bearer ${token.value}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Обработка истечения токена
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Токен истек, перенаправляем на вход
      await Storage.remove({ key: 'auth_token' });
      await Storage.remove({ key: 'user' });
      // Перенаправление на экран входа
    }
    return Promise.reject(error);
  }
);
```

## 🎯 API вызовы для мобильных приложений

### 1. Получение категорий
```javascript
const getCategories = async () => {
  try {
    const response = await apiClient.get('/categories');
    return response.data.categories;
  } catch (error) {
    console.error('Ошибка получения категорий:', error);
    throw error;
  }
};
```

### 2. Начало викторины
```javascript
const startQuiz = async (categoryId, language = 'ru') => {
  try {
    const response = await apiClient.get(`/quiz/${categoryId}/questions?language=${language}`);
    return {
      questions: response.data.questions,
      sessionId: response.data.sessionId,
      progress: response.data.progress
    };
  } catch (error) {
    console.error('Ошибка начала викторины:', error);
    throw error;
  }
};
```

### 3. Отправка ответов
```javascript
const submitQuiz = async (categoryId, sessionId, answers) => {
  try {
    const response = await apiClient.post(`/quiz/${categoryId}/submit`, {
      sessionId,
      answers
    });
    
    return {
      score: response.data.score,
      coupon: response.data.coupon,
      canRetake: response.data.canRetake
    };
  } catch (error) {
    console.error('Ошибка отправки ответов:', error);
    throw error;
  }
};
```

### 4. Получение прогресса
```javascript
const getUserProgress = async () => {
  try {
    const response = await apiClient.get('/user/progress');
    return response.data;
  } catch (error) {
    console.error('Ошибка получения прогресса:', error);
    throw error;
  }
};
```

### 5. Получение купонов
```javascript
const getUserCoupons = async (status = 'all') => {
  try {
    const response = await apiClient.get(`/user/coupons?status=${status}`);
    return response.data.coupons;
  } catch (error) {
    console.error('Ошибка получения купонов:', error);
    throw error;
  }
};
```

## 📱 Мобильные особенности

### 1. Офлайн поддержка
```javascript
// Сохранение вопросов локально
const saveQuestionsLocally = async (questions, sessionId) => {
  await Storage.set({
    key: `quiz_${sessionId}`,
    value: JSON.stringify({
      questions,
      timestamp: Date.now(),
      sessionId
    })
  });
};

// Получение вопросов из локального хранилища
const getLocalQuestions = async (sessionId) => {
  const stored = await Storage.get({ key: `quiz_${sessionId}` });
  if (stored.value) {
    const data = JSON.parse(stored.value);
    // Проверяем, не устарели ли данные (например, старше 1 часа)
    if (Date.now() - data.timestamp < 3600000) {
      return data.questions;
    }
  }
  return null;
};
```

### 2. Приостановка викторины
```javascript
const pauseQuiz = async (categoryId) => {
  try {
    await apiClient.post(`/quiz/${categoryId}/pause`);
    // Викторина приостановлена, можно закрыть приложение
  } catch (error) {
    console.error('Ошибка приостановки:', error);
  }
};
```

### 3. Push уведомления (готовность)
```javascript
// Регистрация для push уведомлений
const registerForPushNotifications = async () => {
  try {
    // Получаем токен устройства
    const token = await getDeviceToken();
    
    // Отправляем на сервер (endpoint нужно будет добавить)
    await apiClient.post('/user/push-token', { token });
    
    return token;
  } catch (error) {
    console.error('Ошибка регистрации push уведомлений:', error);
  }
};
```

## 🔧 Настройка для продакшена

### 1. Изменение API URL
```javascript
// config.js
export const API_CONFIG = {
  development: {
    baseURL: 'http://localhost:8001/api',
    timeout: 10000
  },
  production: {
    baseURL: 'https://api.quiz2go.com/api',
    timeout: 15000
  }
};

export const getApiConfig = () => {
  return API_CONFIG[process.env.NODE_ENV || 'development'];
};
```

### 2. Обработка ошибок сети
```javascript
const handleNetworkError = (error) => {
  if (error.code === 'NETWORK_ERROR') {
    // Показываем сообщение о проблемах с сетью
    showOfflineMessage();
  } else if (error.response?.status >= 500) {
    // Ошибка сервера
    showServerError();
  } else {
    // Общая ошибка
    showGeneralError();
  }
};
```

### 3. Retry логика
```javascript
const apiCallWithRetry = async (apiCall, maxRetries = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await apiCall();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      
      // Ждем перед повторной попыткой
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
};
```

## 📊 Тестирование API

### 1. Postman коллекция
```json
{
  "info": {
    "name": "Quiz2Go API",
    "description": "API для мобильного приложения Quiz2Go"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/auth/register",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"test@example.com\",\n  \"password\": \"password123\",\n  \"name\": \"Test User\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            }
          }
        }
      ]
    }
  ]
}
```

### 2. Тестирование с мобильного устройства
```bash
# Получение IP адреса компьютера
ipconfig  # Windows
ifconfig  # Mac/Linux

# На мобильном устройстве используйте IP адрес вместо localhost
# Например: http://192.168.1.100:8001/api
```

## 🚀 Следующие шаги

1. **Интеграция с мобильным приложением**
   - Создайте базовую структуру приложения
   - Интегрируйте API вызовы
   - Добавьте обработку ошибок

2. **Добавление функций**
   - Push уведомления
   - Офлайн режим
   - Кэширование данных

3. **Оптимизация**
   - Lazy loading вопросов
   - Сжатие изображений
   - Кэширование ответов

4. **Тестирование**
   - Unit тесты для API
   - E2E тесты для мобильного приложения
   - Тестирование производительности

---

**Quiz2Go API готов для мобильной разработки!** 🚀📱

Для получения дополнительной помощи обратитесь к документации API или создайте issue в репозитории.
