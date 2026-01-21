const User = require('../models/User');
const Workout = require('../models/Workout');
const Post = require('../models/Post');

// @desc    Follow/Unfollow user
// @route   POST /api/social/follow/:userId
// @access  Private
const followUser = async (req, res) => {
  try {
    const userToFollow = await User.findById(req.params.userId);
    const currentUser = await User.findById(req.user._id);

    if (!userToFollow) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (req.params.userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const isFollowing = currentUser.following.includes(req.params.userId);

    if (isFollowing) {
      // Unfollow
      currentUser.following = currentUser.following.filter(
        id => id.toString() !== req.params.userId
      );
      userToFollow.followers = userToFollow.followers.filter(
        id => id.toString() !== req.user._id.toString()
      );
    } else {
      // Follow
      currentUser.following.push(req.params.userId);
      userToFollow.followers.push(req.user._id);
    }

    await currentUser.save();
    await userToFollow.save();

    res.json({
      following: !isFollowing,
      followersCount: userToFollow.followers.length
    });
  } catch (error) {
    console.error('Follow user error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's feed (posts from following)
// @route   GET /api/social/feed
// @access  Private
const getFeed = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const { page = 1, limit = 20 } = req.query;

    // Get workouts from users we follow + our own
    const workouts = await Workout.find({
      user: { $in: [...currentUser.following, req.user._id] },
      isPublic: true
    })
      .populate('user', 'name profilePicture level')
      .populate('comments.user', 'name profilePicture')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get posts
    const posts = await Post.find({
      user: { $in: [...currentUser.following, req.user._id] }
    })
      .populate('user', 'name profilePicture level')
      .populate('workout', 'title type duration caloriesBurned')
      .populate('comments.user', 'name profilePicture')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Combine and sort by date
    const feed = [...workouts.map(w => ({ type: 'workout', data: w })), ...posts.map(p => ({ type: 'post', data: p }))]
      .sort((a, b) => new Date(b.data.createdAt) - new Date(a.data.createdAt))
      .slice(0, limit);

    res.json(feed);
  } catch (error) {
    console.error('Get feed error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Search users
// @route   GET /api/social/users/search
// @access  Private
const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({ message: 'Search query must be at least 2 characters' });
    }

    const users = await User.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } }
      ],
      _id: { $ne: req.user._id }
    })
      .select('name email profilePicture bio level totalWorkouts followers')
      .limit(20);

    res.json(users);
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile by ID
// @route   GET /api/social/users/:userId
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .select('-password')
      .populate('followers', 'name profilePicture')
      .populate('following', 'name profilePicture');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's workouts
    const workouts = await Workout.find({
      user: req.params.userId,
      isPublic: true
    })
      .sort({ date: -1 })
      .limit(10);

    // Check if current user is following
    const currentUser = await User.findById(req.user._id);
    const isFollowing = currentUser.following.includes(req.params.userId);

    res.json({
      user,
      workouts,
      isFollowing
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create post
// @route   POST /api/social/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    const { content, workoutId, achievement } = req.body;

    const post = await Post.create({
      user: req.user._id,
      content,
      workout: workoutId || null,
      achievement: achievement || '',
      image: req.file ? `/uploads/workouts/${req.file.filename}` : ''
    });

    const populatedPost = await Post.findById(post._id)
      .populate('user', 'name profilePicture')
      .populate('workout', 'title type duration caloriesBurned');

    res.status(201).json(populatedPost);
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Like/Unlike post
// @route   POST /api/social/posts/:postId/like
// @access  Private
const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const alreadyLiked = post.likes.includes(req.user._id);

    if (alreadyLiked) {
      post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();

    res.json({ likes: post.likes.length, liked: !alreadyLiked });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add comment to post
// @route   POST /api/social/posts/:postId/comment
// @access  Private
const addCommentToPost = async (req, res) => {
  try {
    const { text } = req.body;
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = {
      user: req.user._id,
      text,
      createdAt: Date.now()
    };

    post.comments.push(comment);
    await post.save();

    const populatedPost = await Post.findById(post._id)
      .populate('comments.user', 'name profilePicture');

    res.json(populatedPost.comments);
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  followUser,
  getFeed,
  searchUsers,
  getUserProfile,
  createPost,
  likePost,
  addCommentToPost
};
