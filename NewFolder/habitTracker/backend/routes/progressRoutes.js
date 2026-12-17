const express = require('express');
const router = express.Router();
const { markComplete, getHabitProgress, getTodayProgress, getDashboard } = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

// GET /api/progress/dashboard
router.get('/dashboard', getDashboard);

// GET /api/progress/today
router.get('/today', getTodayProgress);

// POST /api/progress
router.post('/', markComplete);

// GET /api/progress/:habitId
router.get('/:habitId', getHabitProgress);

module.exports = router;
