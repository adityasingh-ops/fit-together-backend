const express = require('express');
const router = express.Router();
const {
  createWorkout,
  getMyWorkouts,
  getWorkoutById,
  updateWorkout,
  deleteWorkout,
  likeWorkout,
  addComment,
  getWorkoutStats
} = require('../controllers/workoutController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.route('/')
  .post(protect, upload.single('workoutImage'), createWorkout)
  .get(protect, getMyWorkouts);

router.get('/stats', protect, getWorkoutStats);

router.route('/:id')
  .get(protect, getWorkoutById)
  .put(protect, updateWorkout)
  .delete(protect, deleteWorkout);

router.post('/:id/like', protect, likeWorkout);
router.post('/:id/comment', protect, addComment);

module.exports = router;
