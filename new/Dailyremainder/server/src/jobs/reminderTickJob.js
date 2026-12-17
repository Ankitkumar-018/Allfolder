import { User } from '../models/User.js';
import { Habit } from '../models/Habit.js';
import { HabitLog } from '../models/HabitLog.js';
import { dayjs, nowInTz, todayKey } from '../utils/dateUtils.js';
import { isTimeMatch } from './timeMatch.js';
import { scheduleNotification, dispatchNotification } from '../services/notificationService.js';
import { getTodayDashboard } from '../services/dashboardService.js';
import { generateDailyReview } from '../services/dailyReviewService.js';
import { generateWeeklyReview } from '../services/weeklyReviewService.js';
import { generateMonthlyReview } from '../services/monthlyReviewService.js';
import { buildMorningBriefingEmail } from '../services/email/templates/briefingTemplate.js';
import {
  buildExerciseReminderEmail, buildChantingReminderEmail, buildExpenseReminderEmail,
  buildDailyReviewEmail, buildWeeklyReviewEmail, buildMonthlyReviewEmail,
} from '../services/email/templates/reminderTemplates.js';

function subtractMinutes(time, minutes) {
  return dayjs(`2000-01-01T${time}`).subtract(minutes, 'minute').format('HH:mm');
}

async function scheduleAndSendNow({ userId, type, subject, content, relatedEntityId, dedupeKey, toEmail }) {
  const notification = await scheduleNotification({
    userId, type, subject, content, scheduledAt: new Date(), relatedEntityId, dedupeKey,
  });
  if (!notification) return; // already sent today — idempotent no-op
  await dispatchNotification(notification, toEmail);
}

/** Runs every 5 minutes. Evaluates every user's own local time against their reminder preferences. */
export async function runReminderTick() {
  const users = await User.find({});

  for (const user of users) {
    try {
      await tickForUser(user);
    } catch (err) {
      console.error(`[reminderTick] failed for user ${user._id}:`, err.message);
    }
  }
}

async function tickForUser(user) {
  const local = nowInTz(user.timezone);
  const hhmm = local.format('HH:mm');
  const date = todayKey(user.timezone);

  // Morning briefing — the single consolidated email (also carries the market-review nudge
  // per spec section 24, so we deliberately do NOT send a separate market-review email).
  if (isTimeMatch(hhmm, user.morningBriefingTime)) {
    const dashboard = await getTodayDashboard(user);
    const { subject, html } = buildMorningBriefingEmail(user, dashboard);
    await scheduleAndSendNow({
      userId: user._id, type: 'MORNING_BRIEFING', subject, content: html,
      dedupeKey: `briefing:${user._id}:${date}`, toEmail: user.email,
    });
  }

  await tickHabitReminders(user, hhmm, date);

  // Expense reminder, 30 minutes before the daily review.
  if (isTimeMatch(hhmm, subtractMinutes(user.dailyReviewTime, 30))) {
    const { subject, html } = buildExpenseReminderEmail();
    await scheduleAndSendNow({
      userId: user._id, type: 'EXPENSE_REVIEW', subject, content: html,
      dedupeKey: `expense_review:${user._id}:${date}`, toEmail: user.email,
    });
  }

  if (isTimeMatch(hhmm, user.dailyReviewTime)) {
    const review = await generateDailyReview(user._id, date);
    const { subject, html } = buildDailyReviewEmail(review);
    await scheduleAndSendNow({
      userId: user._id, type: 'DAILY_REVIEW', subject, content: html, relatedEntityId: review._id,
      dedupeKey: `daily_review:${user._id}:${date}`, toEmail: user.email,
    });

    if (local.day() === 0) {
      const weekStart = local.startOf('week').format('YYYY-MM-DD');
      const weekly = await generateWeeklyReview(user._id, local.toDate());
      const weeklyEmail = buildWeeklyReviewEmail(weekly);
      await scheduleAndSendNow({
        userId: user._id, type: 'DAILY_REVIEW', subject: weeklyEmail.subject, content: weeklyEmail.html,
        relatedEntityId: weekly._id, dedupeKey: `weekly_review:${user._id}:${weekStart}`, toEmail: user.email,
      });
    }

    if (local.date() === local.endOf('month').date()) {
      const year = local.year();
      const month = local.month() + 1;
      const monthly = await generateMonthlyReview(user._id, year, month);
      const monthlyEmail = buildMonthlyReviewEmail({ ...monthly.toObject(), month, year });
      await scheduleAndSendNow({
        userId: user._id, type: 'DAILY_REVIEW', subject: monthlyEmail.subject, content: monthlyEmail.html,
        relatedEntityId: monthly._id, dedupeKey: `monthly_review:${user._id}:${year}-${month}`, toEmail: user.email,
      });
    }
  }
}

async function tickHabitReminders(user, hhmm, date) {
  const habits = await Habit.find({ userId: user._id, active: true });
  if (habits.length === 0) return;

  const logs = await HabitLog.find({ userId: user._id, habitId: { $in: habits.map((h) => h._id) }, date });
  const completedHabitIds = new Set(logs.filter((l) => l.status === 'COMPLETED').map((l) => String(l.habitId)));

  for (const habit of habits) {
    if (!isTimeMatch(hhmm, habit.preferredTime)) continue;
    if (completedHabitIds.has(String(habit._id))) continue; // already done — no nag

    const isExercise = habit.category === 'EXERCISE';
    const { subject, html } = isExercise ? buildExerciseReminderEmail(habit) : buildChantingReminderEmail(habit);

    await scheduleAndSendNow({
      userId: user._id,
      type: isExercise ? 'EXERCISE' : 'CHANTING',
      subject, content: html, relatedEntityId: habit._id,
      dedupeKey: `${isExercise ? 'exercise' : 'chanting'}:${habit._id}:${date}`,
      toEmail: user.email,
    });
  }
}
