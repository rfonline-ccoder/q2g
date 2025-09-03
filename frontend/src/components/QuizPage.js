import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { getLocalizedQuestions, quizCategories, mockCoupons } from '../mock';
import { Clock, ChevronRight, Award, Gift } from 'lucide-react';

const QuizPage = ({ onComplete }) => {
  const { categoryId } = useParams(); // Получаем categoryId из URL
  const { completeCategory } = useAuth();
  const { t, currentLanguage } = useLanguage();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(30);
  const [questions, setQuestions] = useState([]);
  const [questionIds, setQuestionIds] = useState([]); // Сохраняем ID вопросов
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [coupon, setCoupon] = useState(null);

  const category = quizCategories.find(cat => cat.id === categoryId);

  // Управление вопросами: генерация при смене категории, перевод при смене языка
  useEffect(() => {
    if (!categoryId) return;

    // Если у нас нет ID вопросов (новая категория) - генерируем новые
    if (questionIds.length === 0) {
      const categoryQuestions = getLocalizedQuestions(categoryId, currentLanguage);
      const shuffled = [...categoryQuestions].sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, Math.min(20, shuffled.length));
      
      const ids = selected.map(q => q.id);
      setQuestionIds(ids);
      setQuestions(selected);
      
      // Сбрасываем состояние квиза
      setCurrentQuestionIndex(0);
      setSelectedAnswers({});
      setTimeLeft(30);
      setShowResults(false);
      setScore(0);
      setCoupon(null);
    } else {
      // Если ID есть - просто переводим вопросы
      const categoryQuestions = getLocalizedQuestions(categoryId, currentLanguage);
      const translatedQuestions = questionIds.map(id => {
        return categoryQuestions.find(q => q.id === id);
      }).filter(Boolean);
      
      if (translatedQuestions.length === questionIds.length) {
        setQuestions(translatedQuestions);
      }
    }
  }, [categoryId, currentLanguage, questionIds]);

  // Сброс questionIds при смене категории
  useEffect(() => {
    setQuestionIds([]);
  }, [categoryId]);

  // Timer logic
  useEffect(() => {
    if (showResults || questions.length === 0) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleNextQuestion();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentQuestionIndex, showResults, questions.length]);

  const handleAnswerSelect = (answerIndex) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestionIndex]: answerIndex
    });
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setTimeLeft(30);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    let correctAnswers = 0;
    questions.forEach((question, index) => {
      // Автоматически определяем правильный ответ по индексу
      const correctAnswerText = question.options[question.correctAnswer];
      const userAnswerText = selectedAnswers[index] !== undefined ? question.options[selectedAnswers[index]] : null;
      
      const isCorrect = userAnswerText === correctAnswerText;
      
      if (isCorrect) {
        correctAnswers++;
      }
    });

    const finalScore = Math.round((correctAnswers / questions.length) * 100);
    setScore(finalScore);

    // Award coupon for scores >= 50%
    if (finalScore >= 50) {
      const randomCoupon = mockCoupons[Math.floor(Math.random() * mockCoupons.length)];
      setCoupon(randomCoupon);
      // Only mark as completed if coupon was earned
      completeCategory(categoryId, finalScore);
    }

    setShowResults(true);
  };

  const formatTime = (seconds) => {
    return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="min-h-screen py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-2xl border-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-8 text-white text-center">
              <Award className="w-16 h-16 mx-auto mb-4" />
              <h2 className="text-3xl font-bold mb-2">{t('quiz.quizComplete')}</h2>
              <p className="text-emerald-100">{category?.nameKey && t(category.nameKey)}</p>
            </div>

            <CardContent className="p-8 space-y-6">
              <div className="text-center">
                <div className="text-6xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
                  {score}%
                </div>
                <p className="text-slate-600 dark:text-slate-400">
                  {t('quiz.yourScore')}: {Math.round((score / 100) * questions.length)} {t('quiz.outOf')} {questions.length}
                </p>
              </div>

              {/* Детальные результаты с правильными ответами для тестирования */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
                <h3 className="text-lg font-semibold mb-4 text-center text-slate-800 dark:text-slate-200">
                  Детальные результаты (для тестирования)
                </h3>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {questions.map((question, index) => {
                    const userAnswer = selectedAnswers[index];
                    // Автоматически определяем правильный ответ по индексу
                    const correctAnswerText = question.options[question.correctAnswer];
                    const userAnswerText = userAnswer !== undefined ? question.options[userAnswer] : 'Не отвечен';
                    const isCorrect = userAnswerText === correctAnswerText;
                    
                    return (
                      <div key={index} className={`p-3 rounded-lg border ${
                        isCorrect 
                          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                          : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                      }`}>
                        <div className="flex items-start space-x-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium ${
                            isCorrect 
                              ? 'bg-green-500 text-white' 
                              : 'bg-red-500 text-white'
                          }`}>
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">
                              {question.question}
                            </p>
                            <div className="text-xs space-y-1">
                              <p className="text-slate-600 dark:text-slate-400">
                                <span className="font-medium">Ваш ответ:</span> {userAnswerText}
                              </p>
                              <p className="text-green-600 dark:text-green-400">
                                <span className="font-medium">Правильный ответ:</span> {correctAnswerText}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {coupon && (
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/10 dark:to-orange-900/10 p-6 rounded-xl border border-amber-200 dark:border-amber-800">
                  <div className="text-center mb-4">
                    <Gift className="w-12 h-12 text-amber-600 mx-auto mb-2" />
                    <h3 className="text-xl font-bold text-amber-800 dark:text-amber-400">
                      {t('quiz.congratulations')}
                    </h3>
                    <p className="text-amber-700 dark:text-amber-300">
                      {t('quiz.earnedCoupon')}
                    </p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-amber-300 dark:border-amber-700">
                    <h4 className="font-semibold text-lg mb-3 text-center">
                      {t('quiz.couponDetails')}
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400">{t('quiz.establishmentName')}:</span>
                        <span className="font-medium">{coupon.establishmentName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400">{t('quiz.discount')}:</span>
                        <span className="font-bold text-green-600">{coupon.discount}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400">{t('quiz.location')}:</span>
                        <span className="font-medium">{coupon.location}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400">{t('quiz.validUntil')}:</span>
                        <span className="font-medium">{coupon.validUntil}</span>
                      </div>
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-600">
                        <p className="text-slate-600 dark:text-slate-400 text-xs">
                          {coupon.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!coupon && score < 50 && (
                <div className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/10 dark:to-orange-900/10 p-6 rounded-xl border border-red-200 dark:border-red-800">
                  <div className="text-center">
                    <div className="text-red-600 dark:text-red-400 mb-2">
                      <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                    </div>
                    <p className="text-red-700 dark:text-red-300 font-medium">
                      {t('quiz.tryAgain')}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex space-x-4">
                <Button
                  onClick={() => onComplete && onComplete()}
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 transition-all duration-200"
                >
                  Back to Categories
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          {/* Тестовый режим заголовок */}
          <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <div className="flex items-center justify-center space-x-2">
              <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="text-sm font-bold text-yellow-700 dark:text-yellow-300">
                ТЕСТОВЫЙ РЕЖИМ - Правильные ответы видны
              </span>
            </div>
          </div>
          
          <div className="flex items-center justify-between mb-4">
            <Badge variant="secondary" className="text-sm">
              {category?.nameKey && t(category.nameKey)}
            </Badge>
            <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
              <Clock className="w-4 h-4 text-slate-500" />
              <span className={`text-sm font-medium ${timeLeft <= 10 ? 'text-red-500' : 'text-slate-600 dark:text-slate-400'}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>
          
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
              {t('quiz.question')} {currentQuestionIndex + 1} {t('quiz.of')} {questions.length}
            </h2>
          </div>
          
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question Card */}
        <Card className="shadow-xl border-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm mb-8">
          <CardHeader>
            <CardTitle className="text-xl leading-relaxed">
              {currentQuestion.question}
            </CardTitle>
            
            {/* Показываем правильный ответ для тестирования */}
            <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-green-700 dark:text-green-300">
                  Правильный ответ: <span className="font-bold">{currentQuestion.options[currentQuestion.correctAnswer]}</span>
                </span>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  className={`w-full p-4 text-left rounded-xl border-2 transition-all duration-200 hover:shadow-md ${
                    selectedAnswers[currentQuestionIndex] === index
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center text-sm font-medium ${
                        selectedAnswers[currentQuestionIndex] === index
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}>
                        {String.fromCharCode(65 + index)}
                      </div>
                      <span className="flex-1">{option}</span>
                    </div>
                    
                    {/* Показываем индикатор правильного ответа для тестирования */}
                    {index === currentQuestion.correctAnswer && (
                      <div className="flex items-center space-x-2 text-green-600 dark:text-green-400">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span className="text-xs font-medium">Правильно</span>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Next Button */}
        <div className="flex justify-center">
          <Button
            onClick={handleNextQuestion}
            disabled={selectedAnswers[currentQuestionIndex] === undefined}
            className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {currentQuestionIndex === questions.length - 1 ? (
              <>
                {t('quiz.finish')}
                <Award className="w-4 h-4 ml-2" />
              </>
            ) : (
              <>
                {t('quiz.nextQuestion')}
                <ChevronRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default QuizPage;