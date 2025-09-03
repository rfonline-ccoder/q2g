# Quiz2Go - Backend Implementation Contracts

## Overview
Quiz2Go is a multilingual quiz application about Slovenia with user authentication, category-based quizzes, scoring system, and discount coupons. The frontend is complete with mock data - this document outlines the backend API requirements.

## Current Frontend Mock Data Implementation
- **Authentication**: Stored in localStorage with 30-day session expiry
- **Quiz Questions**: 20 questions per category, fully localized in 7 languages
- **Categories**: 6 quiz categories (History, Geography, Culture, Food, Cities, Sports)
- **Scoring**: Percentage-based scoring with coupon rewards for 50%+ scores
- **Localization**: 7 languages supported (EN, RU, SL, DE, IT, FR, UK) with full question translations
- **Retake Logic**: Categories can be retaken if score < 50%, only successful attempts mark category as completed

## API Contracts

### 1. Authentication Endpoints

#### POST `/api/auth/register`
```json
Request:
{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name"
}

Response:
{
  "success": true,
  "user": {
    "id": "user_id",
    "email": "user@example.com", 
    "name": "User Name",
    "completedCategories": [],
    "createdAt": "2024-01-01T00:00:00Z"
  },
  "token": "jwt_token",
  "expiresAt": "2024-01-31T00:00:00Z"
}
```

#### POST `/api/auth/login`
```json
Request:
{
  "email": "user@example.com",
  "password": "password123"
}

Response: Same as register
```

#### POST `/api/auth/refresh`
```json
Request:
{
  "token": "current_jwt_token"
}

Response: Same as login with new token
```

#### POST `/api/auth/logout`
```json
Request: Authorization header with JWT
Response: { "success": true }
```

### 2. Quiz Categories Endpoints

#### GET `/api/categories`
```json
Response:
{
  "categories": [
    {
      "id": "history",
      "nameKey": "categories.history.name",
      "descriptionKey": "categories.history.description",
      "icon": "BookOpen",
      "color": "from-amber-500 to-orange-600",
      "totalQuestions": 250,
      "isCompleted": false
    }
  ]
}
```

### 3. Quiz Questions Endpoints

#### GET `/api/quiz/{categoryId}/questions`
```json
Request: Authorization header + categoryId parameter

Response:
{
  "questions": [
    {
      "id": "q1",
      "question": "When did Slovenia declare independence?",
      "options": ["1991", "1992", "1990", "1993"],
      "correctAnswer": 0,
      "image": "https://example.com/image.jpg" // optional
    }
  ],
  "sessionId": "unique_session_id"
}
```

#### POST `/api/quiz/{categoryId}/submit`
```json
Request:
{
  "sessionId": "unique_session_id",
  "answers": [
    { "questionId": "q1", "selectedAnswer": 0 },
    { "questionId": "q2", "selectedAnswer": 2 }
  ]
}

Response:
{
  "score": {
    "percentage": 85,
    "correct": 17,
    "total": 20
  },
  "coupon": {
    "id": "coupon_id",
    "establishmentName": "Restaurant Gostilna As",
    "discount": 20,
    "location": "Ljubljana",
    "type": "restaurant",
    "validUntil": "2024-12-31",
    "description": "Fine dining in Ljubljana city center",
    "code": "QUIZ20OFF"
  } // only if score >= 70%
}
```

### 4. User Progress Endpoints

#### GET `/api/user/progress`
```json
Response:
{
  "completedCategories": [
    {
      "categoryId": "history",
      "score": 85,
      "completedAt": "2024-01-15T10:30:00Z",
      "couponAwarded": true
    }
  ]
}
```

#### GET `/api/user/coupons`
```json
Response:
{
  "coupons": [
    {
      "id": "coupon_id",
      "establishmentName": "Restaurant Gostilna As",
      "discount": 20,
      "location": "Ljubljana",
      "type": "restaurant",
      "validUntil": "2024-12-31",
      "description": "Fine dining in Ljubljana city center",
      "code": "QUIZ20OFF",
      "earnedAt": "2024-01-15T10:30:00Z",
      "isUsed": false
    }
  ]
}
```

