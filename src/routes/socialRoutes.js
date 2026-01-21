const express = require('express');
const router = express.Router();
const {
  followUser,
  getFeed,
  searchUsers,
  getUserProfile,
  createPost,
  likePost,
  addCommentToPost
} = require('../controllers/socialController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/feed', protect, getFeed);
router.get('/users/search', protect, searchUsers);
router.get('/users/:userId', protect, getUserProfile);
router.post('/follow/:userId', protect, followUser);

router.post('/posts', protect, upload.single('workoutImage'), createPost);
router.post('/posts/:postId/like', protect, likePost);
router.post('/posts/:postId/comment', protect, addCommentToPost);

module.exports = router;
