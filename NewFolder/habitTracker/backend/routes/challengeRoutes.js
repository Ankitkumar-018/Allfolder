const express = require('express');
const router = express.Router();
const {
  createChallenge,
  getChallenges,
  getChallengeById,
  joinChallenge,
  getLeaderboard,
} = require('../controllers/challengeController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

// GET /api/challenges
router.get('/', getChallenges);

// POST /api/challenges
router.post('/', createChallenge);

// GET /api/challenges/:id
router.get('/:id', getChallengeById);

// POST /api/challenges/:id/join
router.post('/:id/join', joinChallenge);

// GET /api/challenges/:id/leaderboard
router.get('/:id/leaderboard', getLeaderboard);

module.exports = router;
