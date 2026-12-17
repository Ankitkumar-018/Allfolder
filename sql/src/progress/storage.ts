import { STEPS, ALL_LESSONS, courseLessons, courseSteps, stepsOfLesson, type Chapter, type CourseId, type Step } from '@/curriculum';
import { EXERCISES, exerciseCourse } from '@/exercises';
import { readStorage, writeStorage, removeStorage } from '@/lib/storage';

export const PROGRESS_KEY = 'sqla.progress.v1';
export const PASS_PERCENT = 60;

export interface ExerciseProgress {
  attempts: number;
  solved: boolean;
  solvedAt?: number;
  lastQuery?: string;
  lastAttemptAt?: number;
}

export interface QuizAttempt {
  at: number;
  correct: number;
  total: number;
  percent: number;
}

export interface QuizProgress {
  attempts: QuizAttempt[];
  best: number;
}

export interface ProgressState {
  version: 1;
  completedSteps: Record<string, number>;
  exercises: Record<string, ExerciseProgress>;
  quizzes: Record<string, QuizProgress>;
  lastVisited?: { stepId: string; at: number };
  current?: { chapter: number; lessonId: string; stepId: string };
  /** Learning activity per local day ("YYYY-MM-DD" -> number of things done). Drives the streak and heatmap. */
  activity?: Record<string, number>;
  /** Achievements already awarded ("id" -> when). */
  badges?: Record<string, number>;
}

/** Local calendar day key, e.g. "2024-06-01". */
export const dayKey = (at: number): string => {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function bumpActivity(state: ProgressState, at: number): ProgressState {
  const key = dayKey(at);
  return { ...state, activity: { ...(state.activity ?? {}), [key]: (state.activity?.[key] ?? 0) + 1 } };
}

export const emptyProgress = (): ProgressState => ({ version: 1, completedSteps: {}, exercises: {}, quizzes: {} });

// ───────────── persistence ─────────────

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Validate untrusted JSON from storage into a ProgressState, dropping anything malformed. */
export function sanitizeProgress(raw: unknown): ProgressState {
  const state = emptyProgress();
  if (!isRecord(raw)) return state;
  if (isRecord(raw.completedSteps)) {
    for (const [k, v] of Object.entries(raw.completedSteps)) if (typeof v === 'number') state.completedSteps[k] = v;
  }
  // Older saves recorded whole lessons ("2.4"). Lessons are now split into pages: carry the completion over.
  for (const [key, at] of Object.entries({ ...state.completedSteps })) {
    const pages = stepsOfLesson(key);
    if (pages.length > 0 && !pages.some((p) => p.id === key)) {
      for (const p of pages) state.completedSteps[p.id] = at;
      delete state.completedSteps[key];
    }
  }
  if (isRecord(raw.exercises)) {
    for (const [k, v] of Object.entries(raw.exercises)) {
      if (!isRecord(v)) continue;
      state.exercises[k] = {
        attempts: typeof v.attempts === 'number' ? v.attempts : 0,
        solved: v.solved === true,
        solvedAt: typeof v.solvedAt === 'number' ? v.solvedAt : undefined,
        lastQuery: typeof v.lastQuery === 'string' ? v.lastQuery : undefined,
        lastAttemptAt: typeof v.lastAttemptAt === 'number' ? v.lastAttemptAt : undefined,
      };
    }
  }
  if (isRecord(raw.quizzes)) {
    for (const [k, v] of Object.entries(raw.quizzes)) {
      if (!isRecord(v) || !Array.isArray(v.attempts)) continue;
      const attempts: QuizAttempt[] = v.attempts
        .filter(isRecord)
        .filter((a) => typeof a.at === 'number' && typeof a.correct === 'number' && typeof a.total === 'number' && typeof a.percent === 'number')
        .map((a) => ({ at: a.at as number, correct: a.correct as number, total: a.total as number, percent: a.percent as number }));
      state.quizzes[k] = { attempts, best: attempts.reduce((m, a) => Math.max(m, a.percent), 0) };
    }
  }
  if (isRecord(raw.activity)) {
    const activity: Record<string, number> = {};
    for (const [k, v] of Object.entries(raw.activity)) if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && v > 0) activity[k] = v;
    if (Object.keys(activity).length) state.activity = activity;
  }
  if (isRecord(raw.badges)) {
    const badges: Record<string, number> = {};
    for (const [k, v] of Object.entries(raw.badges)) if (typeof v === 'number') badges[k] = v;
    if (Object.keys(badges).length) state.badges = badges;
  }
  if (isRecord(raw.lastVisited) && typeof raw.lastVisited.stepId === 'string' && typeof raw.lastVisited.at === 'number') {
    state.lastVisited = { stepId: raw.lastVisited.stepId, at: raw.lastVisited.at };
  }
  if (isRecord(raw.current) && typeof raw.current.chapter === 'number' && typeof raw.current.lessonId === 'string' && typeof raw.current.stepId === 'string') {
    state.current = { chapter: raw.current.chapter, lessonId: raw.current.lessonId, stepId: raw.current.stepId };
  }
  return state;
}

