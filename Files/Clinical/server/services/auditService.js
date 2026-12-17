import AuditLog from '../models/AuditLog.js';

/**
 * Fire-and-forget audit trail write. Never throws - a logging failure
 * must not break the request that triggered it.
 */
export const recordAudit = async ({ userId, action, entity, entityId, metadata = {} }) => {
  try {
    await AuditLog.create({ user: userId, action, entity, entityId, metadata });
  } catch (err) {
    console.error('Failed to write audit log:', err.message);
  }
};
