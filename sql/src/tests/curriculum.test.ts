// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, CHAPTERS, STEPS, STEP_MAP, courseLessons, datasetSetup, resolveStep, adjacentSteps, stepsOfLesson } from '@/curriculum';
import { getExercise } from '@/exercises';
import { getQuiz } from '@/quizzes';
import { REFERENCE_MAP, REFERENCE } from '@/reference/entries';
import { createSampleDatabase } from '@/db/engine';

/** The specification, copied verbatim: chapter -> lesson titles in order. */
const SPEC: [string, [string, string][]][] = [
  ['Introduction to SQL', [['1.1', 'Getting Started'], ['1.2', 'SQL SELECT']]],
  ['Filter Records', [['2.1', 'Filtering in SQL'], ['2.2', 'SELECT WHERE'], ['2.3', 'AND, OR, and NOT'], ['2.4', 'IN and BETWEEN'], ['2.5', 'LIKE'], ['2.6', 'Wildcards'], ['2.7', 'LIMIT'], ['2.8', 'Recap: Filter Records']]],
  ['SQL Aggregate Functions', [['3.1', 'SQL Aggregate Functions'], ['3.2', 'MIN() and MAX()'], ['3.3', 'COUNT()'], ['3.4', 'SUM() and AVG()'], ['3.5', 'Recap: SQL Aggregate Functions']]],
  ['Organize Records', [['4.1', 'Organizing in SQL'], ['4.2', 'ORDER BY'], ['4.3', 'GROUP BY'], ['4.4', 'HAVING'], ['4.5', 'SQL CASE'], ['4.6', 'Recap: Organize Records']]],
  ['SQL JOINs', [['5.1', 'SQL JOINs'], ['5.2', 'INNER JOIN'], ['5.3', 'LEFT JOIN'], ['5.4', 'RIGHT JOIN'], ['5.5', 'FULL JOIN'], ['5.6', 'Recap: SQL JOINs']]],
  ['Subquery', [['6.1', 'Subquery'], ['6.2', 'Recap: SQL Subquery']]],
  ['Insert, Update & Delete', [['7.1', 'INSERT INTO'], ['7.2', 'UPDATE'], ['7.3', 'DELETE FROM'], ['7.4', 'Recap: Insert, Update, and Delete']]],
  ['Working With Tables', [['8.1', 'Working With Tables'], ['8.2', 'CREATE TABLE'], ['8.3', 'ALTER TABLE'], ['8.4', 'DROP TABLE'], ['8.5', 'Recap: Working With Tables']]],
  ['Constraints', [['9.1', 'Constraints'], ['9.2', 'NOT NULL Constraint'], ['9.3', 'UNIQUE Constraint'], ['9.4', 'PRIMARY KEY'], ['9.5', 'FOREIGN KEY'], ['9.6', 'Recap: Constraints']]],
  ['SQL Window Functions', [['10.1', 'SQL Window Functions'], ['10.2', 'Aggregate Window Functions'], ['10.3', 'Ranking Window Functions'], ['10.4', 'Analytic Window Functions'], ['10.5', 'Recap: SQL Window Functions']]],
  ['Additional Topics', [['11.1', 'SQL Views'], ['11.2', 'SQL Commands'], ['11.3', "What's next?"]]],
  ['Functions & Data Types', [['12.1', 'Text Functions'], ['12.2', 'Numbers & Type Conversion'], ['12.3', 'Dates & Times'], ['12.4', 'Handling NULL'], ['12.5', 'Recap: Functions & Data Types']]],
  ['Advanced Joins & Set Operations', [['13.1', 'Self JOIN'], ['13.2', 'CROSS JOIN & Joining Many Tables'], ['13.3', 'UNION, INTERSECT & EXCEPT'], ['13.4', 'Recap: Advanced Joins & Set Operations']]],
  ['CTEs & Advanced Subqueries', [['14.1', 'Common Table Expressions (WITH)'], ['14.2', 'Correlated Subqueries & EXISTS'], ['14.3', 'Recursive CTEs'], ['14.4', 'Recap: CTEs & Advanced Subqueries']]],
  ['Query Mastery: Execution & Patterns', [['15.1', 'How SQL Really Runs a Query'], ['15.2', 'Analytical Patterns'], ['15.3', 'Recap: Execution & Patterns']]],
  ['Performance, Transactions & Design', [['16.1', 'Indexes & Query Plans'], ['16.2', 'Transactions & Upserts'], ['16.3', 'Database Design & Normalization'], ['16.4', 'Recap: Performance, Transactions & Design']]],
  ['Capstone & Interview Prep', [['17.1', 'Capstone: Shop Analytics'], ['17.2', 'Interview Questions']]],
];

