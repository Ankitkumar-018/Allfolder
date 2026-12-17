import { addDays, addMonths, addWeeks, addYears, getDay } from 'date-fns';
import type { RecurrenceRule } from '@/types';
import { parseDate, toISODate } from './date';

/** Computes the next due date for a completed recurring task. */
export function nextOccurrence(dueDate: string, rule: RecurrenceRule): string | null {
  const base = parseDate(dueDate);
  let next: Date;

  switch (rule.freq) {
    case 'daily':
      next = addDays(base, rule.interval);
      break;
    case 'weekdays': {
      next = base;
      do {
        next = addDays(next, 1);
      } while (getDay(next) === 0 || getDay(next) === 6);
      break;
    }
    case 'weekly':
      next = addWeeks(base, rule.interval);
      break;
    case 'monthly':
      next = addMonths(base, rule.interval);
      break;
    case 'yearly':
      next = addYears(base, rule.interval);
      break;
    default:
      return null;
  }

  if (rule.endDate && next > parseDate(rule.endDate)) return null;
  return toISODate(next);
}

export const RECURRENCE_LABEL: Record<RecurrenceRule['freq'], string> = {
  daily: 'Every day',
  weekdays: 'Every weekday',
  weekly: 'Every week',
  monthly: 'Every month',
  yearly: 'Every year',
};
