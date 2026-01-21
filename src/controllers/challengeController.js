const Challenge = require('../models/Challenge');
const Workout = require('../models/Workout');

// @desc    Create new challenge
// @route   POST /api/challenges
// @access  Private
const createChallenge = async (req, res) => {
  try {
    const { title, description, type, goal, unit, startDate, endDate, prize } = req.body;

    const challenge = await Challenge.create({
      title,
      description,
      creator: req.user._id,
      type,
      goal,
      unit,
      startDate,
      endDate,
      prize: prize || '',
      participants: [{
        user: req.user._id,
        progress: 0
      }]
    });

    const populatedChallenge = await Challenge.findById(challenge._id)
      .populate('creator', 'name profilePicture')
      .populate('participants.user', 'name profilePicture');

    res.status(201).json(populatedChallenge);
  } catch (error) {
    console.error('Create challenge error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all active challenges
// @route   GET /api/challenges
// @access  Private
const getChallenges = async (req, res) => {
  try {
    const challenges = await Challenge.find({
      isActive: true,
      endDate: { $gte: new Date() }
    })
      .populate('creator', 'name profilePicture')
      .populate('participants.user', 'name profilePicture level')
      .sort({ createdAt: -1 });

    res.json(challenges);
  } catch (error) {
    console.error('Get challenges error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get challenge by ID
// @route   GET /api/challenges/:id
// @access  Private
const getChallengeById = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id)
      .populate('creator', 'name profilePicture bio')
      .populate('participants.user', 'name profilePicture level totalWorkouts');

    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found' });
    }

    // Sort participants by progress
    challenge.participants.sort((a, b) => b.progress - a.progress);

    res.json(challenge);
  } catch (error) {
    console.error('Get challenge error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Join challenge
// @route   POST /api/challenges/:id/join
// @access  Private
const joinChallenge = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found' });
    }

    if (!challenge.isActive) {
      return res.status(400).json({ message: 'Challenge is not active' });
    }

    if (new Date() > challenge.endDate) {
      return res.status(400).json({ message: 'Challenge has ended' });
    }

    const alreadyJoined = challenge.participants.some(
      p => p.user.toString() === req.user._id.toString()
    );

    if (alreadyJoined) {
      return res.status(400).json({ message: 'Already joined this challenge' });
    }

    challenge.participants.push({
      user: req.user._id,
      progress: 0
    });

    await challenge.save();

    const populatedChallenge = await Challenge.findById(challenge._id)
      .populate('creator', 'name profilePicture')
      .populate('participants.user', 'name profilePicture');

    res.json(populatedChallenge);
  } catch (error) {
    console.error('Join challenge error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update challenge progress (auto-calculated from workouts)
// @route   POST /api/challenges/:id/update-progress
// @access  Private
const updateChallengeProgress = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found' });
    }

    const participant = challenge.participants.find(
      p => p.user.toString() === req.user._id.toString()
    );

    if (!participant) {
      return res.status(400).json({ message: 'Not a participant of this challenge' });
    }

    // Calculate progress based on challenge type
    const workouts = await Workout.find({
      user: req.user._id,
      date: {
        $gte: challenge.startDate,
        $lte: challenge.endDate
      }
    });

    let progress = 0;

    switch (challenge.type) {
      case 'duration':
        progress = workouts.reduce((sum, w) => sum + w.duration, 0);
        break;
      case 'calories':
        progress = workouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
        break;
      case 'workouts_count':
        progress = workouts.length;
        break;
      default:
        progress = 0;
    }

    participant.progress = progress;
    
    // Check if goal is completed
    if (progress >= challenge.goal) {
      participant.completed = true;
    }

    await challenge.save();

    res.json({
      progress,
      goal: challenge.goal,
      completed: participant.completed,
      percentage: Math.min((progress / challenge.goal) * 100, 100)
    });
  } catch (error) {
    console.error('Update challenge progress error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get challenge leaderboard
// @route   GET /api/challenges/:id/leaderboard
// @access  Private
const getChallengeLeaderboard = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id)
      .populate('participants.user', 'name profilePicture level totalWorkouts');

    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found' });
    }

    // Sort by progress (descending)
    const leaderboard = challenge.participants
      .map(p => ({
        user: p.user,
        progress: p.progress,
        completed: p.completed,
        percentage: Math.min((p.progress / challenge.goal) * 100, 100),
        joinedAt: p.joinedAt
      }))
      .sort((a, b) => b.progress - a.progress);

    res.json({
      challenge: {
        title: challenge.title,
        type: challenge.type,
        goal: challenge.goal,
        unit: challenge.unit,
        endDate: challenge.endDate
      },
      leaderboard
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createChallenge,
  getChallenges,
  getChallengeById,
  joinChallenge,
  updateChallengeProgress,
  getChallengeLeaderboard
};
