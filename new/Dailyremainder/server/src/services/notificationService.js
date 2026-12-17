import { Notification } from '../models/Notification.js';
import { sendEmail } from './email/emailService.js';

/**
 * Create a scheduled notification, keyed by a dedupe string so the same
 * reminder is never queued twice for the same user/day/entity.
 * If one with this dedupeKey already exists, this is a no-op (idempotent).
 */
export async function scheduleNotification({ userId, type, subject, content, scheduledAt, relatedEntityId, dedupeKey }) {
  try {
    return await Notification.findOneAndUpdate(
      { userId, dedupeKey },
      { $setOnInsert: { userId, type, subject, content, scheduledAt, relatedEntityId, dedupeKey, status: 'SCHEDULED' } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (err) {
    // Duplicate key race under concurrent cron ticks — safe to ignore.
    if (err.code === 11000) return null;
    throw err;
  }
}

/** Cancel every still-pending (SCHEDULED) notification tied to a given entity, e.g. a completed task. */
export async function cancelScheduledForEntity(userId, relatedEntityId) {
  await Notification.updateMany(
    { userId, relatedEntityId, status: 'SCHEDULED' },
    { $set: { status: 'CANCELLED' } }
  );
}

/** Send a single scheduled notification now (used by cron jobs) and record the outcome. */
export async function dispatchNotification(notification, toEmail) {
  try {
    await sendEmail({ to: toEmail, subject: notification.subject, html: notification.content });
    notification.status = 'SENT';
    notification.sentAt = new Date();
    notification.error = null;
  } catch (err) {
    notification.status = 'FAILED';
    notification.error = err.message;
  }
  await notification.save();
  return notification;
}

export async function listDueNotifications(now = new Date()) {
  return Notification.find({ status: 'SCHEDULED', scheduledAt: { $lte: now } }).populate('userId');
}
