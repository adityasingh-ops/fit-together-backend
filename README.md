# 🏋️ FitTogether - Social Fitness Tracking App

## 📌 Project Overview
**FitTogether** is a Full-Stack Mobile Application that combines fitness tracking with social features, enabling users to log workouts, join challenges, and connect with a fitness community.

## 💡 Problem Statement
Most fitness apps lack social engagement and community motivation. FitTogether solves this by combining personal fitness tracking with social features and competitive challenges to keep users motivated and accountable.

## 🛠 Tech Stack

### Frontend (Mobile App)
- **Framework**: React Native (Expo)
- **Routing**: Expo Router (File-based routing)
- **Styling**: twrnc (Tailwind CSS for React Native)
- **State Management**: Zustand
- **HTTP Client**: Axios
- **UI Components**: React Native, Expo Linear Gradient, Ionicons

### Backend (Server)
- **Runtime**: Node.js
- **Framework**: Express.js (JavaScript)
- **Database**: MongoDB (Mongoose ODM)
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.IO
- **File Upload**: Multer
- **Security**: bcryptjs, CORS

### Database Schema
- **User** - User profiles with fitness goals
- **Workout** - Individual workout logs
- **Challenge** - Fitness challenges with leaderboards
- **Post** - Social feed posts
- Comments & Likes - Social interactions

## ✨ Features Implemented

### Core Features
✅ **User Authentication**
- Registration with fitness profile setup
- JWT-based secure login
- Password encryption with bcrypt

✅ **Workout Tracking**
- Log workouts (Cardio, Strength, Yoga, Sports)
- Track duration, calories burned, and exercises
- View workout history
- Edit and delete workouts

✅ **Challenges & Leaderboards**
- Create and join fitness challenges
- Real-time leaderboard updates (Socket.IO)
- Track progress automatically
- Challenge types: Duration, Calories, Workout Count

✅ **Social Features**
- Follow/unfollow users
- Social activity feed
- Like and comment on workouts
- Share achievements

✅ **Dashboard & Analytics**
- Weekly workout statistics
- Calories burned tracking
- Workout type breakdown
- Progress visualization

✅ **Profile Management**
- User profiles with fitness info
- Goal and level tracking
- View personal statistics

## 🚀 How to Run the Project

### Prerequisites
- Node.js (v16 or higher)
- MongoDB installed and running
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator / Android Emulator / Physical device

### Backend Setup

1. **Navigate to backend directory**
```bash
cd fit-together-backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Create .env file**
```bash
cp .env.example .env
```

4. **Configure environment variables**
Edit `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fittogether
JWT_SECRET=your_super_secret_jwt_key_change_this
NODE_ENV=development
```

5. **Start MongoDB**
```bash
# macOS/Linux
mongod

# Or if using MongoDB as a service
brew services start mongodb-community
```

6. **Run the server**
```bash
npm start
```

Server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to app directory**
```bash
cd fit-together-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Update API URL** (if needed)
Edit `src/utils/constants.ts`:
```typescript
export const API_URL = 'http://localhost:5000/api';
```

For physical device, use your computer's IP:
```typescript
export const API_URL = 'http://192.168.x.x:5000/api';
```

4. **Start Expo**
```bash
npx expo start
```

5. **Run on device**
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on physical device

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/register      - Register new user
POST   /api/auth/login         - Login user
GET    /api/auth/me            - Get current user
PUT    /api/auth/profile       - Update profile
```

### Workouts
```
POST   /api/workouts           - Create workout
GET    /api/workouts           - Get user workouts
GET    /api/workouts/:id       - Get workout by ID
PUT    /api/workouts/:id       - Update workout
DELETE /api/workouts/:id       - Delete workout
POST   /api/workouts/:id/like  - Like/unlike workout
POST   /api/workouts/:id/comment - Add comment
GET    /api/workouts/stats     - Get workout statistics
```

### Challenges
```
POST   /api/challenges         - Create challenge
GET    /api/challenges         - Get all challenges
GET    /api/challenges/:id     - Get challenge details
POST   /api/challenges/:id/join - Join challenge
POST   /api/challenges/:id/update-progress - Update progress
GET    /api/challenges/:id/leaderboard - Get leaderboard
```

### Social
```
GET    /api/social/feed        - Get social feed
POST   /api/social/follow/:userId - Follow/unfollow user
GET    /api/social/users/search - Search users
GET    /api/social/users/:userId - Get user profile
POST   /api/social/posts       - Create post
POST   /api/social/posts/:id/like - Like post
POST   /api/social/posts/:id/comment - Comment on post
```

## 🎯 Future Enhancements
- 📊 Advanced analytics and charts
- 🏆 Achievement badges system
- 📸 Workout photos/videos
- 📅 Workout calendar and scheduling
- 💬 Direct messaging
- 🔔 Push notifications
- 🌍 Location-based gym finder
- 📈 AI-powered workout recommendations
- 🎵 Spotify integration for workout music

## 📱 Screenshots
*(Add screenshots here after running the app)*

## 👨‍💻 Development
- Clean code architecture
- Modular component structure
- RESTful API design
- JWT authentication
- Real-time Socket.IO integration
- Error handling and validation
- Responsive UI with twrnc

## 📝 Notes
- Backend runs on port 5000 by default
- Frontend uses Expo Router for navigation
- All dates are stored in ISO format
- File uploads stored in `/uploads` directory
- Socket.IO enabled for real-time features

## 🐛 Known Issues
- None currently

## 📄 License
MIT License

---

**Built with ❤️ for React Native Mobile App Development Course**
