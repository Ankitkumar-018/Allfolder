// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { QUIZZES, scoreQuiz, type QuizAnswers } from '@/quizzes';
import { SqlDatabase } from '@/db/engine';

describe('quiz data', () => {
  it('has unique ids and well-formed questions', () => {
    const ids = new Set<string>();
    for (const quiz of QUIZZES) {
      expect(quiz.questions.length).toBeGreaterThanOrEqual(4);
      for (const qu of quiz.questions) {
        expect(ids.has(qu.id)).toBe(false);
        ids.add(qu.id);
        expect(qu.options.length).toBeGreaterThanOrEqual(2);
        expect(qu.answer).toBeGreaterThanOrEqual(0);
        expect(qu.answer).toBeLessThan(qu.options.length);
        expect(qu.explanation.length).toBeGreaterThan(10);
      }
    }
  });

  it('covers every question type', () => {
    const types = new Set(QUIZZES.flatMap((q) => q.questions.map((x) => x.type)));
    expect([...types].sort()).toEqual(['multiple-choice', 'predict-output', 'query-interpretation', 'sql-result', 'true-false']);
  });

  it('stated answers match what SQLite actually returns', async () => {
    const base = await SqlDatabase.create();
    for (const quiz of QUIZZES) {
      const db = base;
      for (const qu of quiz.questions) {
        if (!qu.verify) continue;
        const out = db.exec(qu.verify.sql);
        expect(out.ok, `${quiz.id}/${qu.id}`).toBe(true);
        if (!out.ok) continue;
        const rs = out.results[0];
        if (qu.verify.rowCount !== undefined) expect(rs.totalRows, `${quiz.id}/${qu.id} rows`).toBe(qu.verify.rowCount);
        if (qu.verify.firstCell !== undefined) expect(rs.rows[0][0], `${quiz.id}/${qu.id} cell`).toBe(qu.verify.firstCell);
        // Numeric answers named in the options must include the real value.
        if (typeof qu.verify.firstCell === 'number' && qu.type !== 'true-false') expect(parseFloat(qu.options[qu.answer]), `${quiz.id}/${qu.id} option`).toBe(qu.verify.firstCell);
      }
    }
  });
});

describe('quiz scoring', () => {
  const quiz = QUIZZES[0];
  it('scores all-correct as 100%', () => {
    const answers: QuizAnswers = Object.fromEntries(quiz.questions.map((x) => [x.id, x.answer]));
    const s = scoreQuiz(quiz, answers);
    expect(s).toMatchObject({ correct: quiz.questions.length, total: quiz.questions.length, percent: 100, unanswered: 0 });
  });
  it('scores wrong and missing answers', () => {
    const [a, b, ...rest] = quiz.questions;
    const answers: QuizAnswers = { [a.id]: a.answer, [b.id]: (b.answer + 1) % b.options.length };
    const s = scoreQuiz(quiz, answers);
    expect(s.correct).toBe(1);
    expect(s.unanswered).toBe(rest.length);
    expect(s.perQuestion[a.id]).toBe(true);
    expect(s.perQuestion[b.id]).toBe(false);
    expect(s.percent).toBe(Math.round((1 / quiz.questions.length) * 100));
  });
  it('scores an empty attempt as 0', () => {
    expect(scoreQuiz(quiz, {}).percent).toBe(0);
  });
});
