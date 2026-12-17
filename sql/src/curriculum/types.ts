export type CalloutKind = 'tip' | 'warning' | 'dialect' | 'note';

export interface Section {
  heading: string;
  /** Paragraphs. Supports `inline code` and **bold**. */
  body: string[];
  callout?: { kind: CalloutKind; text: string };
  /** Optional SQL snippet shown (not executed) under the paragraphs. */
  code?: string;
}

/** A live chart (and optional model) drawn from the example's own query result. */
export interface ChartSpec {
  type: 'line' | 'bar' | 'scatter' | 'histogram';
  x: string;
  y?: string | string[];
  title?: string;
  /** scatter: fit y = a*x + b. 'split' fits on the first 80% of rows and scores the last 20% (train/test). */
  fit?: 'linear' | 'split';
  /** scatter: colour points by k-means cluster (features: x and y, standardised). */
  clusters?: number;
  /** histogram: number of bins */
  bins?: number;
}

export type CourseId = 'sql';

export interface Example {
  title: string;
  description?: string;
  sql: string;
  /** Step-by-step explanation of how the query works. */
  explain: string[];
  /** Tables to display as "sample input" (first rows). */
  tables?: string[];
  /** For data-changing examples: a SELECT shown after running `sql`, proving the effect. */
  after?: { label: string; sql: string };
  /** The example is meant to fail (e.g. a constraint violation). */
  expectError?: boolean;
  chart?: ChartSpec;
  /** Defaults to SQL. For 'python' the `sql` field holds Python code and the example runs in the Python engine. */
  lang?: 'sql' | 'python';
}

export interface Mistake {
  title: string;
  wrong?: string;
  why: string;
  fix?: string;
}

export interface Recap {
  summary: string[];
  syntaxRef: { label: string; code: string }[];
  revision: { q: string; a: string }[];
}

export interface LessonContent {
  /** Opening paragraph. Present on the first page of a lesson (and on hand-written concept pages). */
  intro?: string;
  objectives?: string[];
  sections?: Section[];
  syntax?: { code: string; notes?: string[] };
  examples?: Example[];
  mistakes?: Mistake[];
  tryIt?: { prompt: string; sql: string; lang?: 'sql' | 'python'; /** The query is meant to fail so the student can read the error. */ expectError?: boolean };
  /** Exercise ids from the exercise library. */
  exercises?: string[];
  quizId?: string;
  recap?: Recap;
  /** Reference entry ids */
  related?: string[];
}

export type ItemKind = 'concept' | 'quiz' | 'practice' | 'example' | 'intro' | 'syntax' | 'try' | 'mistakes' | 'summary' | 'revision';

/** A sub-step inside a lesson, e.g. the quiz and practice items under 2.3. */
export interface LessonItem {
  slug: string;
  title: string;
  kind: ItemKind;
  content: LessonContent;
  /** Code the editor panel starts with on this page. */
  seed?: string;
}

export interface Lesson {
  /** "2.3" */
  id: string;
  title: string;
  kind: 'lesson' | 'recap';
  /** Single-page lessons. Lessons with `items` have no `content` of their own. */
  content?: LessonContent;
  items?: LessonItem[];
}

export interface Chapter {
  /** Globally unique, ordered across courses. */
  number: number;
  /** Shown in the UI ("4", "A2"). Defaults to the number. */
  label?: string;
  courseId?: CourseId;
  title: string;
  description: string;
  lessons: Lesson[];
}

/** One navigable page in the learning workspace. */
export interface Step {
  /** "2.3" or "2.3/sql-and-operator" */
  id: string;
  courseId: CourseId;
  chapterLabel: string;
  lessonId: string;
  chapterNumber: number;
  title: string;
  lessonTitle: string;
  kind: 'lesson' | 'recap' | ItemKind;
  path: string;
  content: LessonContent;
  seed?: string;
  /** 1-based position of this page inside its lesson, and the lesson's page count. */
  position: number;
  lessonSteps: number;
}
