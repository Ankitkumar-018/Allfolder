const Progress = require('../models/Progress');
const Habit = require('../models/Habit');
const { calculateStreak } = require('../utils/streakCalculator');
const { getTodayDate } = require('../utils/dateHelper');
const logger = require('../config/logger');

const markHabitComplete = async (userId, habitId, date, note = '') => {
  const habit = await Habit.findOne({ _id: habitId, userId, isActive: true });
  if (!habit) {
    const error = new Error('Habit not found');
    error.statusCode = 404;
    throw error;
  }

  const progressDate = date || getTodayDate();

  // Upsert progress record
  const progress = await Progress.findOneAndUpdate(
    { userId, habitId, date: progressDate },
    { status: 'completed', note },
    { upsert: true, new: true, runValidators: true }
  );

  // Recalculate streak
  const allProgress = await Progress.find({ userId, habitId }).select('date status').lean();
  const { currentStreak, longestStreak } = calculateStreak(allProgress);

  await Habit.findByIdAndUpdate(habitId, {
    currentStreak,
    longestStreak: Math.max(longestStreak, habit.longestStreak),
    $inc: { totalCompletions: progress.isNew ? 1 : 0 },
  });

  logger.info('Habit marked complete', { userId, habitId, date: progressDate, currentStreak });
  return { progress, currentStreak, longestStreak };
};

const getHabitProgress = async (userId, habitId, days = 30) => {
  const habit = await Habit.findOne({ _id: habitId, userId });
  if (!habit) {
    const error = new Error('Habit not found');
    error.statusCode = 404;
    throw error;
  }

  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - days);
  const fromDateStr = fromDate.toISOString().split('T')[0];

  const progressRecords = await Progress.find({
    userId,
    habitId,
    date: { $gte: fromDateStr },
  }).sort({ date: -1 });

  return { habit, progressRecords };
};

const getTodayProgress = async (userId) => {
  const today = getTodayDate();
  const progress = await Progress.find({ userId, date: today }).populate('habitId', 'title category icon color');
  return progress;
};

const getDashboardStats = async (userId) => {
  const habits = await Habit.find({ userId, isActive: true });
  const today = getTodayDate();

  const todayProgress = await Progress.find({ userId, date: today, status: 'completed' });
  const completedToday = todayProgress.map((p) => p.habitId.toString());

  const totalHabits = habits.length;
  const completedTodayCount = completedToday.length;
  const maxStreak = habits.reduce((max, h) => Math.max(max, h.currentStreak), 0);

  return {
    totalHabits,
    completedToday: completedTodayCount,
    pendingToday: totalHabits - completedTodayCount,
    maxCurrentStreak: maxStreak,
    habits: habits.map((h) => ({
      ...h.toObject(),
      completedToday: completedToday.includes(h._id.toString()),
    })),
  };
};

module.exports = { markHabitComplete, getHabitProgress, getTodayProgress, getDashboardStats };
