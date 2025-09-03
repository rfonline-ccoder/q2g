import axios from 'axios';
import { API_CONFIG_CURRENT, getApiUrl, API_ENDPOINTS } from '../config/api';

// Create axios instance with production config
const apiClient = axios.create({
  baseURL: API_CONFIG_CURRENT.API_URL,
  timeout: API_CONFIG_CURRENT.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('quiz2go_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors
apiClient.interceptors.response.use(
  (response) => {
    console.log('🔍 API: Response success =', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('❌ API: Response error =', {
      status: error.response?.status,
      url: error.config?.url,
      message: error.response?.data?.message
    });
    
    if (error.response?.status === 401) {
      console.log('🔍 API: 401 Unauthorized - clearing localStorage and redirecting');
      // Token expired or invalid
      localStorage.removeItem('quiz2go_token');
      localStorage.removeItem('quiz2go_session');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (email, password) => {
    try {
      const response = await apiClient.post(API_ENDPOINTS.LOGIN, { email, password });
      console.log('🔍 API: Login response =', response.data);
      
      if (response.data.success && response.data.token) {
        console.log('🔍 API: Saving token to localStorage');
        localStorage.setItem('quiz2go_token', response.data.token);
        localStorage.setItem('quiz2go_session', JSON.stringify(response.data.user));
        console.log('🔍 API: Token saved successfully');
      } else {
        console.error('❌ API: Login response missing token or success flag');
      }
      
      return { success: true, user: response.data.user };
    } catch (error) {
      console.error('❌ API: Login error =', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Login failed'
      };
    }
  },

  register: async (email, password, name) => {
    try {
      const response = await apiClient.post(API_ENDPOINTS.REGISTER, { 
        email, 
        password, 
        name 
      });
      console.log('🔍 API: Register response =', response.data);
      
      if (response.data.success && response.data.token) {
        console.log('🔍 API: Saving token to localStorage');
        localStorage.setItem('quiz2go_token', response.data.token);
        localStorage.setItem('quiz2go_session', JSON.stringify(response.data.user));
        console.log('🔍 API: Token saved successfully');
      } else {
        console.error('❌ API: Register response missing token or success flag');
      }
      
      return { success: true, user: response.data.user };
    } catch (error) {
      console.error('❌ API: Register error =', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Registration failed'
      };
    }
  },

  logout: async () => {
    try {
      await apiClient.post(API_ENDPOINTS.LOGOUT);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('quiz2go_token');
      localStorage.removeItem('quiz2go_session');
    }
  },

  refreshToken: async () => {
    try {
      const response = await apiClient.post(API_ENDPOINTS.REFRESH);
      if (response.data.token) {
        localStorage.setItem('quiz2go_token', response.data.token);
      }
      return { success: true, token: response.data.token };
    } catch (error) {
      return { success: false, error: 'Token refresh failed' };
    }
  }
};

// Quiz API
export const quizAPI = {
  getCategories: async () => {
    try {
      const response = await apiClient.get(API_ENDPOINTS.CATEGORIES);
      return { success: true, categories: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch categories'
      };
    }
  },

  getQuestions: async (categoryId) => {
    try {
      const response = await apiClient.get(`${API_ENDPOINTS.QUESTIONS}/${categoryId}`);
      return { success: true, questions: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch questions'
      };
    }
  },

  submitAnswer: async (questionId, answer) => {
    try {
      const response = await apiClient.post(API_ENDPOINTS.SUBMIT_ANSWER, {
        questionId,
        answer
      });
      return { success: true, result: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to submit answer'
      };
    }
  },

  completeQuiz: async (categoryId, score, answers) => {
    try {
      const response = await apiClient.post(API_ENDPOINTS.COMPLETE_QUIZ, {
        categoryId,
        score,
        answers
      });
      return { success: true, result: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to complete quiz'
      };
    }
  }
};

// User API
export const userAPI = {
  getProfile: async () => {
    try {
      const response = await apiClient.get(API_ENDPOINTS.USER_PROFILE);
      return { success: true, profile: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch profile'
      };
    }
  },

  getStats: async () => {
    try {
      const response = await apiClient.get(API_ENDPOINTS.USER_STATS);
      return { success: true, stats: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch stats'
      };
    }
  }
};

// Coupons API
export const couponsAPI = {
  getCoupons: async () => {
    try {
      const response = await apiClient.get(API_ENDPOINTS.COUPONS);
      return { success: true, coupons: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch coupons'
      };
    }
  },

  redeemCoupon: async (couponId) => {
    try {
      const response = await apiClient.post(API_ENDPOINTS.REDEEM_COUPON, { couponId });
      return { success: true, result: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to redeem coupon'
      };
    }
  }
};

// Admin API
export const adminAPI = {
  getUsers: async () => {
    try {
      const response = await apiClient.get(API_ENDPOINTS.ADMIN_USERS);
      return { success: true, users: response.data.users };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch users'
      };
    }
  },

  getStats: async () => {
    try {
      const response = await apiClient.get(API_ENDPOINTS.ADMIN_STATS);
      return { success: true, stats: response.data.stats };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch stats'
      };
    }
  },

  getDashboard: async () => {
    try {
      const response = await apiClient.get('/admin/dashboard');
      return { success: true, dashboard: response.data.dashboard };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch dashboard data'
      };
    }
  },

  updateUserRole: async (userId, role) => {
    try {
      const response = await apiClient.put(`/admin/users/${userId}/role`, { role });
      return { success: true, user: response.data.user };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update user role'
      };
    }
  },

  updateUserStatus: async (userId, isActive) => {
    try {
      const response = await apiClient.put(`/admin/users/${userId}/status`, { isActive });
      return { success: true, user: response.data.user };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update user status'
      };
    }
  },

  deleteUser: async (userId) => {
    try {
      const response = await apiClient.delete(`/admin/users/${userId}`);
      return { success: true, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to delete user'
      };
    }
  }
};

export default apiClient;
