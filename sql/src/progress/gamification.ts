import { SQL_CHAPTERS } from '@/curriculum';
import { EXERCISES } from '@/exercises';
import { QUIZZES } from '@/quizzes';
import { chapterProgress, dayKey, PASS_PERCENT, solvedExerciseCount, type ProgressState } from './storage';

// ───────────── XP and levels ─────────────

export const XP_PER_PAGE = 10;
const XP_PER_EXERCISE = { Beginner: 20, Intermediate: 35, Advanced: 50 } as const;
const XP_QUIZ_PASS = 40;
const XP_QUIZ_PERFECT = 20;

export function computeXp(state: ProgressState): number {
  let xp = Object.keys(state.completedSteps).length * XP_PER_PAGE;
  for (const e of EXERCISES) if (state.exercises[e.id]?.solved) xp += XP_PER_EXERCISE[e.difficulty];
  for (const q of QUIZZES) {
    const best = state.quizzes[q.id]?.best ?? 0;
    if (state.quizzes[q.id]?.attempts.length && best >= PASS_PERCENT) xp += XP_QUIZ_PASS + (best >= 100 ? XP_QUIZ_PERFECT : 0);
  }
  return xp;
}

export const LEVEL_TITLES = ['Newcomer', 'Query Rookie', 'Data Explorer', 'Join Wrangler', 'Subquery Sleuth', 'Window Watcher', 'CTE Crafter', 'Index Architect', 'SQL Sage', 'Grandmaster'];

/** XP needed to reach level L (level 1 starts at 0). Grows quadratically so early levels come quickly. */
const xpFor = (level: number) => 90 * (level - 1) ** 2;

export interface LevelInfo {
  level: number;
  title: string;
  xp: number;
  floor: number;
  ceiling: number;
  percent: number;
}

export function levelInfo(xp: number): LevelInfo {
  const level = Math.floor(Math.sqrt(xp / 90)) + 1;
  const floor = xpFor(level);
  const ceiling = xpFor(level + 1);
  return { level, title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)], xp, floor, ceiling, percent: Math.round(((xp - floor) / (ceiling - floor)) * 100) };
}

// ───────────── streaks and activity ─────────────

const DAY = 86_400_000;

export interface StreakInfo {
  current: number;
  best: number;
  /** Learned something today already. */
  today: boolean;
}

