require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/database');

// Import routes
const authRoutes = require('./routes/authRoutes');
const workoutRoutes = require('./routes/workoutRoutes');
const socialRoutes = require('./routes/socialRoutes');
const challengeRoutes = require('./routes/challengeRoutes');

// Initialize express app
const app = express();
const server = http.createServer(app);

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (uploads)
app.use('/uploads', express.static('uploads'));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/challenges', challengeRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: '🏋️ FitTogether API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      auth: '/api/auth',
      workouts: '/api/workouts',
      social: '/api/social',
      challenges: '/api/challenges'
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('📱 User connected:', socket.id);

  // Join challenge room
  socket.on('join_challenge', (challengeId) => {
    socket.join(`challenge_${challengeId}`);
    console.log(`User ${socket.id} joined challenge ${challengeId}`);
  });

  // Leave challenge room
  socket.on('leave_challenge', (challengeId) => {
    socket.leave(`challenge_${challengeId}`);
    console.log(`User ${socket.id} left challenge ${challengeId}`);
  });

  // Broadcast challenge update
  socket.on('challenge_progress_update', (data) => {
    io.to(`challenge_${data.challengeId}`).emit('leaderboard_update', data);
  });

  // Workout posted
  socket.on('workout_posted', (data) => {
    socket.broadcast.emit('new_workout', data);
  });

  // Achievement unlocked
  socket.on('achievement_unlocked', (data) => {
    socket.broadcast.emit('new_achievement', data);
  });

  socket.on('disconnect', () => {
    console.log('📴 User disconnected:', socket.id);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log('');
  console.log('🚀 ====================================');
  console.log(`🏋️  FitTogether API Server Running`);
  console.log(`📡 Port: ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`⚡ Socket.IO: Enabled`);
  console.log('🚀 ====================================');
  console.log('');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});

module.exports = { app, io };
