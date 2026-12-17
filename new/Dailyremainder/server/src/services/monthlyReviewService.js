import { dayjs } from '../utils/dateUtils.js';
import { MonthlyReview } from '../models/MonthlyReview.js';
import { Goal } from '../models/Goal.js';
import { Expense } from '../models/Expense.js';
import { InvestmentGoal } from '../models/InvestmentGoal.js';
import { Habit } from '../models/Habit.js';
import { HabitLog } from '../models/HabitLog.js';
import { OfficeTask } from '../models/OfficeTask.js';
import { getActivePlan, getProgress } from './learningService.js';
import { summarizeInvestmentProgress } from './investmentService.js';
import { listWeeklyReviews } from './weeklyReviewService.js';
import { generateMonthlySummary } from './ai/insightService.js';

export async function generateMonthlyReview(userId, year, month) {
  const monthStart = dayjs(`${year}-${String(month).padStart(2, '0')}-01`).startOf('month');
  const monthEnd = monthStart.endOf('month');

  const [goals, expenses, investments, habits, officeTasks, learningProgress, weeklyReviews] = await Promise.all([
    Goal.find({ userId, status: 'ACTIVE' }),
    Expense.find({ userId, date: { $gte: monthStart.toDate(), $lte: monthEnd.toDate() } }),
    InvestmentGoal.find({ userId, status: 'ACTIVE' }),
    Habit.find({ userId, active: true }),
    OfficeTask.find({ userId, deadline: { $gte: monthStart.toDate(), $lte: monthEnd.toDate() } }),
    getProgress(userId),
    listWeeklyReviews(userId),
  ]);

  const monthlyGoalProgress = goals.map((g) => ({ id: g._id, title: g.title, category: g.category, progress: g.progress }));

  const byCategory = {};
  for (const e of expenses) byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  const expenseTrends = { total: expenses.reduce((s, e) => s + e.amount, 0), byCategory };

  const officeProductivity = {
    total: officeTasks.length,
    completed: officeTasks.filter((t) => t.status === 'COMPLETED').length,
    overdue: officeTasks.filter((t) => t.status === 'OVERDUE').length,
  };

  const habitLogs = await HabitLog.find({
    userId,
    habitId: { $in: habits.map((h) => h._id) },
    date: { $gte: monthStart.format('YYYY-MM-DD'), $lte: monthEnd.format('YYYY-MM-DD') },
  });
  const exerciseHabitIds = new Set(habits.filter((h) => h.category === 'EXERCISE').map((h) => String(h._id)));
  const exerciseLogs = habitLogs.filter((l) => exerciseHabitIds.has(String(l.habitId)));
  const exerciseConsistencyPct = exerciseLogs.length
    ? Math.round((exerciseLogs.filter((l) => l.status !== 'MISSED').length / exerciseLogs.length) * 100)
    : 0;

  const habitConsistency = {};
  for (const habit of habits) {
    const logs = habitLogs.filter((l) => String(l.habitId) === String(habit._id));
    habitConsistency[habit.name] = logs.length
      ? Math.round((logs.filter((l) => l.status !== 'MISSED').length / logs.length) * 100)
      : 0;
  }

  const investmentProgress = { goals: summarizeInvestmentProgress(investments) };

  const learningProgressSummary = learningProgress
    ? { day: learningProgress.plan.currentDay, totalDays: learningProgress.plan.totalDays, progressPct: learningProgress.plan.progress, byPhase: learningProgress.byPhase }
    : { message: 'No active learning plan' };

  const projectProgress = learningProgress
    ? learningProgress.topics.filter((t) => t.type === 'PROJECT').map((t) => `${t.title}: ${t.status}`)
    : [];

  const majorAchievements = weeklyReviews
    .filter((w) => dayjs(w.weekStartDate).isSame(monthStart, 'month') && w.overallScore >= 80)
    .map((w) => `Strong week (${w.overallScore}%) starting ${w.weekStartDate}, led by ${w.bestArea}`);

  const majorProblems = [...new Set(
    weeklyReviews
      .filter((w) => dayjs(w.weekStartDate).isSame(monthStart, 'month'))
      .flatMap((w) => w.repeatedProblems)
  )];

  const aiSummary = await generateMonthlySummary({
    learningProgress: learningProgressSummary, officeProductivity, exerciseConsistencyPct, majorAchievements, majorProblems,
  });

  const review = await MonthlyReview.findOneAndUpdate(
    { userId, year, month },
    {
      $set: {
        monthlyGoalProgress,
        learningProgress: learningProgressSummary,
        projectProgress,
        officeProductivity,
        exerciseConsistencyPct,
        expenseTrends,
        investmentProgress,
        habitConsistency,
        majorAchievements,
        majorProblems,
        nextMonthPriorities: aiSummary.length ? aiSummary : deriveFallbackPriorities(majorProblems, learningProgressSummary),
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return review;
}

function deriveFallbackPriorities(majorProblems, learningProgressSummary) {
  const priorities = [];
  if (majorProblems.length) priorities.push(`Address recurring issue: ${majorProblems[0]}`);
  if (learningProgressSummary?.progressPct < 100) priorities.push('Keep pace with the 45-day learning sprint');
  priorities.push('Review goals and adjust priorities for next month');
  return priorities.slice(0, 4);
}

export async function getMonthlyReview(userId, year, month) {
  let review = await MonthlyReview.findOne({ userId, year, month });
  if (!review) review = await generateMonthlyReview(userId, year, month);
  return review;
}

export async function listMonthlyReviews(userId) {
  return MonthlyReview.find({ userId }).sort({ year: -1, month: -1 });
}