export function loadProgress(): ProgressState {
  const text = readStorage(PROGRESS_KEY);
  if (!text) return emptyProgress();
  try {
    return sanitizeProgress(JSON.parse(text));
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(state: ProgressState): boolean {
  return writeStorage(PROGRESS_KEY, JSON.stringify(state));
}

export function clearProgress() {
  removeStorage(PROGRESS_KEY);
}

// ───────────── pure updates ─────────────

export function markStepComplete(state: ProgressState, stepId: string, at = Date.now()): ProgressState {
  if (state.completedSteps[stepId]) return state;
  return bumpActivity({ ...state, completedSteps: { ...state.completedSteps, [stepId]: at } }, at);
}

export function unmarkStep(state: ProgressState, stepId: string): ProgressState {
  if (!state.completedSteps[stepId]) return state;
  const { [stepId]: _removed, ...rest } = state.completedSteps;
  return { ...state, completedSteps: rest };
}

export function visitStep(state: ProgressState, step: Step, at = Date.now()): ProgressState {
  if (state.lastVisited?.stepId === step.id && state.current?.stepId === step.id) return state;
  return { ...state, lastVisited: { stepId: step.id, at }, current: { chapter: step.chapterNumber, lessonId: step.lessonId, stepId: step.id } };
}

export function recordExerciseAttempt(state: ProgressState, exerciseId: string, solved: boolean, query: string, at = Date.now()): ProgressState {
  const prev = state.exercises[exerciseId];
  const next: ExerciseProgress = {
    attempts: (prev?.attempts ?? 0) + 1,
    solved: prev?.solved === true || solved,
    solvedAt: prev?.solvedAt ?? (solved ? at : undefined),
    lastQuery: query.slice(0, 5000),
    lastAttemptAt: at,
  };
  const updated = { ...state, exercises: { ...state.exercises, [exerciseId]: next } };
  return solved && !prev?.solved ? bumpActivity(updated, at) : updated;
}

export function recordQuizAttempt(state: ProgressState, quizId: string, score: { correct: number; total: number; percent: number }, at = Date.now()): ProgressState {
  const prev = state.quizzes[quizId];
  const attempts = [...(prev?.attempts ?? []), { at, correct: score.correct, total: score.total, percent: score.percent }].slice(-50);
  return bumpActivity({ ...state, quizzes: { ...state.quizzes, [quizId]: { attempts, best: Math.max(prev?.best ?? 0, score.percent) } } }, at);
}

// ───────────── selectors ─────────────

export const isStepComplete = (state: ProgressState, stepId: string) => Boolean(state.completedSteps[stepId]);

export function isLessonComplete(state: ProgressState, lessonId: string): boolean {
  const steps = stepsOfLesson(lessonId);
  return steps.length > 0 && steps.every((s) => isStepComplete(state, s.id));
}

export interface Fraction {
  done: number;
  total: number;
  percent: number;
}

/** Any progress at all shows as at least 1%, so a first completed page is visible. */
const fraction = (done: number, total: number): Fraction => ({ done, total, percent: total === 0 ? 0 : done > 0 ? Math.max(1, Math.round((done / total) * 100)) : 0 });

export function chapterProgress(state: ProgressState, chapter: Chapter): Fraction {
  const steps = STEPS.filter((s) => s.chapterNumber === chapter.number);
  return fraction(steps.filter((s) => isStepComplete(state, s.id)).length, steps.length);
}

export function overallProgress(state: ProgressState, courseId?: CourseId): Fraction {
  const steps = courseId ? courseSteps(courseId) : STEPS;
  return fraction(steps.filter((s) => isStepComplete(state, s.id)).length, steps.length);
}

export function completedLessonCount(state: ProgressState, courseId?: CourseId): number {
  const lessons = courseId ? courseLessons(courseId) : ALL_LESSONS;
  return lessons.filter((l) => isLessonComplete(state, l.id)).length;
}

const inCourse = (courseId?: CourseId) => (e: { lessonId: string }) => !courseId || exerciseCourse(e) === courseId;

export function solvedExerciseCount(state: ProgressState, courseId?: CourseId): number {
  return EXERCISES.filter(inCourse(courseId)).filter((e) => state.exercises[e.id]?.solved).length;
}

export function attemptedExerciseCount(state: ProgressState, courseId?: CourseId): number {
  return EXERCISES.filter(inCourse(courseId)).filter((e) => (state.exercises[e.id]?.attempts ?? 0) > 0).length;
}

export function quizBestScore(state: ProgressState, quizId: string): number | undefined {
  return state.quizzes[quizId]?.attempts.length ? state.quizzes[quizId].best : undefined;
}

/** Where "Continue Learning" should go. */
export function continueStep(state: ProgressState, courseId?: CourseId): Step {
  const pool = courseId ? courseSteps(courseId) : STEPS;
  const found = state.lastVisited ? pool.find((s) => s.id === state.lastVisited!.stepId) : undefined;
  if (found) {
    if (!isStepComplete(state, found.id)) return found;
    const idx = pool.indexOf(found);
    const after = pool.slice(idx + 1).find((s) => !isStepComplete(state, s.id));
    if (after) return after;
    return pool.find((s) => !isStepComplete(state, s.id)) ?? found;
  }
  return pool.find((s) => !isStepComplete(state, s.id)) ?? pool[0];
}

