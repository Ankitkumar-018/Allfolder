const Habit = require('../models/Habit');
const Progress = require('../models/Progress');
const logger = require('../config/logger');

const createHabit = async (userId, habitData) => {
  const habit = await Habit.create({ userId, ...habitData });
  logger.info('Habit created', { userId, habitId: habit._id, title: habit.title });
  return habit;
};

const getUserHabits = async (userId) => {
  return Habit.find({ userId, isActive: true }).sort({ createdAt: -1 });
};

const getHabitById = async (habitId, userId) => {
  const habit = await Habit.findOne({ _id: habitId, userId });
  if (!habit) {
    const error = new Error('Habit not found');
    error.statusCode = 404;
    throw error;
  }
  return habit;
};

const updateHabit = async (habitId, userId, updates) => {
  const allowed = ['title', 'description', 'category', 'frequency', 'color', 'icon', 'targetDays'];
  const filteredUpdates = {};
  allowed.forEach((key) => {
    if (updates[key] !== undefined) filteredUpdates[key] = updates[key];
  });

  const habit = await Habit.findOneAndUpdate({ _id: habitId, userId }, filteredUpdates, {
    new: true,
    runValidators: true,
  });

  if (!habit) {
    const error = new Error('Habit not found');
    error.statusCode = 404;
    throw error;
  }

  logger.info('Habit updated', { habitId, userId });
  return habit;
};

const deleteHabit = async (habitId, userId) => {
  const habit = await Habit.findOneAndUpdate(
    { _id: habitId, userId },
    { isActive: false },
    { new: true }
  );

  if (!habit) {
    const error = new Error('Habit not found');
    error.statusCode = 404;
    throw error;
  }

  // Also remove progress entries for this habit
  await Progress.deleteMany({ habitId, userId });
  logger.info('Habit deleted', { habitId, userId });
  return habit;
};

module.exports = { createHabit, getUserHabits, getHabitById, updateHabit, deleteHabit };
