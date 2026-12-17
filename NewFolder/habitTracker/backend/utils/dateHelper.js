/**
 * Date Helper Utilities
 */

/**
 * Format a Date object to YYYY-MM-DD string
 */
const formatDate = (date = new Date()) => {
  return date.toISOString().split('T')[0];
};

/**
 * Get today's date as YYYY-MM-DD string
 */
const getTodayDate = () => formatDate(new Date());

/**
 * Check if a date string is today
 */
const isToday = (dateStr) => dateStr === getTodayDate();

/**
 * Check if a date string is yesterday
 */
const isYesterday = (dateStr) => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return dateStr === formatDate(yesterday);
};

/**
 * Get date range array between two dates (YYYY-MM-DD strings)
 */
const getDateRange = (startDate, endDate) => {
  const dates = [];
  const curr = new Date(startDate);
  const end = new Date(endDate);

  while (curr <= end) {
    dates.push(formatDate(curr));
    curr.setDate(curr.getDate() + 1);
  }
  return dates;
};

/**
 * Get last N days as array of YYYY-MM-DD strings
 */
const getLastNDays = (n = 7) => {
  const dates = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(formatDate(d));
  }
  return dates;
};

module.exports = { formatDate, getTodayDate, isToday, isYesterday, getDateRange, getLastNDays };
