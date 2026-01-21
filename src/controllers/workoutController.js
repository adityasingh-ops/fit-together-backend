const Workout = require('../models/Workout');
const User = require('../models/User');

// @desc    Create new workout
// @route   POST /api/workouts
// @access  Private
const createWorkout = async (req, res) => {
  try {
    const { title, type, duration, caloriesBurned, exercises, notes, date, isPublic } = req.body;

    const workout = await Workout.create({
      user: req.user._id,
      title,
      type,
      duration,
      caloriesBurned: caloriesBurned || 0,
      exercises: exercises || [],
      notes: notes || '',
      date: date || Date.now(),
      image: req.file ? `/uploads/workouts/${req.file.filename}` : '',
      isPublic: isPublic !== undefined ? isPublic : true
    });

    // Update user stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: {
        totalWorkouts: 1,
        totalCaloriesBurned: caloriesBurned || 0
      }
    });

    const populatedWorkout = await Workout.findById(workout._id)
      .populate('user', 'name profilePicture');

    res.status(201).json(populatedWorkout);
  } catch (error) {
    console.error('Create workout error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's workouts
// @route   GET /api/workouts
// @access  Private
const getMyWorkouts = async (req, res) => {
  try {
    const { startDate, endDate, type } = req.query;
    
    let query = { user: req.user._id };

    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    if (type) {
      query.type = type;
    }

    const workouts = await Workout.find(query)
      .populate('user', 'name profilePicture')
      .sort({ date: -1 });

    res.json(workouts);
  } catch (error) {
    console.error('Get workouts error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get workout by ID
// @route   GET /api/workouts/:id
// @access  Private
const getWorkoutById = async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id)
      .populate('user', 'name profilePicture')
      .populate('comments.user', 'name profilePicture');

    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }

    res.json(workout);
  } catch (error) {
    console.error('Get workout error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update workout
// @route   PUT /api/workouts/:id
// @access  Private
const updateWorkout = async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);

    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }

    // Check ownership
    if (workout.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this workout' });
    }

    const { title, type, duration, caloriesBurned, exercises, notes, isPublic } = req.body;

    workout.title = title || workout.title;
    workout.type = type || workout.type;
    workout.duration = duration || workout.duration;
    workout.caloriesBurned = caloriesBurned !== undefined ? caloriesBurned : workout.caloriesBurned;
    workout.exercises = exercises || workout.exercises;
    workout.notes = notes !== undefined ? notes : workout.notes;
    workout.isPublic = isPublic !== undefined ? isPublic : workout.isPublic;

    const updatedWorkout = await workout.save();
    
    res.json(updatedWorkout);
  } catch (error) {
    console.error('Update workout error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete workout
// @route   DELETE /api/workouts/:id
// @access  Private
const deleteWorkout = async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);

    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }

    // Check ownership
    if (workout.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this workout' });
    }

    await workout.deleteOne();

    // Update user stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: {
        totalWorkouts: -1,
        totalCaloriesBurned: -workout.caloriesBurned
      }
    });

    res.json({ message: 'Workout deleted successfully' });
  } catch (error) {
    console.error('Delete workout error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Like/Unlike workout
// @route   POST /api/workouts/:id/like
// @access  Private
const likeWorkout = async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);

    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }

    const alreadyLiked = workout.likes.includes(req.user._id);

    if (alreadyLiked) {
      workout.likes = workout.likes.filter(id => id.toString() !== req.user._id.toString());
    } else {
      workout.likes.push(req.user._id);
    }

    await workout.save();

    res.json({ likes: workout.likes.length, liked: !alreadyLiked });
  } catch (error) {
    console.error('Like workout error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add comment to workout
// @route   POST /api/workouts/:id/comment
// @access  Private
const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const workout = await Workout.findById(req.params.id);

    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }

    const comment = {
      user: req.user._id,
      text,
      createdAt: Date.now()
    };

    workout.comments.push(comment);
    await workout.save();

    const populatedWorkout = await Workout.findById(workout._id)
      .populate('comments.user', 'name profilePicture');

    res.json(populatedWorkout.comments);
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get workout statistics
// @route   GET /api/workouts/stats
// @access  Private
const getWorkoutStats = async (req, res) => {
  try {
    const { period } = req.query; // week, month, year
    
    let startDate = new Date();
    if (period === 'week') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(startDate.getMonth() - 1);
    } else if (period === 'year') {
      startDate.setFullYear(startDate.getFullYear() - 1);
    }

    const workouts = await Workout.find({
      user: req.user._id,
      date: { $gte: startDate }
    });

    // Calculate stats
    const totalWorkouts = workouts.length;
    const totalDuration = workouts.reduce((sum, w) => sum + w.duration, 0);
    const totalCalories = workouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
    
    // Group by type
    const byType = workouts.reduce((acc, w) => {
      acc[w.type] = (acc[w.type] || 0) + 1;
      return acc;
    }, {});

    // Group by date for chart data
    const byDate = workouts.reduce((acc, w) => {
      const date = w.date.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { count: 0, duration: 0, calories: 0 };
      }
      acc[date].count++;
      acc[date].duration += w.duration;
      acc[date].calories += w.caloriesBurned;
      return acc;
    }, {});

    res.json({
      totalWorkouts,
      totalDuration,
      totalCalories,
      averageDuration: totalWorkouts > 0 ? Math.round(totalDuration / totalWorkouts) : 0,
      byType,
      byDate
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createWorkout,
  getMyWorkouts,
  getWorkoutById,
  updateWorkout,
  deleteWorkout,
  likeWorkout,
  addComment,
  getWorkoutStats
};
