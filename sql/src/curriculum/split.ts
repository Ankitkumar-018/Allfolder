import { getExercise } from '@/exercises';
import { getQuiz } from '@/quizzes';
import type { Lesson, LessonContent, LessonItem } from './types';

/**
 * Turn a long lesson into short, single-idea pages (like a guided tutorial): introduction, one page per
 * concept, syntax, one page per example, a practice page per ladder rung, common mistakes, try-it, quiz.
 * Examples and practice problems are interleaved so a student learns a little, then practises it,
 * on the same page, before moving on.
 *
 * Lessons that already define their own `items` (hand-written pages) are left untouched.
 */
export function splitLesson(lesson: Lesson): Lesson {
  const c = lesson.content;
  if (!c || lesson.items) return lesson;

  const items: LessonItem[] = [];
  const isRecap = lesson.kind === 'recap';
  const seed = c.tryIt?.sql ?? c.examples?.[0]?.sql ?? c.syntax?.code;

  items.push({ slug: 'introduction', title: isRecap ? 'Overview' : 'Introduction', kind: 'intro', content: { intro: c.intro, objectives: c.objectives }, seed });

  (c.sections ?? []).forEach((s, i) => items.push({ slug: `concept-${i + 1}`, title: s.heading, kind: 'concept', content: { sections: [s] }, seed }));

  if (isRecap && c.recap) {
    items.push({ slug: 'summary', title: 'Chapter summary', kind: 'summary', content: { recap: { summary: c.recap.summary, syntaxRef: c.recap.syntaxRef, revision: [] } }, seed });
  }
  if (c.syntax) items.push({ slug: 'syntax', title: 'Syntax', kind: 'syntax', content: { syntax: c.syntax }, seed: c.syntax.code });

  // Interleave examples with practice rungs: ex1, practice(s), ex2, practice(s) ...
  const examples = c.examples ?? [];
  const exercises = (c.exercises ?? []).filter((id) => getExercise(id));
  const practiceAfter = (k: number) => (examples.length === 0 ? -1 : Math.ceil(((k + 1) * examples.length) / exercises.length) - 1);
  const placed = new Set<number>();
  const practiceItem = (k: number): LessonItem => {
    const ex = getExercise(exercises[k])!;
    return { slug: `practice-${k + 1}`, title: `Practice: ${ex.title}`, kind: 'practice', content: { exercises: [exercises[k]] }, seed: ex.starter };
  };
  examples.forEach((ex, i) => {
    items.push({ slug: `example-${i + 1}`, title: `Example: ${ex.title}`, kind: 'example', content: { examples: [ex] }, seed: ex.sql });
    exercises.forEach((_, k) => {
      if (!placed.has(k) && practiceAfter(k) === i) {
        placed.add(k);
        items.push(practiceItem(k));
      }
    });
  });
  exercises.forEach((_, k) => {
    if (!placed.has(k)) items.push(practiceItem(k));
  });

  if (c.mistakes && c.mistakes.length) items.push({ slug: 'common-mistakes', title: 'Common mistakes', kind: 'mistakes', content: { mistakes: c.mistakes }, seed });
  if (c.tryIt) items.push({ slug: 'try-it-yourself', title: 'Try it yourself', kind: 'try', content: { tryIt: c.tryIt }, seed: c.tryIt.sql });
  if (isRecap && c.recap && c.recap.revision.length) {
    items.push({ slug: 'revision', title: 'Revision questions', kind: 'revision', content: { recap: { summary: [], syntaxRef: [], revision: c.recap.revision } }, seed });
  }
  if (c.quizId) {
    const quiz = getQuiz(c.quizId);
    items.push({ slug: 'quiz', title: quiz ? quiz.title.replace(/^(Quiz|Chapter [A-Z]?\d+ Quiz): /, 'Quiz: ') : 'Quiz', kind: 'quiz', content: { quizId: c.quizId }, seed });
  }

  // Related reference links go on the last page.
  if (c.related?.length) {
    const last = items[items.length - 1];
    last.content = { ...last.content, related: c.related } as LessonContent;
  }
  return { id: lesson.id, title: lesson.title, kind: lesson.kind, items };
}
