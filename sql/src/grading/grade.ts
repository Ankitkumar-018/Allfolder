import { AsyncDatabase } from '@/db/async';
import { createSampleDatabase, formatCell, stripLiterals, type CellValue, type ExecOutcome, type ResultSet, type SqlDatabase } from '@/db/engine';
import { getExercise } from '@/exercises';
import type { SolutionSpec, VerifyStep } from './solutions';

export type GradeStatus = 'correct' | 'incorrect' | 'error';

export interface GradeResult {
  status: GradeStatus;
  message: string;
  details: string[];
}

export async function loadSolution(exerciseId: string): Promise<SolutionSpec | undefined> {
  const mod = await import('./solutions');
  return mod.SOLUTIONS[exerciseId];
}

type Cell = string;

function norm(v: CellValue): Cell {
  if (v === null) return 'NULL';
  if (typeof v === 'number') return String(Math.round(v * 1e6) / 1e6);
  if (v instanceof Uint8Array) return `blob:${v.length}`;
  return v;
}

function normRows(rows: CellValue[][]): Cell[][] {
  return rows.map((r) => r.map(norm));
}

function sortedKeys(rows: Cell[][]): string[] {
  return rows.map((r) => JSON.stringify(r)).sort();
}

export interface Comparison {
  equal: boolean;
  details: string[];
}

export function compareResultSets(student: ResultSet, expected: ResultSet, opts: { ordered?: boolean; strictColumns?: boolean }): Comparison {
  const details: string[] = [];
  if (student.columns.length !== expected.columns.length) {
    details.push(`Your result has ${student.columns.length} column${student.columns.length === 1 ? '' : 's'}, but the task needs ${expected.columns.length}.`);
    return { equal: false, details };
  }
  if (opts.strictColumns) {
    const a = student.columns.map((c) => c.toLowerCase());
    const b = expected.columns.map((c) => c.toLowerCase());
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      details.push(`Column names should be: ${expected.columns.join(', ')}.`);
      return { equal: false, details };
    }
  }
  if (student.totalRows !== expected.totalRows) {
    details.push(`Your query returned ${student.totalRows} row${student.totalRows === 1 ? '' : 's'}, but ${expected.totalRows} ${expected.totalRows === 1 ? 'was' : 'were'} expected.`);
    return { equal: false, details };
  }
  const a = normRows(student.rows);
  const b = normRows(expected.rows);
  if (opts.ordered) {
    const same = JSON.stringify(a) === JSON.stringify(b);
    if (!same) {
      const sameSet = JSON.stringify(sortedKeys(a)) === JSON.stringify(sortedKeys(b));
      details.push(sameSet ? 'The right rows came back, but in the wrong order. Check your ORDER BY.' : 'Some values differ from what the task expects. Re-read the conditions.');
    }
    return { equal: same, details };
  }
  const same = JSON.stringify(sortedKeys(a)) === JSON.stringify(sortedKeys(b));
  if (!same) details.push('The number of rows is right, but some rows or values differ. Re-check your conditions and the columns you selected.');
  return { equal: same, details };
}

function lastResult(out: ExecOutcome): ResultSet | undefined {
  return out.results[out.results.length - 1];
}

type Runner = { exec(sql: string): ExecOutcome | Promise<ExecOutcome> };

/** Run verify steps and produce a comparable text transcript. */
async function runVerify(db: Runner, steps: VerifyStep[]): Promise<string[]> {
  const transcript: string[] = [];
  for (const step of steps) {
    if (typeof step !== 'string') {
      const out = await db.exec(step.attempt);
      transcript.push(out.ok ? 'attempt: ok' : 'attempt: error');
      continue;
    }
    const out = await db.exec(step);
    if (!out.ok) {
      transcript.push(`error: ${out.error}`);
      continue;
    }
    const rs = lastResult(out);
    transcript.push(rs ? JSON.stringify([rs.columns.map((c) => c.toLowerCase()), sortedKeys(normRows(rs.rows))]) : 'no rows');
  }
  return transcript;
}

/** Keeps the grader's own reference database on the page thread: it only runs trusted solution SQL. */
async function openExpected(setup?: string): Promise<SqlDatabase> {
  return createSampleDatabase(setup);
}

export async function gradeSubmission(exerciseId: string, studentSql: string): Promise<GradeResult> {
  const exercise = getExercise(exerciseId);
  const spec = await loadSolution(exerciseId);
  if (!exercise || !spec) return { status: 'error', message: 'This exercise could not be graded.', details: [] };

  if (!studentSql.trim() || !stripLiterals(studentSql).trim()) {
    return { status: 'incorrect', message: 'Write a query before submitting.', details: [] };
  }

  // Student SQL runs in an isolated worker (when available) so a runaway query cannot freeze grading.
  const [studentDb, expectedDb] = await Promise.all([AsyncDatabase.open(exercise.setupSql), openExpected(exercise.setupSql)]);
  try {
    const studentOut = await studentDb.exec(studentSql);
    if (!studentOut.ok && studentOut.timedOut) {
      return { status: 'error', message: 'Your query ran for too long and was stopped before it could be graded.', details: ['Check for a missing join condition or an endless recursive query.'] };
    }
    if (!studentOut.ok) {
      return { status: 'error', message: `Your SQL could not run: ${studentOut.error}`, details: studentOut.hint ? [studentOut.hint] : [] };
    }
    const bare = stripLiterals(studentSql);
    for (const rule of spec.require ?? []) {
      if (!new RegExp(rule.pattern, 'i').test(bare)) {
        return { status: 'incorrect', message: rule.message, details: ['Your query ran, but it does not use the technique this exercise practises.'] };
      }
    }
    const expectedOut = expectedDb.exec(spec.solution);
    if (!expectedOut.ok) return { status: 'error', message: `Reference solution failed: ${expectedOut.error}`, details: [] };

    if (spec.mode === 'result') {
      const mine = lastResult(studentOut);
      if (!mine) {
        return { status: 'incorrect', message: 'Your SQL ran, but it did not return any rows to check.', details: ['End your answer with a SELECT query.'] };
      }
      const cmp = compareResultSets(mine, lastResult(expectedOut)!, { ordered: spec.ordered, strictColumns: spec.strictColumns });
      return cmp.equal
        ? { status: 'correct', message: 'Correct! Your query returns exactly the expected result.', details: [] }
        : { status: 'incorrect', message: 'Not quite. Your query ran, but the result is not what the task asks for.', details: cmp.details };
    }

    const steps = spec.verify ?? [];
    const mine = await runVerify(studentDb, steps);
    const want = await runVerify(expectedDb, steps);
    const bad = mine.findIndex((v, i) => v !== want[i]);
    if (bad === -1) return { status: 'correct', message: 'Correct! The database ends up in exactly the expected state.', details: [] };
    const step = steps[bad];
    const details =
      typeof step !== 'string'
        ? [`A test insert behaved differently: ${step.attempt.length > 90 ? step.attempt.slice(0, 90) + '…' : step.attempt} should ${want[bad] === 'attempt: ok' ? 'succeed' : 'be rejected'}, but it ${mine[bad] === 'attempt: ok' ? 'succeeded' : 'was rejected'}.`]
        : mine[bad].startsWith('error') ? ['A check on your changes failed. Did you create every table or column with the exact name asked for?']
        : ['The database state after your SQL differs from what the task asks for. Check which rows or columns your statements changed.'];
    return { status: 'incorrect', message: 'Not quite. Your SQL ran, but the resulting database is not what the task asks for.', details };
  } finally {
    studentDb.close();
    expectedDb.close();
  }
}

export { formatCell };
