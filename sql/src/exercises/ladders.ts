import type { Difficulty, Exercise } from './types';

const ORDER: Record<Difficulty, number> = { Beginner: 0, Intermediate: 1, Advanced: 2 };
const TITLES = ['Warm-up', 'Practice', 'Real-world', 'Challenge', 'Stretch'];

/**
 * Give every lesson with several exercises a ladder (warm-up → challenge), ordered easiest first.
 * Python ladders are hand-built; this fills in the SQL and analytics exercises so every lesson works the same way.
 * Mutates and re-orders the list's ladder metadata only (ids and content stay unchanged).
 */
export function assignLadders(list: Exercise[]): Exercise[] {
  const byLesson = new Map<string, Exercise[]>();
  for (const e of list) if (!e.ladder) byLesson.set(e.lessonId, [...(byLesson.get(e.lessonId) ?? []), e]);
  for (const [lessonId, group] of byLesson) {
    const sorted = [...group].sort((a, b) => ORDER[a.difficulty] - ORDER[b.difficulty] || list.indexOf(a) - list.indexOf(b));
    sorted.forEach((e, i) => {
      const n = sorted.length;
      const names = n === 1 ? ['Practice'] : n === 2 ? ['Warm-up', 'Challenge'] : n === 3 ? ['Warm-up', 'Practice', 'Challenge'] : n === 4 ? ['Warm-up', 'Practice', 'Real-world', 'Challenge'] : TITLES;
      const title = names[Math.min(i, names.length - 1)];
      e.ladder = { group: `lesson-${lessonId}`, rung: i + 1, of: sorted.length, title };
    });
  }
  return list;
}
