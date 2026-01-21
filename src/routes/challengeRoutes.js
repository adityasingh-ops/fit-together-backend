const express = require('express');
const router = express.Router();
const {
  createChallenge,
  getChallenges,
  getChallengeById,
  joinChallenge,
  updateChallengeProgress,
  getChallengeLeaderboard
} = require('../controllers/challengeController');
const { protect } = require('../middleware/auth');

router.route('/')
  .post(protect, createChallenge)
  .get(protect, getChallenges);

router.get('/:id', protect, getChallengeById);
router.post('/:id/join', protect, joinChallenge);
router.post('/:id/update-progress', protect, updateChallengeProgress);
router.get('/:id/leaderboard', protect, getChallengeLeaderboard);

module.exports = router;
