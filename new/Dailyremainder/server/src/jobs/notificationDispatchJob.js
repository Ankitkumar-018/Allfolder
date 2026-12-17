import { listDueNotifications, dispatchNotification } from '../services/notificationService.js';

/**
 * Runs every 5 minutes. Sends any pre-scheduled notification whose time has arrived —
 * this is what actually delivers the office-deadline reminders queued by officeTaskService
 * (9AM/2PM/4PM-style offsets scheduled ahead of time, per spec section 18).
 */
export async function runNotificationDispatch() {
  const due = await listDueNotifications();

  for (const notification of due) {
    const user = notification.userId; // populated
    if (!user) continue;
    try {
      await dispatchNotification(notification, user.email);
    } catch (err) {
      console.error(`[notificationDispatch] failed for notification ${notification._id}:`, err.message);
    }
  }
}
