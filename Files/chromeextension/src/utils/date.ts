import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  isThisWeek,
  isToday,
  isTomorrow,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';

export function toISODate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function parseDate(iso: string): Date {
  return parseISO(iso);
}

export function isDueToday(dueDate: string | null): boolean {
  if (!dueDate) return false;
  return isToday(parseDate(dueDate));
}

export function isDueTomorrow(dueDate: string | null): boolean {
  if (!dueDate) return false;
  return isTomorrow(parseDate(dueDate));
}

export function isDueThisWeek(dueDate: string | null, weekStartsOn: 0 | 1): boolean {
  if (!dueDate) return false;
  return isThisWeek(parseDate(dueDate), { weekStartsOn });
}

export function isOverdue(dueDate: string | null, completed: boolean): boolean {
  if (!dueDate || completed) return false;
  return isBefore(startOfDay(parseDate(dueDate)), startOfDay(new Date()));
}

export function isSameDate(a: string | null, b: Date): boolean {
  if (!a) return false;
  return isSameDay(parseDate(a), b);
}

export function addDaysISO(iso: string, amount: number): string {
  return toISODate(addDays(parseDate(iso), amount));
}

export function formatFriendly(iso: string | null): string {
  if (!iso) return '';
  const date = parseDate(iso);
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'MMM d');
}

export interface CalendarDay {
  date: Date;
  iso: string;
  inCurrentMonth: boolean;
  isToday: boolean;
}

export function getMonthMatrix(month: Date, weekStartsOn: 0 | 1): CalendarDay[] {
  const start = startOfWeek(startOfMonth(month), { weekStartsOn });
  const end = endOfWeek(endOfMonth(month), { weekStartsOn });
  return eachDayOfInterval({ start, end }).map((date) => ({
    date,
    iso: toISODate(date),
    inCurrentMonth: isSameMonth(date, month),
    isToday: isToday(date),
  }));
}

export function getWeekDays(anchor: Date, weekStartsOn: 0 | 1): CalendarDay[] {
  const start = startOfWeek(anchor, { weekStartsOn });
  const end = endOfWeek(anchor, { weekStartsOn });
  return eachDayOfInterval({ start, end }).map((date) => ({
    date,
    iso: toISODate(date),
    inCurrentMonth: true,
    isToday: isToday(date),
  }));
}

export function formatTime(time: string | null): string {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(h, m, 0, 0);
  return format(date, 'h:mm a');
}
