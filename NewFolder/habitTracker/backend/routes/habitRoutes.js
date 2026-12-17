const express = require('express');
const router = express.Router();
const { createHabit, getHabits, getHabit, updateHabit, deleteHabit } = require('../controllers/habitController');
const { protect } = require('../middleware/authMiddleware');
const { habitRules, validate } = require('../validators/habitValidator');

// All routes protected
router.use(protect);

// GET /api/habits
router.get('/', getHabits);

// POST /api/habits
router.post('/', habitRules, validate, createHabit);

// GET /api/habits/:id
router.get('/:id', getHabit);

// PUT /api/habits/:id
router.put('/:id', habitRules, validate, updateHabit);

// DELETE /api/habits/:id
router.delete('/:id', deleteHabit);

module.exports = router;
