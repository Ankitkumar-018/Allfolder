// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { CHAPTERS, STEPS, stepsOfLesson } from '@/curriculum';
import { EXERCISES } from '@/exercises';
import {
  PROGRESS_KEY, chapterProgress, completedLessonCount, continueStep, emptyProgress, isLessonComplete, loadProgress, markStepComplete,
  overallProgress, quizBestScore, recordExerciseAttempt, recordQuizAttempt, sanitizeProgress, saveProgress, solvedExerciseCount, unmarkStep, visitStep,
} from '@/progress/storage';

beforeEach(() => window.localStorage.clear());

describe('progress state updates', () => {
  it('marks and unmarks steps and derives overall / chapter progress', () => {
    let p = emptyProgress();
    expect(overallProgress(p)).toMatchObject({ done: 0, total: STEPS.length, percent: 0 });
    const pages = [...stepsOfLesson('1.1'), ...stepsOfLesson('1.2')];
    expect(pages.length).toBeGreaterThan(4); // lessons are split into short pages
    for (const s of pages) p = markStepComplete(p, s.id);
    expect(chapterProgress(p, CHAPTERS[0])).toEqual({ done: pages.length, total: pages.length, percent: 100 });
    expect(overallProgress(p).done).toBe(pages.length);
    expect(isLessonComplete(p, '1.1')).toBe(true);
    expect(completedLessonCount(p)).toBe(2);
    p = unmarkStep(p, stepsOfLesson('1.2')[0].id);
    expect(isLessonComplete(p, '1.2')).toBe(false);
    expect(chapterProgress(p, CHAPTERS[0]).percent).toBeLessThan(100);
  });

  it('a lesson with items is complete only when every item is', () => {
    let p = emptyProgress();
    const items = STEPS.filter((s) => s.lessonId === '2.3');
    expect(items.length).toBe(12);
    for (const s of items.slice(0, -1)) p = markStepComplete(p, s.id);
    expect(isLessonComplete(p, '2.3')).toBe(false);
    p = markStepComplete(p, items.at(-1)!.id);
    expect(isLessonComplete(p, '2.3')).toBe(true);
  });

  it('tracks exercise attempts and solves without losing earlier solves', () => {
    const id = EXERCISES[0].id;
    let p = recordExerciseAttempt(emptyProgress(), id, false, 'SELECT 1', 1000);
    expect(p.exercises[id]).toMatchObject({ attempts: 1, solved: false, lastQuery: 'SELECT 1' });
    p = recordExerciseAttempt(p, id, true, 'SELECT 2', 2000);
    expect(p.exercises[id]).toMatchObject({ attempts: 2, solved: true, solvedAt: 2000 });
    p = recordExerciseAttempt(p, id, false, 'SELECT 3', 3000);
    expect(p.exercises[id]).toMatchObject({ attempts: 3, solved: true, solvedAt: 2000 });
    expect(solvedExerciseCount(p)).toBe(1);
  });

  it('keeps every quiz attempt and the best score', () => {
    let p = recordQuizAttempt(emptyProgress(), 'quiz-not', { correct: 2, total: 5, percent: 40 }, 1);
    p = recordQuizAttempt(p, 'quiz-not', { correct: 5, total: 5, percent: 100 }, 2);
    p = recordQuizAttempt(p, 'quiz-not', { correct: 3, total: 5, percent: 60 }, 3);
    expect(p.quizzes['quiz-not'].attempts.map((a) => a.percent)).toEqual([40, 100, 60]);
    expect(quizBestScore(p, 'quiz-not')).toBe(100);
    expect(quizBestScore(p, 'other')).toBeUndefined();
  });

  it('records the last visited and current lesson, and Continue Learning resumes there', () => {
    let p = emptyProgress();
    expect(continueStep(p).id).toBe(STEPS[0].id);
    const [first, second] = stepsOfLesson('3.2');
    p = visitStep(p, first, 5);
    expect(p.lastVisited).toEqual({ stepId: first.id, at: 5 });
    expect(p.current).toEqual({ chapter: 3, lessonId: '3.2', stepId: first.id });
    expect(continueStep(p).id).toBe(first.id);
    p = markStepComplete(p, first.id);
    expect(continueStep(p).id).toBe(second.id);
  });

  it('Continue Learning skips completed steps and falls back to the first unfinished one', () => {
    let p = emptyProgress();
    for (const s of STEPS) p = markStepComplete(p, s.id);
    const missed = stepsOfLesson('1.2')[1].id;
    p = unmarkStep(p, missed);
    p = visitStep(p, STEPS.at(-1)!);
    expect(continueStep(p).id).toBe(missed);
  });
});

describe('progress persistence', () => {
  it('survives a "browser restart": save then load gives the same state', () => {
    let p = markStepComplete(emptyProgress(), stepsOfLesson('1.1')[0].id, 10);
    p = recordExerciseAttempt(p, 'ex-first-query', true, 'SELECT * FROM products', 20);
    p = recordQuizAttempt(p, 'quiz-ch1', { correct: 4, total: 5, percent: 80 }, 30);
    p = visitStep(p, STEPS[3], 40);
    expect(saveProgress(p)).toBe(true);
    expect(JSON.parse(window.localStorage.getItem(PROGRESS_KEY)!).completedSteps[stepsOfLesson('1.1')[0].id]).toBe(10);
    expect(loadProgress()).toEqual(p);
  });

  it('starts empty when nothing is stored or the data is corrupt', () => {
    expect(loadProgress()).toEqual(emptyProgress());
    window.localStorage.setItem(PROGRESS_KEY, '{not json');
    expect(loadProgress()).toEqual(emptyProgress());
  });

  it('drops malformed entries instead of crashing', () => {
    const p = sanitizeProgress({
      completedSteps: { '1.1': 5, bad: 'x' },
      exercises: { a: { attempts: 'many', solved: 'yes' }, b: 7 },
      quizzes: { q: { attempts: [{ at: 1, correct: 1, total: 2, percent: 50 }, { nope: true }] }, r: 3 },
      lastVisited: { stepId: 7 },
    });
    // '1.1' is a legacy whole-lesson key: it is carried over to every page of that lesson
    expect(Object.keys(p.completedSteps).sort()).toEqual(stepsOfLesson('1.1').map((s) => s.id).sort());
    expect(p.completedSteps[stepsOfLesson('1.1')[0].id]).toBe(5);
    expect(p.exercises.a).toMatchObject({ attempts: 0, solved: false });
    expect(p.exercises.b).toBeUndefined();
    expect(p.quizzes.q.attempts).toHaveLength(1);
    expect(p.quizzes.q.best).toBe(50);
    expect(p.quizzes.r).toBeUndefined();
    expect(p.lastVisited).toBeUndefined();
    expect(sanitizeProgress(null)).toEqual(emptyProgress());
    expect(sanitizeProgress([1, 2])).toEqual(emptyProgress());
  });
});
