const authService = require('../services/authService');
const { sendSuccess, sendError } = require('../utils/responseFormatter');

const register = async (req, res) => {
  try {
    const result = await authService.registerUser(req.body);
    sendSuccess(res, result, 'Registration successful', 201);
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const login = async (req, res) => {
  try {
    const result = await authService.loginUser(req.body);
    sendSuccess(res, result, 'Login successful');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await authService.getProfile(req.user._id);
    sendSuccess(res, { user }, 'Profile fetched');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const updateProfile = async (req, res) => {
  try {
    const user = await authService.updateProfile(req.user._id, req.body);
    sendSuccess(res, { user }, 'Profile updated');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

module.exports = { register, login, getProfile, updateProfile };
