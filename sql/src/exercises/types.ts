export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

/** Everything a student is allowed to see before submitting. Answers live in grading/solutions.ts. */
export interface Exercise {
  id: string;
  title: string;
  difficulty: Difficulty;
  /** Lesson id such as "2.3" where this exercise is taught. */
  lessonId: string;
  topic: string;
  /** Problem statement. Supports `inline code` and **bold**. */
  statement: string;
  /** Tables relevant to the problem (shown first in the dataset panel). */
  tables: string[];
  /** Extra SQL run after the sample database is created, for exercises that need their own dataset. */
  setupSql?: string;
  starter: string;
  hints: string[];
  /** Defaults to SQL. Python exercises run in the in-browser Python editor (NumPy + pandas). */
  language?: 'sql' | 'python';
  /** Python: names of the variables the student must define; they are compared with the reference solution. */
  answer?: string[];
  /** Position on a difficulty ladder: rung 1 is a warm-up, the last rung is a challenge. */
  ladder?: { group: string; rung: number; of: number; title: string };
}
