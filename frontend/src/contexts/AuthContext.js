import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Проверяем сессию при загрузке
    const checkSession = async () => {
      console.log('🔍 AuthContext: checkSession started');
      try {
        const session = localStorage.getItem('quiz2go_session');
        const token = localStorage.getItem('quiz2go_token');
        console.log('🔍 AuthContext: session from localStorage =', session ? 'EXISTS' : 'MISSING');
        console.log('🔍 AuthContext: token from localStorage =', token ? 'EXISTS' : 'MISSING');
        
        if (session && token) {
          const userData = JSON.parse(session);
          console.log('🔍 AuthContext: parsed userData =', userData);
          setUser(userData);
          console.log('🔍 AuthContext: user set to state');
        } else {
          console.log('🔍 AuthContext: no session or token found in localStorage');
          // Очищаем localStorage если что-то отсутствует
          if (session) localStorage.removeItem('quiz2go_session');
          if (token) localStorage.removeItem('quiz2go_token');
        }
      } catch (error) {
        console.error('❌ AuthContext: Error checking session:', error);
        localStorage.removeItem('quiz2go_session');
        localStorage.removeItem('quiz2go_token');
      } finally {
        setLoading(false);
        console.log('🔍 AuthContext: checkSession completed, loading set to false');
      }
    };

    checkSession();
  }, []);

  const login = async (email, password) => {
    console.log('🔍 AuthContext: login started with email =', email);
    try {
      const result = await authAPI.login(email, password);
      console.log('🔍 AuthContext: login API result =', result);
      
      if (result.success) {
        console.log('🔍 AuthContext: login successful, setting user =', result.user);
        setUser(result.user);
        
        // Сохраняем сессию в localStorage
        localStorage.setItem('quiz2go_session', JSON.stringify(result.user));
        console.log('🔍 AuthContext: session saved to localStorage');
      }
      return result;
    } catch (error) {
      console.error('❌ AuthContext: Login error:', error);
      return { success: false, error: 'Network error occurred' };
    }
  };

  const register = async (email, password, name) => {
    console.log('🔍 AuthContext: register started with email =', email, 'name =', name);
    try {
      const result = await authAPI.register(email, password, name);
      console.log('🔍 AuthContext: register API result =', result);
      
      if (result.success) {
        console.log('🔍 AuthContext: register successful, setting user =', result.user);
        setUser(result.user);
        
        // Сохраняем сессию в localStorage
        localStorage.setItem('quiz2go_session', JSON.stringify(result.user));
        console.log('🔍 AuthContext: session saved to localStorage');
      }
      return result;
    } catch (error) {
      console.error('❌ AuthContext: Registration error:', error);
      return { success: false, error: 'Network error occurred' };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
    }
  };

  const completeCategory = async (categoryId, score) => {
    try {
      // Здесь можно добавить вызов API для завершения категории
      // const result = await quizAPI.completeQuiz(categoryId, score);
      
      // Пока обновляем локально
      if (user) {
        const updatedUser = {
          ...user,
          completedCategories: [
            ...(user.completedCategories || []),
            {
              categoryId,
              score,
              completedAt: new Date().toISOString()
            }
          ]
        };
        setUser(updatedUser);
        localStorage.setItem('quiz2go_session', JSON.stringify(updatedUser));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Complete category error:', error);
      return false;
    }
  };

  // Проверка прав администратора
  const isAdmin = () => {
    return user && user.role === 'admin';
  };

  // Проверка прав модератора
  const isModerator = () => {
    return user && (user.role === 'moderator' || user.role === 'admin');
  };

  const value = {
    user,
    login,
    register,
    logout,
    completeCategory,
    loading,
    isAdmin,
    isModerator
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};