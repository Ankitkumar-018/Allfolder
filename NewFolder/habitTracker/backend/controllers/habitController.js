const habitService = require('../services/habitService');
const { sendSuccess, sendError } = require('../utils/responseFormatter');

const createHabit = async (req, res) => {
  try {
    const habit = await habitService.createHabit(req.user._id, req.body);
    sendSuccess(res, { habit }, 'Habit created', 201);
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const getHabits = async (req, res) => {
  try {
    const habits = await habitService.getUserHabits(req.user._id);
    sendSuccess(res, { habits, count: habits.length }, 'Habits fetched');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const getHabit = async (req, res) => {
  try {
    const habit = await habitService.getHabitById(req.params.id, req.user._id);
    sendSuccess(res, { habit }, 'Habit fetched');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const updateHabit = async (req, res) => {
  try {
    const habit = await habitService.updateHabit(req.params.id, req.user._id, req.body);
    sendSuccess(res, { habit }, 'Habit updated');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const deleteHabit = async (req, res) => {
  try {
    await habitService.deleteHabit(req.params.id, req.user._id);
    sendSuccess(res, {}, 'Habit deleted');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

module.exports = { createHabit, getHabits, getHabit, updateHabit, deleteHabit };
