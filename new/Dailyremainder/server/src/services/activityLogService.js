import { ActivityLog } from '../models/ActivityLog.js';

export async function logActivity({ userId, action, entityType, entityId, metadata }) {
  try {
    await ActivityLog.create({ userId, action, entityType, entityId, metadata });
  } catch (err) {
    // Logging must never break the request that triggered it.
    console.error('[activityLog] failed to record activity:', err.message);
  }
}
