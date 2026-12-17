/**
 * Streak Calculator Utility
 * Given an array of progress records, calculates current and longest streak.
 */

const { formatDate, isYesterday, isToday } = require('./dateHelper');

/**
 * Calculate current and longest streak from progress records
 * @param {Array} progressRecords - Array of { date, status } objects
 * @returns {{ currentStreak: number, longestStreak: number }}
 */
const calculateStreak = (progressRecords) => {
  const completedDates = progressRecords
    .filter((p) => p.status === 'completed')
    .map((p) => p.date)
    .sort()
    .reverse(); // latest first

  if (completedDates.length === 0) return { currentStreak: 0, longestStreak: 0 };

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 1;

  // Check if the latest entry is today or yesterday (streak still alive)
  const latest = completedDates[0];
  const streakAlive = isToday(latest) || isYesterday(latest);

  if (streakAlive) {
    currentStreak = 1;

    for (let i = 1; i < completedDates.length; i++) {
      const prevDate = new Date(completedDates[i - 1]);
      const currDate = new Date(completedDates[i]);
      const diffDays = Math.round((prevDate - currDate) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        currentStreak++;
      } else {
        break;
      }
    }
  }

  // Calculate longest streak
  tempStreak = 1;
  for (let i = 1; i < completedDates.length; i++) {
    const prevDate = new Date(completedDates[i - 1]);
    const currDate = new Date(completedDates[i]);
    const diffDays = Math.round((prevDate - currDate) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      tempStreak++;
      longestStreak = Math.max(longestStreak, tempStreak);
    } else {
      tempStreak = 1;
    }
  }

  longestStreak = Math.max(longestStreak, completedDates.length > 0 ? 1 : 0);

  return { currentStreak, longestStreak };
};

module.exports = { calculateStreak };
