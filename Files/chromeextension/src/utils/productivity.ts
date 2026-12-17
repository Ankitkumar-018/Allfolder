import {
  differenceInCalendarDays,
  isSameDay,
  parseISO,
  startOfDay,
  subDays,
} from 'date-fns';
import type { Task } from '@/types';

/**
 * A 0-100 score for "today" blending completion rate and overdue load.
 * Not a scientific metric — just a motivating single number for the
 * dashboard, similar to Todoist's Karma.
 */
export function productivityScore(todayTasks: Task[], overdueCount: number): number {
  if (todayTasks.length === 0 && overdueCount === 0) return 100;
  const completed = todayTasks.filter((t) => t.completed).length;
  const total = todayTasks.length || 1;
  const completionRate = completed / total;
  const overduePenalty = Math.min(overdueCount * 5, 40);
  return Math.max(0, Math.round(completionRate * 100 - overduePenalty));
}

/** Consecutive-day streak of having completed at least one task. */
export function completionStreak(completedTasks: Task[]): number {
  const completedDates = new Set(
    completedTasks
      .filter((t) => t.completedAt)
      .map((t) => startOfDay(parseISO(t.completedAt as string)).getTime()),
  );
  if (completedDates.size === 0) return 0;

  let streak = 0;
  let cursor = startOfDay(new Date());

  if (!completedDates.has(cursor.getTime())) {
    cursor = subDays(cursor, 1);
    if (!completedDates.has(cursor.getTime())) return 0;
  }

  while (completedDates.has(cursor.getTime())) {
    streak += 1;
    cursor = subDays(cursor, 1);
  }
  return streak;
}

export function tasksCompletedOnDay(tasks: Task[], day: Date): number {
  return tasks.filter((t) => t.completedAt && isSameDay(parseISO(t.completedAt), day))
    .length;
}

export function weeklyCompletionSeries(tasks: Task[]): { date: string; count: number }[] {
  const days = Array.from({ length: 7 }).map((_, i) => subDays(new Date(), 6 - i));
  return days.map((day) => ({
    date: day.toISOString(),
    count: tasksCompletedOnDay(tasks, day),
  }));
}

export function daysAgo(iso: string): number {
  return differenceInCalendarDays(new Date(), parseISO(iso));
}
