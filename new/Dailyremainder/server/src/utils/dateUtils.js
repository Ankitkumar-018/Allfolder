import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter.js';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore.js';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

export { dayjs };

/** "Now" in the given IANA timezone. */
export function nowInTz(tz) {
  return dayjs().tz(tz || 'UTC');
}

/** Today as YYYY-MM-DD in the given timezone — the canonical day-key used across the app. */
export function todayKey(tz) {
  return nowInTz(tz).format('YYYY-MM-DD');
}

export function dateKey(date, tz) {
  return dayjs(date).tz(tz || 'UTC').format('YYYY-MM-DD');
}

/** 1-indexed day count between two dates (start of day 1 == startDate itself). */
export function dayNumberSince(startDate, tz, referenceDate) {
  const start = dayjs(startDate).tz(tz || 'UTC').startOf('day');
  const ref = (referenceDate ? dayjs(referenceDate) : nowInTz(tz)).tz(tz || 'UTC').startOf('day');
  return ref.diff(start, 'day') + 1;
}

export function startOfWeek(tz) {
  return nowInTz(tz).startOf('week');
}

export function endOfWeek(tz) {
  return nowInTz(tz).endOf('week');
}
