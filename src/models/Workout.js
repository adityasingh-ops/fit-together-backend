const mongoose = require('mongoose');

const workoutSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Workout title is required'],
    trim: true
  },
  type: {
    type: String,
    enum: ['cardio', 'strength', 'yoga', 'sports', 'other'],
    required: true
  },
  duration: {
    type: Number, // in minutes
    required: [true, 'Duration is required'],
    min: 1
  },
  caloriesBurned: {
    type: Number,
    default: 0,
    min: 0
  },
  exercises: [{
    name: String,
    sets: Number,
    reps: Number,
    weight: Number, // in kg
    notes: String
  }],
  notes: {
    type: String,
    default: ''
  },
  image: {
    type: String,
    default: ''
  },
  date: {
    type: Date,
    default: Date.now
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    text: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  isPublic: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
workoutSchema.index({ user: 1, date: -1 });
workoutSchema.index({ type: 1 });

module.exports = mongoose.model('Workout', workoutSchema);
