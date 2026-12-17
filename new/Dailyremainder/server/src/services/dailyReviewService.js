import dayjs from 'dayjs';
import { DailyReview } from '../models/DailyReview.js';
import { LearningSession } from '../models/LearningSession.js';
import { OfficeTask } from '../models/OfficeTask.js';
import { Habit } from '../models/Habit.js';
import { HabitLog } from '../models/HabitLog.js';
import { Expense } from '../models/Expense.js';
import { ApiError } from '../utils/ApiError.js';
import { todayKey } from '../utils/dateUtils.js';
import {
  scoreLearning, scoreOffice, scoreHabitStatus, scoreFinance, scoreExpenseDiscipline, computeOverallScore,
} from './scoringService.js';
import { generateDailyReviewInsights } from './ai/insightService.js';

async function aggregateHabitStatus(userId, category, date) {
  const habits = await Habit.find({ userId, category, active: true });
  if (habits.length === 0) return 'NOT_SCHEDULED';

  const logs = await HabitLog.find({ userId, habitId: { $in: habits.map((h) => h._id) }, date });
  if (logs.some((l) => l.status === 'COMPLETED')) return 'COMPLETED';
  if (logs.some((l) => l.status === 'PARTIALLY_COMPLETED')) return 'PARTIALLY_COMPLETED';
  if (logs.length > 0) return 'MISSED';
  return 'MISSED'; // habit exists and is active but nothing logged for the day
}

async function getTrailingExpenseAverage(userId, date, days = 7) {
  const end = dayjs(date).subtract(1, 'day');
  const start = end.subtract(days - 1, 'day');
  const expenses = await Expense.find({ userId, date: { $gte: start.toDate(), $lte: end.endOf('day').toDate() } });
  if (expenses.length === 0) return 0;
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  return total / days;
}

export async function generateDailyReview(userId, date, { marketReviewCompleted = false } = {}) {
  const day = date || todayKey();
  const dayStart = dayjs(day).startOf('day').toDate();
  const dayEnd = dayjs(day).endOf('day').toDate();

  const [sessions, officeTasks, exerciseStatus, chantingStatus, expenses, trailingAvg] = await Promise.all([
    LearningSession.find({ userId, date: day }),
    OfficeTask.find({ userId, deadline: { $gte: dayStart, $lte: dayEnd } }),
    aggregateHabitStatus(userId, 'EXERCISE', day),
    aggregateHabitStatus(userId, 'SPIRITUAL', day),
    Expense.find({ userId, date: { $gte: dayStart, $lte: dayEnd } }),
    getTrailingExpenseAverage(userId, day),
  ]);

  const learning = {
    plannedMinutes: sessions.reduce((s, x) => s + (x.plannedMinutes || 0), 0),
    actualMinutes: sessions.reduce((s, x) => s + (x.actualMinutes || 0), 0),
    topicsCompleted: sessions.filter((x) => x.status === 'COMPLETED').length,
  };
  const office = {
    completed: officeTasks.filter((t) => t.status === 'COMPLETED').length,
    total: officeTasks.length,
  };
  const expenseTotal = expenses.reduce((s, e) => s + e.amount, 0);

  const breakdown = {
    learning: scoreLearning(learning),
    office: scoreOffice(office),
    exercise: scoreHabitStatus(exerciseStatus),
    habits: scoreHabitStatus(chantingStatus),
    finance: scoreFinance(marketReviewCompleted),
    expenseDiscipline: scoreExpenseDiscipline(expenseTotal, trailingAvg),
  };
  const overallScore = computeOverallScore(breakdown);

  const aiInsights = await generateDailyReviewInsights({
    learning, office,
    exercise: { status: exerciseStatus }, chanting: { status: chantingStatus },
    investment: { marketReviewCompleted },
    expense: { total: expenseTotal },
    overallScore,
  });

  const review = await DailyReview.findOneAndUpdate(
    { userId, date: day },
    {
      $set: {
        learning, office,
        exercise: { status: exerciseStatus },
        chanting: { status: chantingStatus },
        investment: { marketReviewCompleted },
        expense: { total: expenseTotal },
        scoreBreakdown: breakdown,
        overallScore,
        aiInsights,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return review;
}

export async function getDailyReview(userId, date) {
  const day = date || todayKey();
  let review = await DailyReview.findOne({ userId, date: day });
  if (!review) review = await generateDailyReview(userId, day);
  return review;
}

export async function recordWhatWentWrong(userId, reviewId, { whatWentWrong, marketReviewCompleted }) {
  const review = await DailyReview.findOne({ _id: reviewId, userId });
  if (!review) throw new ApiError(404, 'Daily review not found');

  if (whatWentWrong !== undefined) review.whatWentWrong = whatWentWrong;

  if (marketReviewCompleted !== undefined && marketReviewCompleted !== review.investment.marketReviewCompleted) {
    review.investment.marketReviewCompleted = marketReviewCompleted;
    review.scoreBreakdown.finance = scoreFinance(marketReviewCompleted);
    review.overallScore = computeOverallScore(review.scoreBreakdown);
  }

  await review.save();
  return review;
}

export async function listDailyReviews(userId, { from, to } = {}) {
  const query = { userId };
  if (from || to) {
    query.date = {};
    if (from) query.date.$gte = from;
    if (to) query.date.$lte = to;
  }
  return DailyReview.find(query).sort({ date: -1 });
}