const ITEMS_2_3 = [
  'AND, OR, and NOT', 'SQL AND Operator', 'SQL OR Operator', 'Quiz: Filtering User by State',
  'Practice: Find Expensive Products', 'Practice: Select Product with Quantity 25 Or Are Cheap', 'SQL NOT Operator',
  'Quiz: Using NOT in Conditions', 'Practice: Exclude Products Whose Quantity is 25', 'Combining AND, OR, and NOT',
  'Example: Exclude Customers from UAE', 'Quiz: Combining Conditions',
];

describe('curriculum structure', () => {
  it('has all 17 chapters and every specified lesson in order', () => {
    expect(CHAPTERS).toHaveLength(17);
    SPEC.forEach(([title, lessons], i) => {
      const chapter = CHAPTERS[i];
      expect(chapter.label ?? String(chapter.number)).toBe(String(i + 1));
      expect(chapter.title).toBe(title);
      expect(chapter.lessons.map((l) => [l.id, l.title])).toEqual(lessons);
    });
    expect(courseLessons('sql').length).toBe(SPEC.reduce((n, [, l]) => n + l.length, 0));
  });

  it('lesson 2.3 contains the specified items in order', () => {
    const lesson = CHAPTERS[1].lessons.find((l) => l.id === '2.3')!;
    expect(lesson.items!.map((i) => i.title)).toEqual(ITEMS_2_3);
  });

  it('flattens into unique, routable steps with working previous/next', () => {
    const ids = new Set(STEPS.map((s) => s.id));
    expect(ids.size).toBe(STEPS.length);
    expect(new Set(STEPS.map((s) => s.path)).size).toBe(STEPS.length);
    STEPS.forEach((s, i) => {
      const [lessonId, slug] = s.id.split('/');
      expect(resolveStep(lessonId, slug)).toBe(s);
      const { prev, next } = adjacentSteps(s.id);
      expect(prev).toBe(STEPS[i - 1]);
      expect(next).toBe(STEPS[i + 1]);
    });
    expect(resolveStep('2.3')).toBe(STEP_MAP['2.3/and-or-not']);
    expect(resolveStep('3.2')).toBe(STEP_MAP['3.2/introduction']);
    expect(resolveStep('99.9')).toBeUndefined();
    expect(resolveStep('1.1', 'nope')).toBeUndefined();
    expect(adjacentSteps(STEPS[0].id).prev).toBeUndefined();
    expect(adjacentSteps(STEPS[STEPS.length - 1].id).next).toBeUndefined();
  });

  it('splits every lesson into short, single-purpose pages', () => {
    for (const lesson of ALL_LESSONS) {
      const pages = stepsOfLesson(lesson.id);
      expect(pages.length, lesson.id).toBeGreaterThanOrEqual(3);
      expect(pages.every((p) => p.lessonSteps === pages.length)).toBe(true);
      expect(pages.map((p) => p.position), lesson.id).toEqual(pages.map((_, i) => i + 1));
    }
  });

  it('gives every lesson real content and valid references', () => {
    for (const lesson of ALL_LESSONS) {
      const pages = stepsOfLesson(lesson.id);
      const kinds = pages.map((p) => p.kind);
      const content = pages.map((p) => p.content);
      for (const c of content) {
        for (const id of c.exercises ?? []) expect(getExercise(id), `${lesson.id} -> ${id}`).toBeDefined();
        if (c.quizId) expect(getQuiz(c.quizId), `${lesson.id} quiz`).toBeDefined();
        for (const r of c.related ?? []) expect(REFERENCE_MAP[r], `${lesson.id} related ${r}`).toBeDefined();
      }
      const has = (f: (c: (typeof content)[number]) => boolean) => content.some(f);
      if (lesson.id === '2.3') {
        // hand-written pages: concepts, quizzes, practice and a worked example
        for (const k of ['concept', 'quiz', 'practice', 'example']) expect(kinds, `${lesson.id} ${k}`).toContain(k);
        continue;
      }
      expect(kinds[0], lesson.id).toBe('intro');
      const first = pages[0].content;
      expect((first.intro ?? '').length, `${lesson.id} intro`).toBeGreaterThan(40);
      expect(has((c) => (c.examples?.length ?? 0) > 0), `${lesson.id} examples`).toBe(true);
      expect(has((c) => Boolean(c.tryIt)), `${lesson.id} try it`).toBe(true);
      expect(has((c) => (c.exercises?.length ?? 0) > 0), `${lesson.id} practice`).toBe(true);
      if (lesson.kind === 'lesson') {
        expect((first.objectives ?? []).length, `${lesson.id} objectives`).toBeGreaterThan(1);
        expect(kinds, `${lesson.id} concept`).toContain('concept');
        expect(kinds, `${lesson.id} syntax`).toContain('syntax');
        expect(kinds, `${lesson.id} mistakes`).toContain('mistakes');
      } else {
        for (const k of ['summary', 'revision', 'quiz']) expect(kinds, `${lesson.id} ${k}`).toContain(k);
      }
    }
  });

  it('interleaves practice with examples so students practise as they learn', () => {
    const pages = stepsOfLesson('4.2');
    const firstPractice = pages.findIndex((p) => p.kind === 'practice');
    const lastExample = pages.map((p) => p.kind).lastIndexOf('example');
    expect(firstPractice).toBeGreaterThan(-1);
    expect(firstPractice, 'a practice page appears before the final example').toBeLessThan(lastExample);
  });

  it('references every exercise and quiz from at least one lesson', () => {
    const usedEx = new Set(STEPS.flatMap((s) => s.content.exercises ?? []));
    const usedQuiz = new Set(STEPS.map((s) => s.content.quizId).filter(Boolean));
    for (const ex of ['ex-first-query', 'ex-capstone-top-customers', 'ex-recap-window']) expect(usedEx.has(ex)).toBe(true);
    for (const id of ['quiz-filter-state', 'quiz-not', 'quiz-combining', 'quiz-ch1', 'quiz-ch11']) expect(usedQuiz.has(id)).toBe(true);
  });

  it('does not reuse the same intro text across lessons', () => {
    const intros = STEPS.map((s) => s.content.intro).filter((x): x is string => Boolean(x));
    expect(new Set(intros).size).toBe(intros.length);
  });
});

