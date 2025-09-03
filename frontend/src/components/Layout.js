import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Badge } from './ui/badge';
import { Moon, Sun, LogOut, Globe, User, Trophy, Target, Shield } from 'lucide-react';

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();
  const { currentLanguage, changeLanguage, availableLanguages, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">Q2G</span>
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Quiz2Go
              </h1>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-3">
              {/* Language Selector */}
              <Select value={currentLanguage} onValueChange={changeLanguage}>
                <SelectTrigger className="w-auto min-w-[120px]">
                  <Globe className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableLanguages.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      <span className="mr-2">{lang.flag}</span>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {isDark ? (
                  <Sun className="w-5 h-5 text-amber-500" />
                ) : (
                  <Moon className="w-5 h-5 text-slate-600" />
                )}
              </Button>

              {/* User Actions */}
              {user && (
                <div className="flex items-center space-x-3">
                  {/* Admin Panel Button */}
                  {isAdmin() && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate('/admin')}
                      className="bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100 dark:bg-purple-900/20 dark:border-purple-700 dark:text-purple-300 dark:hover:bg-purple-900/40"
                    >
                      <Shield className="w-4 h-4 mr-2" />
                      Админ панель
                    </Button>
                  )}

                  {/* User Profile with Stats */}
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="ghost"
                        className="flex items-center space-x-2 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-2 rounded-lg transition-colors"
                      >
                        <div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-sm text-slate-600 dark:text-slate-300 hidden sm:block">
                          {user.firstName || user.username}
                        </span>
                        {isAdmin() && (
                          <Badge variant="secondary" className="ml-1 text-xs">
                            Admin
                          </Badge>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 p-4" align="end">
                      <div className="space-y-4">
                        {/* User Info */}
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full flex items-center justify-center">
                            <User className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                              {user.firstName || user.username}
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
                            {isAdmin() && (
                              <Badge variant="secondary" className="mt-1 text-xs">
                                Администратор
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Stats */}
                        <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
                          <h4 className="font-medium text-slate-900 dark:text-slate-100 mb-3 flex items-center">
                            <Trophy className="w-4 h-4 mr-2 text-amber-500" />
                            {t('nav.profile')} {t('common.score')}
                          </h4>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-lg text-center">
                              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                {user.completedCategories?.length || 0}
                              </div>
                              <div className="text-xs text-emerald-600 dark:text-emerald-400">
                                {t('home.completedCategories')}
                              </div>
                            </div>
                            
                            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg text-center">
                              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                {user.completedCategories?.reduce((sum, cat) => sum + cat.score, 0) || 0}
                              </div>
                              <div className="text-xs text-blue-600 dark:text-blue-400">
                                {t('quiz.totalPoints')}
                              </div>
                            </div>
                          </div>

                          {/* Average Score */}
                          {user.completedCategories?.length > 0 && (
                            <div className="mt-3 bg-amber-50 dark:bg-amber-900/20 p-3 rounded-lg text-center">
                              <div className="text-lg font-bold text-amber-600 dark:text-amber-400">
                                {Math.round(user.completedCategories.reduce((sum, cat) => sum + cat.score, 0) / user.completedCategories.length)}%
                              </div>
                              <div className="text-xs text-amber-600 dark:text-amber-400">
                                {t('quiz.averageScore')}
                              </div>
                            </div>
                          )}

                          {/* Category Progress */}
                          {user.completedCategories?.length > 0 && (
                            <div className="mt-4">
                              <h5 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                {t('quiz.categoryProgress')}
                              </h5>
                              <div className="space-y-2">
                                {user.completedCategories.map((cat, index) => (
                                  <div key={index} className="flex items-center justify-between text-sm">
                                    <span className="text-slate-600 dark:text-slate-400 capitalize">
                                      {t(`categories.${cat.categoryId}.name`)}
                                    </span>
                                    <Badge 
                                      variant={cat.score >= 70 ? "default" : cat.score >= 50 ? "secondary" : "destructive"}
                                      className="text-xs"
                                    >
                                      {cat.score}%
                                    </Badge>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {user.completedCategories?.length === 0 && (
                            <div className="text-center py-4">
                              <Target className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                              <p className="text-sm text-slate-500 dark:text-slate-400">
                                {t('quiz.noQuizzesCompleted')}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>

                  <Button
                    variant="ghost"
                    size="icon"  
                    onClick={logout}
                    className="hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600"
                  >
                    <LogOut className="w-5 h-5" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              © 2024 Quiz2Go. {t('home.subtitle')}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;