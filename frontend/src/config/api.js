// API Configuration for production
const API_CONFIG = {
  // Production server
  PRODUCTION: {
    BASE_URL: 'http://89.169.1.168:3333',
    API_URL: 'http://89.169.1.168:3333/api',
    WS_URL: 'ws://89.169.1.168:3333',
    TIMEOUT: 30000
  },
  
  // Development server (localhost)
  DEVELOPMENT: {
    BASE_URL: 'http://localhost:3001',
    API_URL: 'http://localhost:3001/api',
    WS_URL: 'ws://localhost:3001',
    TIMEOUT: 10000
  }
};

// Принудительно используем production конфигурацию
const isProduction = true; // Принудительно production

// Export current config
export const API_CONFIG_CURRENT = isProduction ? API_CONFIG.PRODUCTION : API_CONFIG.DEVELOPMENT;

// API endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh',
  
  // User
  USER_PROFILE: '/user/profile',
  USER_STATS: '/user/stats',
  
  // Quiz
  CATEGORIES: '/quiz/categories',
  QUESTIONS: '/quiz/questions',
  SUBMIT_ANSWER: '/quiz/submit',
  COMPLETE_QUIZ: '/quiz/complete',
  
  // Coupons
  COUPONS: '/coupons',
  REDEEM_COUPON: '/coupons/redeem',
  
  // Admin
  ADMIN_USERS: '/admin/users',
  ADMIN_STATS: '/admin/stats',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_UPDATE_USER_ROLE: '/admin/users/:id/role',
  ADMIN_UPDATE_USER_STATUS: '/admin/users/:id/status',
  ADMIN_DELETE_USER: '/admin/users/:id'
};

// Full API URLs
export const getApiUrl = (endpoint) => {
  return `${API_CONFIG_CURRENT.API_URL}${endpoint}`;
};

export const getBaseUrl = () => {
  return API_CONFIG_CURRENT.BASE_URL;
};

export const getWsUrl = () => {
  return API_CONFIG_CURRENT.WS_URL;
};

// Debug info
console.log('🔧 API Config:', {
  environment: isProduction ? 'PRODUCTION' : 'DEVELOPMENT',
  hostname: window.location.hostname,
  nodeEnv: process.env.NODE_ENV,
  apiUrl: API_CONFIG_CURRENT.API_URL,
  baseUrl: API_CONFIG_CURRENT.BASE_URL,
  isProduction: isProduction
});

// Default export
export default API_CONFIG_CURRENT;
