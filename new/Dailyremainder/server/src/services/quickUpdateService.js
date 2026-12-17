import { OfficeTask } from '../models/OfficeTask.js';
import { Habit } from '../models/Habit.js';
import { updateOfficeTask } from './officeTaskService.js';
import { logHabit } from './habitService.js';
import { createExpensesBulk } from './expenseService.js';
import { updateSession, getTodayPlan } from './learningService.js';
import { EXPENSE_CATEGORIES } from '../models/Expense.js';

const COMPLETION_WORDS = ['completed', 'complete', 'finished', 'done', 'did'];
const CATEGORY_KEYWORDS = {
  Food: ['food', 'lunch', 'dinner', 'breakfast', 'swiggy', 'zomato', 'restaurant'],
  Transport: ['uber', 'ola', 'cab', 'taxi', 'fuel', 'petrol', 'metro'],
  Shopping: ['shopping', 'amazon', 'flipkart', 'clothes'],
  Bills: ['bill', 'electricity', 'rent', 'wifi', 'recharge'],
  Education: ['course', 'book', 'tuition'],
  Health: ['medicine', 'doctor', 'gym membership', 'hospital'],
  Entertainment: ['movie', 'netflix', 'game'],
  Investment: ['stock', 'mutual fund', 'sip'],
};

function splitSegments(text) {
  return text
    .split(/,|;|\band\b/i)
    .map((s) => s.trim())
    .filter(Boolean);
}

function extractDurationMinutes(segment) {
  const hourMatch = segment.match(/(\d+(?:\.\d+)?)\s*(hour|hr)s?/i);
  const minMatch = segment.match(/(\d+)\s*(minute|min)s?/i);
  let minutes = 0;
  if (hourMatch) minutes += Math.round(parseFloat(hourMatch[1]) * 60);
  if (minMatch) minutes += parseInt(minMatch[1], 10);
  return minutes || null;
}

function extractExpense(segment) {
  const amountMatch = segment.match(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(?:₹|rs\.?|inr)?/i);
  const hasMoneyContext = /₹|rs\.?\s*\d|spent|spend|paid|cost/i.test(segment);
  if (!amountMatch || !hasMoneyContext) return null;

  const amount = Number(amountMatch[1]);
  const lower = segment.toLowerCase();
  let category = 'Other';
  for (const cat of EXPENSE_CATEGORIES) {
    if (CATEGORY_KEYWORDS[cat]?.some((kw) => lower.includes(kw))) {
      category = cat;
      break;
    }
  }
  const description = segment.replace(amountMatch[0], '').replace(/spent|spend|paid|cost|on|for/gi, '').trim() || segment;
  return { amount, category, description, raw: segment };
}

function wordOverlapScore(a, b) {
  const wordsA = new Set(a.toLowerCase().split(/\W+/).filter((w) => w.length > 2));
  const wordsB = new Set(b.toLowerCase().split(/\W+/).filter((w) => w.length > 2));
  let overlap = 0;
  for (const w of wordsA) if (wordsB.has(w)) overlap += 1;
  return overlap;
}

/**
 * Parses free text into candidate updates across learning/office/expense/habits.
 * Never writes anything — only matches against the user's OWN existing open tasks/habits/
 * today's topic, per the rule that the agent must never invent office tasks and ambiguous
 * financial text must be confirmed before saving.
 */
export async function parseQuickUpdate(userId, text, tz) {
  const segments = splitSegments(text);
  const [openTasks, habits, todayPlan] = await Promise.all([
    OfficeTask.find({ userId, status: { $in: ['TODO', 'IN_PROGRESS'] } }),
    Habit.find({ userId, active: true }),
    getTodayPlan(userId, tz).catch(() => null),
  ]);

  const detected = { learning: [], office: [], expenses: [], habits: [], unmatched: [] };
  let lastLearningCandidate = null;

  for (const segment of segments) {
    const isCompletion = COMPLETION_WORDS.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(segment));

    const expense = extractExpense(segment);
    if (expense) {
      detected.expenses.push(expense);
      continue;
    }

    const habitMatch = habits
      .map((h) => ({ habit: h, score: wordOverlapScore(segment, h.name) }))
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score)[0];
    if (habitMatch && isCompletion) {
      detected.habits.push({ habitId: habitMatch.habit._id, name: habitMatch.habit.name, status: 'COMPLETED', raw: segment });
      continue;
    }

    const taskMatch = openTasks
      .map((t) => ({ task: t, score: wordOverlapScore(segment, t.title) }))
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score)[0];
    if (taskMatch && isCompletion) {
      detected.office.push({ taskId: taskMatch.task._id, title: taskMatch.task.title, status: 'COMPLETED', raw: segment });
      continue;
    }

    const duration = extractDurationMinutes(segment);
    const topicOverlap = todayPlan
      ? wordOverlapScore(segment, [todayPlan.topic.title, ...todayPlan.topic.subtopics].join(' '))
      : 0;

    if (todayPlan && (topicOverlap > 0 || (duration && isCompletion))) {
      const candidate = {
        sessionId: todayPlan.session._id,
        topic: todayPlan.topic.title,
        actualMinutes: duration || undefined,
        markCompleted: isCompletion && topicOverlap > 0,
        raw: segment,
      };
      detected.learning.push(candidate);
      lastLearningCandidate = candidate;
      continue;
    }

    if (duration && lastLearningCandidate) {
      lastLearningCandidate.actualMinutes = duration;
      continue;
    }

    detected.unmatched.push(segment);
  }

  return detected;
}

/** Applies only the candidates the user confirmed (and optionally edited) client-side. */
export async function confirmQuickUpdate(userId, { learning = [], office = [], expenses = [], habits = [] }, tz) {
  const results = { learning: [], office: [], expenses: [], habits: [] };

  for (const item of learning) {
    const payload = {};
    if (item.actualMinutes) payload.actualMinutes = item.actualMinutes;
    if (item.markCompleted) {
      payload.status = 'COMPLETED';
      payload.implementationCompleted = true;
      payload.practiceCompleted = true;
      payload.confidenceScore = item.confidenceScore || 4;
    }
    results.learning.push(await updateSession(userId, item.sessionId, payload));
  }

  for (const item of office) {
    results.office.push(await updateOfficeTask(userId, item.taskId, { status: item.status || 'COMPLETED' }));
  }

  if (expenses.length > 0) {
    results.expenses = await createExpensesBulk(
      userId,
      expenses.map((e) => ({ amount: e.amount, category: e.category, description: e.description }))
    );
  }

  for (const item of habits) {
    results.habits.push(await logHabit(userId, item.habitId, { status: item.status || 'COMPLETED' }, tz));
  }

  return results;
}
