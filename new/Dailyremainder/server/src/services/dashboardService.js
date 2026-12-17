import dayjs from 'dayjs';
import { OfficeTask } from '../models/OfficeTask.js';
import { Habit } from '../models/Habit.js';
import { HabitLog } from '../models/HabitLog.js';
import { Expense } from '../models/Expense.js';
import { InvestmentGoal } from '../models/InvestmentGoal.js';
import { getTodayPlan } from './learningService.js';
import { summarizeInvestmentProgress } from './investmentService.js';
import { getDailyReview } from './dailyReviewService.js';
import { getWeeklyReview } from './weeklyReviewService.js';
import { getMonthlyReview } from './monthlyReviewService.js';
import { generateDailyFocus } from './ai/insightService.js';
import { todayKey } from '../utils/dateUtils.js';

export async function getTodayDashboard(user) {
  const tz = user.timezone;
  const date = todayKey(tz);
  const dayStart = dayjs().startOf('day').toDate();
  const dayEnd = dayjs().endOf('day').toDate();

  const [officeTasks, habits, expenses, investments, learningToday] = await Promise.all([
    OfficeTask.find({ userId: user._id, deadline: { $gte: dayStart, $lte: dayEnd } }).sort({ deadline: 1 }),
    Habit.find({ userId: user._id, active: true }),
    Expense.find({ userId: user._id, date: { $gte: dayStart, $lte: dayEnd } }),
    InvestmentGoal.find({ userId: user._id, status: 'ACTIVE' }),
    getTodayPlan(user._id, tz),
  ]);

  const habitLogs = await HabitLog.find({ userId: user._id, habitId: { $in: habits.map((h) => h._id) }, date });
  const logByHabit = new Map(habitLogs.map((l) => [String(l.habitId), l]));

  const openTasks = officeTasks.filter((t) => t.status !== 'COMPLETED' && t.status !== 'CANCELLED');
  const priorityOrder = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
  const topTask = [...openTasks].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])[0];

  const exerciseHabits = habits.filter((h) => h.category === 'EXERCISE');
  const spiritualHabits = habits.filter((h) => h.category === 'SPIRITUAL');

  const todaysExpenseTotal = expenses.reduce((s, e) => s + e.amount, 0);

  const topThree = [
    topTask ? { type: 'OFFICE', label: topTask.title, meta: dayjs(topTask.deadline).format('h:mm A') } : null,
    learningToday ? { type: 'LEARNING', label: learningToday.topic.title, meta: `Day ${learningToday.currentDay}/${learningToday.totalDays}` } : null,
    exerciseHabits[0] ? { type: 'EXERCISE', label: exerciseHabits[0].name, meta: `${exerciseHabits[0].duration} min` } : null,
  ].filter(Boolean);

  const timeline = buildTimeline({ user, officeTasks, learningToday, exerciseHabits, spiritualHabits });

  const dailyFocus = await generateDailyFocus({
    learningDay: learningToday?.currentDay,
    learningTopic: learningToday?.topic?.title,
    officeTaskTitles: openTasks.map((t) => t.title),
    exerciseHabit: exerciseHabits[0]?.name,
  });

  return {
    date,
    topThree,
    timeline,
    dailyFocus,
    office: {
      total: officeTasks.length,
      completed: officeTasks.filter((t) => t.status === 'COMPLETED').length,
      openTasks,
    },
    learning: learningToday
      ? { currentDay: learningToday.currentDay, totalDays: learningToday.totalDays, topic: learningToday.topic, studyBreakdown: learningToday.studyBreakdown, session: learningToday.session }
      : null,
    habits: habits.map((h) => ({ habit: h, log: logByHabit.get(String(h._id)) || null })),
    expenses: { total: todaysExpenseTotal, count: expenses.length },
    investments: summarizeInvestmentProgress(investments),
  };
}

function buildTimeline({ user, officeTasks, learningToday, exerciseHabits, spiritualHabits }) {
  const items = [];

  if (learningToday) {
    items.push({ time: user.preferredReminderTime, type: 'LEARNING', label: learningToday.topic.title });
  }
  for (const task of officeTasks) {
    items.push({ time: dayjs(task.deadline).format('HH:mm'), type: 'OFFICE', label: task.title });
  }
  for (const habit of exerciseHabits) {
    items.push({ time: habit.preferredTime, type: 'EXERCISE', label: habit.name });
  }
  for (const habit of spiritualHabits) {
    items.push({ time: habit.preferredTime, type: 'SPIRITUAL', label: habit.name });
  }
  items.push({ time: user.dailyReviewTime, type: 'REVIEW', label: 'Daily review' });

  return items.sort((a, b) => a.time.localeCompare(b.time));
}

export async function getWeeklyDashboard(user) {
  return getWeeklyReview(user._id);
}

export async function getMonthlyDashboard(user) {
  const now = dayjs();
  return getMonthlyReview(user._id, now.year(), now.month() + 1);
}

export { getDailyReview };
