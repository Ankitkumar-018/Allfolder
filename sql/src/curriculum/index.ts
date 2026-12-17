import { chapter1 } from './content/ch1';
import { chapter2 } from './content/ch2';
import { chapter3 } from './content/ch3';
import { chapter4 } from './content/ch4';
import { chapter5 } from './content/ch5';
import { chapter6 } from './content/ch6';
import { chapter7 } from './content/ch7';
import { chapter8 } from './content/ch8';
import { chapter9 } from './content/ch9';
import { chapter10 } from './content/ch10';
import { chapter11 } from './content/ch11';
import { chapter12 } from './content/ch12';
import { chapter13 } from './content/ch13';
import { chapter14 } from './content/ch14';
import { chapter15 } from './content/ch15';
import { chapter16 } from './content/ch16';
import { chapter17 } from './content/ch17';
import { splitLesson } from './split';
import type { Chapter, CourseId, Lesson, Step } from './types';

export type { Chapter, CourseId, Lesson, Step, LessonContent, LessonItem, Example, Section, ChartSpec } from './types';

export const CHAPTERS: Chapter[] = [chapter1, chapter2, chapter3, chapter4, chapter5, chapter6, chapter7, chapter8, chapter9, chapter10, chapter11, chapter12, chapter13, chapter14, chapter15, chapter16, chapter17];

const withCourse = (chapters: Chapter[], courseId: CourseId): Chapter[] =>
  chapters.map((c) => ({ ...c, courseId, label: c.label ?? String(c.number), lessons: c.lessons.map(splitLesson) }));

/** The SQL course (chapters 1-11). */
export const SQL_CHAPTERS: Chapter[] = withCourse(CHAPTERS, 'sql');
export const ALL_CHAPTERS: Chapter[] = SQL_CHAPTERS;

/** There is a single course now; kept as a function so callers stay unchanged. */
export const courseOfLessonId = (_lessonId: string): CourseId => 'sql';

export interface CourseInfo {
  id: CourseId;
  title: string;
  level: string;
  description: string;
  path: string;
  chapters: Chapter[];
  /** SQL run after the base sample database is created, giving the course its own tables. */
  datasetSql?: string;
}

export const COURSE = {
  title: 'Learn SQL: Beginner to Advanced',
  level: 'Beginner to Advanced',
  description: 'A complete SQL course from your first SELECT to window functions, CTEs, indexes, transactions and database design. Read a short lesson, run real queries against an in-browser SQLite database, solve graded practice problems and check yourself with quizzes, all without leaving the page.',
};

export const COURSES: CourseInfo[] = [
  { id: 'sql', title: COURSE.title, level: COURSE.level, description: COURSE.description, path: '/', chapters: SQL_CHAPTERS },
];

export const getCourse = (id: CourseId): CourseInfo => COURSES.find((c) => c.id === id)!;
/** Extra tables a course's examples and editor need (undefined for the base sample database). */
export const datasetSetup = (id: CourseId): string | undefined => getCourse(id).datasetSql;

export const lessonPath = (lessonId: string) => `/learn/${lessonId}`;
export const stepPath = (lessonId: string, itemSlug?: string) => (itemSlug ? `/learn/${lessonId}/${itemSlug}` : `/learn/${lessonId}`);

/** Flatten the curriculum into the ordered list of pages a student walks through. */
export function buildSteps(chapters: Chapter[]): Step[] {
  const steps: Step[] = [];
  for (const chapter of chapters) {
    for (const lesson of chapter.lessons) {
      if (lesson.items) {
        for (const item of lesson.items) {
          steps.push({
            id: `${lesson.id}/${item.slug}`,
            courseId: chapter.courseId ?? 'sql',
            chapterLabel: chapter.label ?? String(chapter.number),
            lessonId: lesson.id,
            chapterNumber: chapter.number,
            title: item.title,
            lessonTitle: lesson.title,
            kind: item.kind,
            path: stepPath(lesson.id, item.slug),
            content: item.content,
            seed: item.seed,
            position: lesson.items.indexOf(item) + 1,
            lessonSteps: lesson.items.length,
          });
        }
      } else if (lesson.content) {
        steps.push({
          id: lesson.id,
          courseId: chapter.courseId ?? 'sql',
          chapterLabel: chapter.label ?? String(chapter.number),
          lessonId: lesson.id,
          chapterNumber: chapter.number,
          title: lesson.title,
          lessonTitle: lesson.title,
          kind: lesson.kind,
          path: stepPath(lesson.id),
          content: lesson.content,
          position: 1,
          lessonSteps: 1,
        });
      }
    }
  }
  return steps;
}

export const STEPS: Step[] = buildSteps(ALL_CHAPTERS);
export const STEP_MAP: Record<string, Step> = Object.fromEntries(STEPS.map((s) => [s.id, s]));

export const ALL_LESSONS: Lesson[] = ALL_CHAPTERS.flatMap((c) => c.lessons);
export const courseLessons = (id: CourseId): Lesson[] => getCourse(id).chapters.flatMap((c) => c.lessons);
export const courseSteps = (id: CourseId): Step[] => STEPS.filter((s) => s.courseId === id);

export function getChapter(number: number): Chapter | undefined {
  return ALL_CHAPTERS.find((c) => c.number === number);
}

export function getLesson(id: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === id);
}

export function getChapterOfLesson(lessonId: string): Chapter | undefined {
  return ALL_CHAPTERS.find((c) => c.lessons.some((l) => l.id === lessonId));
}

/** Resolve a /learn/:lessonId/:itemSlug route to a step. A lesson with items opens on its first item. */
export function resolveStep(lessonId: string, itemSlug?: string): Step | undefined {
  const lesson = getLesson(lessonId);
  if (!lesson) return undefined;
  if (lesson.items) {
    const slug = itemSlug ?? lesson.items[0].slug;
    return STEP_MAP[`${lessonId}/${slug}`];
  }
  if (itemSlug) return undefined;
  return STEP_MAP[lessonId];
}

export function stepsOfLesson(lessonId: string): Step[] {
  return STEPS.filter((s) => s.lessonId === lessonId);
}

export function adjacentSteps(stepId: string): { prev?: Step; next?: Step } {
  const i = STEPS.findIndex((s) => s.id === stepId);
  if (i === -1) return {};
  return { prev: STEPS[i - 1], next: STEPS[i + 1] };
}
