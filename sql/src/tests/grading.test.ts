// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { EXERCISES as ALL_EXERCISES, getExercise } from '@/exercises';
import { gradeSubmission } from '@/grading/grade';
import { SOLUTIONS } from '@/grading/solutions';

// Python exercises are graded by the Python engine: see python-content.test.ts
const EXERCISES = ALL_EXERCISES.filter((e) => e.language !== 'python');

describe('exercise library', () => {
  it('has unique ids and a hidden solution for every exercise', () => {
    const ids = EXERCISES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of EXERCISES) {
      expect(SOLUTIONS[e.id], e.id).toBeDefined();
      expect(e.statement.length).toBeGreaterThan(20);
      expect(e.hints.length).toBeGreaterThan(0);
      expect(e.starter).toBeTypeOf('string');
    }
    expect(Object.keys(SOLUTIONS).sort()).toEqual([...ids].sort());
  });

  it('does not expose solutions on the student-facing exercise objects', () => {
    for (const e of EXERCISES) {
      expect(e).not.toHaveProperty('solution');
      expect(e).not.toHaveProperty('verify');
    }
  });

  it.each(EXERCISES.map((e) => [e.id]))('%s: reference solution is graded correct', async (id) => {
    const res = await gradeSubmission(id, SOLUTIONS[id].solution);
    expect(res.status).toBe('correct');
  });

  it.each(EXERCISES.map((e) => [e.id]))('%s: starter query is not graded correct', async (id) => {
    const res = await gradeSubmission(id, getExercise(id)!.starter);
    expect(res.status).not.toBe('correct');
  });
});