export function streakInfo(state: ProgressState, now = Date.now()): StreakInfo {
  const days = new Set(Object.keys(state.activity ?? {}));
  const today = days.has(dayKey(now));
  // A streak stays alive until the end of the day after the last activity.
  let cursor = today ? now : now - DAY;
  let current = 0;
  while (days.has(dayKey(cursor))) {
    current += 1;
    cursor -= DAY;
  }
  const sorted = [...days].sort();
  let best = 0;
  let run = 0;
  let prev: number | undefined;
  for (const d of sorted) {
    const t = new Date(`${d}T12:00:00`).getTime();
    run = prev !== undefined && Math.round((t - prev) / DAY) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  return { current, best: Math.max(best, current), today };
}

/** The last `count` days (oldest first) with their activity counts, for the heatmap. */
export function recentActivity(state: ProgressState, count: number, now = Date.now()): { key: string; count: number; date: Date }[] {
  return Array.from({ length: count }, (_, i) => {
    const t = now - (count - 1 - i) * DAY;
    const key = dayKey(t);
    return { key, count: state.activity?.[key] ?? 0, date: new Date(t) };
  });
}

// ───────────── achievements ─────────────

export interface Achievement {
  id: string;
  title: string;
  description: string;
  /** Emoji used as the badge face. */
  icon: string;
  check: (state: ProgressState) => { done: number; total: number };
}

const sqlChaptersWithin = (from: number, to: number) => SQL_CHAPTERS.filter((c) => Number(c.label) >= from && Number(c.label) <= to);
const chaptersDone = (state: ProgressState, from: number, to: number) => {
  const list = sqlChaptersWithin(from, to);
  return { done: list.filter((c) => chapterProgress(state, c).percent === 100).length, total: list.length };
};
const perfectQuizzes = (state: ProgressState) => QUIZZES.filter((q) => (state.quizzes[q.id]?.best ?? 0) >= 100).length;
const stepsDone = (state: ProgressState) => Object.keys(state.completedSteps).length;

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-step', title: 'First Step', description: 'Finish your first page.', icon: '🌱', check: (s) => ({ done: Math.min(stepsDone(s), 1), total: 1 }) },
  { id: 'getting-going', title: 'Getting Going', description: 'Finish 25 pages.', icon: '🚶', check: (s) => ({ done: Math.min(stepsDone(s), 25), total: 25 }) },
  { id: 'dedicated', title: 'Dedicated Learner', description: 'Finish 150 pages.', icon: '📚', check: (s) => ({ done: Math.min(stepsDone(s), 150), total: 150 }) },
  { id: 'first-solve', title: 'It Works!', description: 'Solve your first practice problem.', icon: '✅', check: (s) => ({ done: Math.min(solvedExerciseCount(s), 1), total: 1 }) },
  { id: 'problem-solver', title: 'Problem Solver', description: 'Solve 15 practice problems.', icon: '🧩', check: (s) => ({ done: Math.min(solvedExerciseCount(s), 15), total: 15 }) },
  { id: 'query-machine', title: 'Query Machine', description: 'Solve 50 practice problems.', icon: '⚙️', check: (s) => ({ done: Math.min(solvedExerciseCount(s), 50), total: 50 }) },
  { id: 'quiz-ace', title: 'Quiz Ace', description: 'Score 100% on a quiz.', icon: '🎯', check: (s) => ({ done: Math.min(perfectQuizzes(s), 1), total: 1 }) },
  { id: 'streak-3', title: 'On a Roll', description: 'Learn three days in a row.', icon: '🔥', check: (s) => ({ done: Math.min(streakInfo(s).best, 3), total: 3 }) },
  { id: 'streak-7', title: 'Week Warrior', description: 'Learn seven days in a row.', icon: '⚡', check: (s) => ({ done: Math.min(streakInfo(s).best, 7), total: 7 }) },
  { id: 'beginner', title: 'Beginner Graduate', description: 'Complete chapters 1 to 4: querying, filtering and organising.', icon: '🎓', check: (s) => chaptersDone(s, 1, 4) },
  { id: 'intermediate', title: 'Intermediate Graduate', description: 'Complete chapters 5 to 11: joins, subqueries, tables and windows.', icon: '🛠️', check: (s) => chaptersDone(s, 5, 11) },
  { id: 'advanced', title: 'Advanced Graduate', description: 'Complete chapters 12 to 17: CTEs, performance, design and the capstone.', icon: '🚀', check: (s) => chaptersDone(s, 12, 17) },
  { id: 'sql-master', title: 'SQL Master', description: 'Complete every chapter of the SQL course.', icon: '👑', check: (s) => chaptersDone(s, 1, 99) },
];

export const isEarned = (a: Achievement, state: ProgressState) => {
  const { done, total } = a.check(state);
  return total > 0 && done >= total;
};

export const earnedAchievements = (state: ProgressState) => ACHIEVEMENTS.filter((a) => isEarned(a, state));

// ───────────── course levels ─────────────

export interface CourseLevel {
  id: 'beginner' | 'intermediate' | 'advanced';
  name: string;
  blurb: string;
  from: number;
  to: number;
}

/** The SQL course is split into three bands so a learner always knows where they stand. */
export const SQL_LEVELS: CourseLevel[] = [
  { id: 'beginner', name: 'Beginner', blurb: 'Read, filter, summarise and sort data.', from: 1, to: 4 },
  { id: 'intermediate', name: 'Intermediate', blurb: 'Join tables, nest queries, change data and design structure.', from: 5, to: 11 },
  { id: 'advanced', name: 'Advanced', blurb: 'Functions, CTEs, patterns, performance and real projects.', from: 12, to: 17 },
];

export const levelOfChapter = (label: string | number | undefined): CourseLevel | undefined => {
  const n = Number(label);
  return Number.isFinite(n) ? SQL_LEVELS.find((l) => n >= l.from && n <= l.to) : undefined;
};
