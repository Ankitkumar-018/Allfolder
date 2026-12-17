export type QuestionType = 'multiple-choice' | 'true-false' | 'predict-output' | 'query-interpretation' | 'sql-result';

export const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  'multiple-choice': 'Multiple choice',
  'true-false': 'True / False',
  'predict-output': 'Predict the output',
  'query-interpretation': 'Query interpretation',
  'sql-result': 'SQL result',
};

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  /** SQL shown in a code block under the prompt. */
  sql?: string;
  options: string[];
  /** Index of the correct option. */
  answer: number;
  explanation: string;
  /**
   * Optional machine check used by the test-suite: run `sql` on the sample database and make sure the
   * stated answer really is what SQLite returns.
   */
  verify?: { sql: string; rowCount?: number; firstCell?: string | number | null };
  /** The code shown is Python (highlight it as such). */
  lang?: 'python';
  /** Test-suite check for Python questions: the printed output / repr of the last expression must equal `output`, and be the marked answer. */
  verifyPython?: { code: string; output: string };
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  lessonId: string;
  questions: QuizQuestion[];
}

export interface QuizAnswers {
  [questionId: string]: number | undefined;
}

export interface QuizScore {
  correct: number;
  total: number;
  percent: number;
  perQuestion: Record<string, boolean>;
  unanswered: number;
}