## Database Schema Requirements

### Users Collection/Table
```javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (hashed),
  name: String,
  createdAt: Date,
  lastLoginAt: Date,
  completedCategories: [
    {
      categoryId: String,
      score: Number,
      completedAt: Date,
      sessionId: String
    }
  ]
}
```

### Questions Collection/Table
```javascript
{
  _id: ObjectId,
  categoryId: String,
  question: String,
  options: [String], // 4 options
  correctAnswer: Number, // 0-3 index
  image: String (optional),
  difficulty: String, // easy, medium, hard
  createdAt: Date
}
```

### Quiz Sessions Collection/Table
```javascript
{
  _id: ObjectId,
  sessionId: String (unique),
  userId: ObjectId,
  categoryId: String,
  questions: [ObjectId], // 20 random question IDs
  startedAt: Date,
  completedAt: Date (optional),
  answers: [
    {
      questionId: ObjectId,
      selectedAnswer: Number,
      isCorrect: Boolean
    }
  ]
}
```

### Coupons Collection/Table
```javascript
{
  _id: ObjectId,
  establishmentName: String,
  discount: Number, // percentage
  location: String,
  type: String, // restaurant, hotel, activity
  description: String,
  validUntil: Date,
  code: String (unique),
  isActive: Boolean
}
```

### User Coupons Collection/Table
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  couponId: ObjectId,
  earnedAt: Date,
  usedAt: Date (optional),
  quizSessionId: String
}
```

## Business Logic Requirements

### Quiz Generation Logic
1. Each category has exactly 20 questions available
2. For each quiz session, all 20 questions are used in random order
3. Questions should be shuffled and options randomized
4. Questions and answers must be localized based on user's selected language

### Scoring System
1. Calculate percentage: (correct_answers / total_questions) * 100
2. Award coupon for scores >= 50% (changed from 70%)
3. Each category can be retaken if score < 50% (only successful attempts mark category as completed)
4. Track completion time (though not currently used in frontend)

### Coupon System
1. Random coupon selection from available pool
2. Each coupon should have a unique code
3. Track coupon usage (ready for future features)
4. Validate coupon expiry dates

### Security Requirements
1. JWT token authentication with 30-day expiry
2. Password hashing (bcrypt recommended)
3. Rate limiting on quiz attempts
4. Validate user can't retake completed categories
5. Validate quiz session integrity

## Frontend Integration Points

### Mock Data Replacement
The following files contain mock data that will be replaced with API calls:
- `/src/mock.js` - All mock functions will be replaced with API calls
- `/src/contexts/AuthContext.js` - Replace mock auth with real API calls
- Components will use actual API endpoints instead of mock data

### Authentication Flow
1. Replace `mockAuth.login()` with API call to `/api/auth/login`
2. Replace `mockAuth.register()` with API call to `/api/auth/register`
3. Store JWT token in localStorage with expiry
4. Add token to all authenticated API requests

### Quiz Flow Integration
1. Replace category data loading with `/api/categories`
2. Replace question generation with `/api/quiz/{categoryId}/questions`
3. Replace scoring with `/api/quiz/{categoryId}/submit`
4. Update user progress display with `/api/user/progress`

## Deployment Notes
- Backend should run on port 8001 (supervisor configured)
- All routes must be prefixed with `/api` for Kubernetes ingress
- MongoDB URL is pre-configured in backend/.env
- Frontend API calls use REACT_APP_BACKEND_URL from frontend/.env

## Additional Features for Future Enhancement
1. Admin panel for question management
2. Question reporting system
3. Leaderboards
4. Quiz timing features
5. Question difficulty progression
6. Coupon usage tracking and validation
7. Email notifications for coupons
8. Social sharing of achievements