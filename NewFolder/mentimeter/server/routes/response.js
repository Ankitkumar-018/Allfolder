const router = require('express').Router();
const { submissionLimiter } = require('../middleware/rateLimiter');
const { submitResponse, getLeaderboardHandler } = require('../controllers/responseController');

// Public routes (no auth)
router.post('/:questionId', submissionLimiter, submitResponse);
router.get('/:questionId/leaderboard', getLeaderboardHandler);

module.exports = router;
