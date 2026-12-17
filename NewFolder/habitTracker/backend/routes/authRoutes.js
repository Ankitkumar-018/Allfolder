const express = require('express');
const router = express.Router();
const { register, login, getProfile, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { registerRules, loginRules, validate } = require('../validators/authValidator');
const { authLimiter } = require('../middleware/rateLimiter');

// POST /api/auth/register
router.post('/register', authLimiter, registerRules, validate, register);

// POST /api/auth/login
router.post('/login', authLimiter, loginRules, validate, login);

// GET /api/auth/me
router.get('/me', protect, getProfile);

// PUT /api/auth/me
router.put('/me', protect, updateProfile);

module.exports = router;
