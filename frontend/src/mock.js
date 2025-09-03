// Mock data for Quiz2Go application

export const mockUsers = [
  {
    id: '1',
    email: 'test@test.com',
    password: 'password',
    name: 'Test User',
    completedCategories: [],
    sessionExpiry: null
  }
];

export const quizCategories = [
  {
    id: 'history',
    nameKey: 'categories.history.name',
    descriptionKey: 'categories.history.description',
    icon: 'BookOpen',
    color: 'from-amber-500 to-orange-600',
    questions: 20
  },
  {
    id: 'geography',
    nameKey: 'categories.geography.name', 
    descriptionKey: 'categories.geography.description',
    icon: 'Mountain',
    color: 'from-emerald-500 to-teal-600',
    questions: 20
  },
  {
    id: 'culture',
    nameKey: 'categories.culture.name',
    descriptionKey: 'categories.culture.description', 
    icon: 'Palette',
    color: 'from-rose-500 to-pink-600',
    questions: 20
  },
  {
    id: 'food',
    nameKey: 'categories.food.name',
    descriptionKey: 'categories.food.description',
    icon: 'ChefHat',
    color: 'from-violet-500 to-purple-600',
    questions: 20
  },
  {
    id: 'cities',
    nameKey: 'categories.cities.name',
    descriptionKey: 'categories.cities.description',
    icon: 'Building2',
    color: 'from-blue-500 to-indigo-600',
    questions: 20
  },
  {
    id: 'sports',
    nameKey: 'categories.sports.name',
    descriptionKey: 'categories.sports.description',
    icon: 'Trophy',
    color: 'from-green-500 to-emerald-600', 
    questions: 20
  }
];

// Import localized questions
import { questionsTranslations } from './i18n/questions';

// Mock function to get questions based on language
export const getLocalizedQuestions = (categoryId, language = 'en') => {
  const categoryQuestions = questionsTranslations[language]?.[categoryId] || questionsTranslations.en[categoryId];
  return categoryQuestions || [];
};

export const mockCoupons = [
  {
    id: 'c1',
    establishmentName: 'Restaurant Gostilna As',
    discount: 20,
    location: 'Ljubljana',
    type: 'restaurant',
    validUntil: '2024-12-31',
    description: 'Fine dining in Ljubljana city center'
  },
  {
    id: 'c2', 
    establishmentName: 'Hotel Triglav',
    discount: 15,
    location: 'Bled',
    type: 'hotel',
    validUntil: '2024-12-31',
    description: 'Luxury hotel with lake view'
  },
  {
    id: 'c3',
    establishmentName: 'Adventure Park',
    discount: 10,
    location: 'Kranjska Gora',
    type: 'activity',
    validUntil: '2024-12-31',
    description: 'Outdoor adventure activities'
  }
];

// Mock authentication functions
export const mockAuth = {
  login: (email, password) => {
    const user = mockUsers.find(u => u.email === email && u.password === password);
    if (user) {
      const sessionExpiry = new Date();
      sessionExpiry.setDate(sessionExpiry.getDate() + 30);
      const session = {
        ...user,
        sessionExpiry: sessionExpiry.toISOString()
      };
      localStorage.setItem('quiz2go_session', JSON.stringify(session));
      return { success: true, user: session };
    }
    return { success: false, error: 'Invalid credentials' };
  },

  register: (email, password, name) => {
    const existingUser = mockUsers.find(u => u.email === email);
    if (existingUser) {
      return { success: false, error: 'User already exists' };
    }
    
    const newUser = {
      id: Date.now().toString(),
      email,
      password,
      name,
      completedCategories: [],
      sessionExpiry: null
    };
    
    mockUsers.push(newUser);
    const sessionExpiry = new Date();
    sessionExpiry.setDate(sessionExpiry.getDate() + 30);
    const session = {
      ...newUser,
      sessionExpiry: sessionExpiry.toISOString()
    };
    localStorage.setItem('quiz2go_session', JSON.stringify(session));
    return { success: true, user: session };
  },

  logout: () => {
    localStorage.removeItem('quiz2go_session');
  },

  getSession: () => {
    const session = localStorage.getItem('quiz2go_session');
    if (session) {
      const parsedSession = JSON.parse(session);
      const now = new Date();
      const expiry = new Date(parsedSession.sessionExpiry);
      if (now < expiry) {
        return parsedSession;
      } else {
        localStorage.removeItem('quiz2go_session');
      }
    }
    return null;
  },

  completeCategory: (categoryId, score) => {
    const session = mockAuth.getSession();
    if (session) {
      session.completedCategories.push({
        categoryId,
        score,
        completedAt: new Date().toISOString()
      });
      localStorage.setItem('quiz2go_session', JSON.stringify(session));
      return true;
    }
    return false;
  }
};