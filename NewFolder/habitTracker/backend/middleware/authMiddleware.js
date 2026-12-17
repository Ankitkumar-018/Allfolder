const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendError } = require('../utils/responseFormatter');
const logger = require('../config/logger');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return sendError(res, 'Not authorized, no token', 401);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return sendError(res, 'User not found', 401);
    }

    next();
  } catch (error) {
    logger.error('Auth middleware error', { error: error.message });
    return sendError(res, 'Not authorized, invalid token', 401);
  }
};

module.exports = { protect };
