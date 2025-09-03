import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { quizCategories } from '../mock';
import { CheckCircle, Lock } from 'lucide-react';
import * as LucideIcons from 'lucide-react';

const HomePage = ({ onStartQuiz }) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const isCompleted = (categoryId) => {
    return user?.completedCategories?.some(cat => cat.categoryId === categoryId);
  };

  const getIcon = (iconName) => {
    const Icon = LucideIcons[iconName];
    return Icon ? <Icon className="w-6 h-6" /> : <LucideIcons.HelpCircle className="w-6 h-6" />;
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-600/10 dark:from-emerald-500/5 dark:to-teal-600/5"></div>
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center space-x-2 bg-emerald-100 dark:bg-emerald-900/20 px-4 py-2 rounded-full mb-6">
            <span className="text-emerald-600 dark:text-emerald-400 text-sm font-medium">
              🇸🇮 {t('home.subtitle')}
            </span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 bg-clip-text text-transparent">
              {t('home.welcome')}
            </span>
          </h1>
          
          <p className="text-xl text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto leading-relaxed">
            {t('home.selectCategory')}
          </p>

          {user?.completedCategories?.length > 0 && (
            <div className="inline-flex items-center space-x-2 bg-green-100 dark:bg-green-900/20 px-4 py-2 rounded-full">
              <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span className="text-green-600 dark:text-green-400 text-sm font-medium">
                {t('home.completedCategories')}: {user.completedCategories.length}/6
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Categories Grid */}
      <section className="px-4 pb-20">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizCategories.map((category) => {
              const completed = isCompleted(category.id);
              const Icon = getIcon(category.icon);
              
              return (
                <Card 
                  key={category.id}
                  className={`group relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-0 ${
                    completed 
                      ? 'bg-green-50 dark:bg-green-900/10 ring-2 ring-green-200 dark:ring-green-800' 
                      : 'bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-900'
                  } backdrop-blur-sm`}
                >
                  {/* Background Gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-5 group-hover:opacity-10 transition-opacity`}></div>
                  
                  <CardHeader className="relative">
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${category.color} shadow-lg`}>
                        <div className="text-white">
                          {Icon}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {completed && (
                          <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                        )}
                        <Badge variant="secondary" className="text-xs">
                          {category.questions} {t('common.questions')}
                        </Badge>
                      </div>
                    </div>
                    
                    <CardTitle className="text-xl group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      {t(category.nameKey)}
                    </CardTitle>
                    
                    <CardDescription className="text-slate-600 dark:text-slate-400">
                      {t(category.descriptionKey)}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="relative pt-0">
                    <Button
                      onClick={() => onStartQuiz(category.id)}
                      disabled={completed}
                      className={`w-full transition-all duration-200 ${
                        completed
                          ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 cursor-not-allowed'
                          : `bg-gradient-to-r ${category.color} hover:shadow-lg transform hover:-translate-y-0.5 text-white`
                      }`}
                    >
                      {completed ? (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          {t('common.completed')}
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4 mr-2" />
                          {t('common.startQuiz')}
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;