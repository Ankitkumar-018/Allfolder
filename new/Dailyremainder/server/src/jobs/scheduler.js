import cron from 'node-cron';
import { runReminderTick } from './reminderTickJob.js';
import { runNotificationDispatch } from './notificationDispatchJob.js';
import { runOfficeOverdueSweep } from './officeOverdueJob.js';

/**
 * All background jobs, started once on server boot. Each job is independently idempotent
 * (dedupe keys on Notification, status-guarded updates), so overlapping ticks are safe.
 */
export function startScheduler() {
  cron.schedule('*/5 * * * *', () => {
    runReminderTick().catch((err) => console.error('[scheduler] reminderTick failed:', err));
  });

  cron.schedule('*/5 * * * *', () => {
    runNotificationDispatch().catch((err) => console.error('[scheduler] notificationDispatch failed:', err));
  });

  cron.schedule('*/15 * * * *', () => {
    runOfficeOverdueSweep().catch((err) => console.error('[scheduler] officeOverdueSweep failed:', err));
  });

  console.log('[scheduler] background jobs started');
}