describe('every lesson example really runs on SQLite', () => {
  const cases = STEPS.flatMap((s) => [
    ...(s.content.examples ?? []).map((e, i) => ({ name: `${s.id} example ${i + 1}: ${e.title}`, setup: datasetSetup(s.courseId), sql: e.sql, after: e.after?.sql, expectError: !!e.expectError })),
    ...(s.content.tryIt ? [{ name: `${s.id} try-it`, setup: datasetSetup(s.courseId), sql: s.content.tryIt.sql, after: undefined, expectError: !!s.content.tryIt.expectError }] : []),
  ]);
  it('has examples to check', () => expect(cases.length).toBeGreaterThan(100));
  it.each(cases.map((c) => [c.name, c] as const))('%s', async (_name, c) => {
    const db = await createSampleDatabase(c.setup);
    const out = db.exec(c.sql);
    if (c.expectError) {
      expect(out.ok, 'expected an error but it succeeded').toBe(false);
    } else {
      expect(out.ok, out.ok ? '' : (out as { error: string }).error).toBe(true);
      if (c.after) {
        const a = db.exec(c.after);
        expect(a.ok).toBe(true);
      }
    }
    db.close();
  });
});

describe('reference', () => {
  it('has runnable examples for all entries', async () => {
    for (const entry of REFERENCE) {
      const db = await createSampleDatabase();
      const out = db.exec(entry.example);
      expect(out.ok, `${entry.id}: ${out.ok ? '' : (out as { error: string }).error}`).toBe(true);
      db.close();
    }
  });
});
