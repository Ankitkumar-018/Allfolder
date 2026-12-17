import { generateInsight } from './aiService.js';

const SYSTEM_PROMPT = `You are a calm, concise personal accountability coach embedded in a productivity app.
Only use the facts given to you — never invent tasks, numbers, or events that weren't provided.
Never give financial advice; you may only note that a market review was or wasn't done.
Keep responses short, specific, and non-punitive. No markdown headers.`;

/** One-sentence focus recommendation for the morning briefing, grounded in today's actual plan. */
export async function generateDailyFocus(context) {
  const prompt = `Given today's plan, write ONE short sentence (max 25 words) recommending what to focus on first.
Learning: Day ${context.learningDay ?? 'N/A'} — ${context.learningTopic ?? 'no active plan'}.
Office tasks due today: ${context.officeTaskTitles?.join(', ') || 'none'}.
Exercise habit: ${context.exerciseHabit || 'none scheduled'}.
Yesterday's completion: ${context.yesterdayScore ?? 'unknown'}%.`;

  const text = await generateInsight({ system: SYSTEM_PROMPT, prompt, maxTokens: 100 });
  return text || fallbackDailyFocus(context);
}

function fallbackDailyFocus(context) {
  if (context.officeTaskTitles?.length) return `Start with your highest-priority office task: ${context.officeTaskTitles[0]}.`;
  if (context.learningTopic) return `Begin today's learning session on ${context.learningTopic} while you're fresh.`;
  return 'Review your plan for today and tackle the most important item first.';
}

/** Short list of pattern-based observations for the daily review — only from stored history. */
export async function generateDailyReviewInsights(dailyData) {
  const prompt = `Based only on this data, list at most 2 short observations (no more than 20 words each) about today.
Do not speculate beyond the numbers given.
Learning: planned ${dailyData.learning.plannedMinutes}min, actual ${dailyData.learning.actualMinutes}min.
Office: ${dailyData.office.completed}/${dailyData.office.total} tasks completed.
Exercise: ${dailyData.exercise.status}. Chanting: ${dailyData.chanting.status}.
Market review done: ${dailyData.investment.marketReviewCompleted}.
Expenses today: ${dailyData.expense.total}.
Overall score: ${dailyData.overallScore}%.`;

  const text = await generateInsight({ system: SYSTEM_PROMPT, prompt, maxTokens: 200 });
  if (!text) return [];
  return text.split('\n').map((l) => l.replace(/^[-*\d.]+\s*/, '').trim()).filter(Boolean).slice(0, 2);
}

/** Weekly recommendations — max 3, grounded in the week's stored scores/history. */
export async function generateWeeklyRecommendations(weeklyData) {
  const prompt = `Based only on this week's stored data, give at most 3 short recommendations (max 20 words each) for next week.
Scores: learning ${weeklyData.scores.learning}%, office ${weeklyData.scores.office}%, exercise ${weeklyData.scores.exercise}%,
spiritual ${weeklyData.scores.spiritual}%, finance ${weeklyData.scores.finance}%, expense discipline ${weeklyData.scores.expense}%.
Best area: ${weeklyData.bestArea}. Weakest area: ${weeklyData.weakestArea}.
Repeated problems: ${weeklyData.repeatedProblems?.join('; ') || 'none noted'}.`;

  const text = await generateInsight({ system: SYSTEM_PROMPT, prompt, maxTokens: 250 });
  if (!text) return fallbackRecommendations(weeklyData);
  return text.split('\n').map((l) => l.replace(/^[-*\d.]+\s*/, '').trim()).filter(Boolean).slice(0, 3);
}

function fallbackRecommendations(weeklyData) {
  const recs = [];
  if (weeklyData.weakestArea) recs.push(`Give more focused time to ${weeklyData.weakestArea} next week.`);
  if (weeklyData.repeatedProblems?.length) recs.push(`Address the recurring issue: ${weeklyData.repeatedProblems[0]}.`);
  recs.push('Keep doing what worked in your strongest area this week.');
  return recs.slice(0, 3);
}

/** Monthly narrative summary — grounded strictly in stored monthly aggregates. */
export async function generateMonthlySummary(monthlyData) {
  const prompt = `Summarize this month in at most 4 short bullet-style sentences (max 20 words each), based only on this data:
Learning progress: ${JSON.stringify(monthlyData.learningProgress)}.
Office productivity: ${JSON.stringify(monthlyData.officeProductivity)}.
Exercise consistency: ${monthlyData.exerciseConsistencyPct}%.
Major achievements so far: ${monthlyData.majorAchievements?.join('; ') || 'none noted'}.
Major problems so far: ${monthlyData.majorProblems?.join('; ') || 'none noted'}.`;

  const text = await generateInsight({ system: SYSTEM_PROMPT, prompt, maxTokens: 300 });
  if (!text) return [];
  return text.split('\n').map((l) => l.replace(/^[-*\d.]+\s*/, '').trim()).filter(Boolean).slice(0, 4);
}
