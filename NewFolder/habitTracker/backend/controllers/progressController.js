const progressService = require('../services/progressService');
const { sendSuccess, sendError } = require('../utils/responseFormatter');

const markComplete = async (req, res) => {
  try {
    const { habitId, date, note } = req.body;
    const result = await progressService.markHabitComplete(req.user._id, habitId, date, note);
    sendSuccess(res, result, 'Habit marked as complete', 201);
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const getHabitProgress = async (req, res) => {
  try {
    const { days } = req.query;
    const result = await progressService.getHabitProgress(req.user._id, req.params.habitId, days || 30);
    sendSuccess(res, result, 'Progress fetched');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const getTodayProgress = async (req, res) => {
  try {
    const progress = await progressService.getTodayProgress(req.user._id);
    sendSuccess(res, { progress }, 'Today progress fetched');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const getDashboard = async (req, res) => {
  try {
    const stats = await progressService.getDashboardStats(req.user._id);
    sendSuccess(res, stats, 'Dashboard stats fetched');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

module.exports = { markComplete, getHabitProgress, getTodayProgress, getDashboard };
