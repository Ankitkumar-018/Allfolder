import { dayjs } from '../utils/dateUtils.js';
import { WeeklyReview } from '../models/WeeklyReview.js';
import { Expense } from '../models/Expense.js';
import { InvestmentGoal } from '../models/InvestmentGoal.js';
import { generateDailyReview, listDailyReviews } from './dailyReviewService.js';
import { summarizeInvestmentProgress } from './investmentService.js';
import { generateWeeklyRecommendations } from './ai/insightService.js';

const AREA_LABELS = {
  learning: 'Learning', office: 'Office', exercise: 'Exercise',
  habits: 'Spiritual habits', finance: 'Finance', expenseDiscipline: 'Expense discipline',
};

function weekBoundsFor(referenceDate) {
  const ref = dayjs(referenceDate || undefined);
  return { start: ref.startOf('week'), end: ref.endOf('week') };
}

async function ensureDailyReviewsForWeek(userId, start, end) {
  const today = dayjs();
  const days = [];
  for (let d = start; d.isSameOrBefore(end, 'day') && d.isSameOrBefore(today, 'day'); d = d.add(1, 'day')) {
    days.push(d.format('YYYY-MM-DD'));
  }

  const existing = await listDailyReviews(userId, { from: days[0], to: days[days.length - 1] });
  const existingDates = new Set(existing.map((r) => r.date));

  const missing = days.filter((d) => !existingDates.has(d));
  const generated = await Promise.all(missing.map((d) => generateDailyReview(userId, d)));
  return [...existing, ...generated].sort((a, b) => a.date.localeCompare(b.date));
}

function average(values) {
  if (values.length === 0) return 0;
  return Math.round(values.reduce((s, v) => s + v, 0) / values.length);
}

function findRepeatedProblems(reviews) {
  const counts = new Map();
  for (const r of reviews) {
    const text = r.whatWentWrong?.trim();
    if (!text) continue;
    const key = text.toLowerCase();
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts.entries()].filter(([, count]) => count >= 2).map(([text]) => text);
}

export async function generateWeeklyReview(userId, referenceDate) {
  const { start, end } = weekBoundsFor(referenceDate);
  const reviews = await ensureDailyReviewsForWeek(userId, start, end);

  const scores = {
    learning: average(reviews.map((r) => r.scoreBreakdown.learning)),
    office: average(reviews.map((r) => r.scoreBreakdown.office)),
    exercise: average(reviews.map((r) => r.scoreBreakdown.exercise)),
    spiritual: average(reviews.map((r) => r.scoreBreakdown.habits)),
    finance: average(reviews.map((r) => r.scoreBreakdown.finance)),
    expense: average(reviews.map((r) => r.scoreBreakdown.expenseDiscipline)),
  };
  const overallScore = average(reviews.map((r) => r.overallScore));

  const scoreEntries = Object.entries(scores);
  const [bestKey] = scoreEntries.reduce((a, b) => (b[1] > a[1] ? b : a));
  const [weakestKey] = scoreEntries.reduce((a, b) => (b[1] < a[1] ? b : a));
  const bestArea = AREA_LABELS[bestKey === 'spiritual' ? 'habits' : bestKey === 'expense' ? 'expenseDiscipline' : bestKey];
  const weakestArea = AREA_LABELS[weakestKey === 'spiritual' ? 'habits' : weakestKey === 'expense' ? 'expenseDiscipline' : weakestKey];

  const learningHours = Math.round((reviews.reduce((s, r) => s + r.learning.actualMinutes, 0) / 60) * 10) / 10;

  const weekExpenses = await Expense.find({ userId, date: { $gte: start.toDate(), $lte: end.toDate() } });
  const expenseTotal = weekExpenses.reduce((s, e) => s + e.amount, 0);
  const byCategory = {};
  for (const e of weekExpenses) byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;

  const investments = await InvestmentGoal.find({ userId, status: 'ACTIVE' });
  const investmentProgress = summarizeInvestmentProgress(investments);

  const repeatedProblems = findRepeatedProblems(reviews);

  const recommendations = await generateWeeklyRecommendations({
    scores, bestArea, weakestArea, repeatedProblems,
  });

  const weekly = await WeeklyReview.findOneAndUpdate(
    { userId, weekStartDate: start.format('YYYY-MM-DD') },
    {
      $set: {
        weekEndDate: end.format('YYYY-MM-DD'),
        scores,
        overallScore,
        learningHours,
        expenseSummary: { total: expenseTotal, byCategory },
        investmentProgress,
        bestArea,
        weakestArea,
        repeatedProblems,
        recommendations,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return weekly;
}

export async function getWeeklyReview(userId, referenceDate) {
  const { start } = weekBoundsFor(referenceDate);
  let review = await WeeklyReview.findOne({ userId, weekStartDate: start.format('YYYY-MM-DD') });
  if (!review) review = await generateWeeklyReview(userId, referenceDate);
  return review;
}

export async function listWeeklyReviews(userId) {
  return WeeklyReview.find({ userId }).sort({ weekStartDate: -1 });
}
