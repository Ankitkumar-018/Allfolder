import dayjs from 'dayjs';
import { OfficeTask } from '../models/OfficeTask.js';
import { ApiError } from '../utils/ApiError.js';
import { logActivity } from './activityLogService.js';
import { scheduleNotification, cancelScheduledForEntity } from './notificationService.js';

const DONE_STATUSES = new Set(['COMPLETED', 'CANCELLED']);

export async function listOfficeTasks(userId, filters = {}) {
  const query = { userId };

  if (filters.status) query.status = filters.status;

  if (filters.range === 'today') {
    const start = dayjs().startOf('day').toDate();
    const end = dayjs().endOf('day').toDate();
    query.deadline = { $gte: start, $lte: end };
  } else if (filters.range === 'week') {
    const start = dayjs().startOf('week').toDate();
    const end = dayjs().endOf('week').toDate();
    query.deadline = { $gte: start, $lte: end };
  } else if (filters.range === 'overdue') {
    query.status = { $nin: ['COMPLETED', 'CANCELLED'] };
    query.deadline = { $lt: new Date() };
  }

  return OfficeTask.find(query).sort({ deadline: 1 });
}

export async function getOfficeTask(userId, taskId) {
  const task = await OfficeTask.findOne({ _id: taskId, userId });
  if (!task) throw new ApiError(404, 'Office task not found');
  return task;
}

export async function createOfficeTask(userId, payload) {
  const task = await OfficeTask.create({ ...payload, userId });
  await scheduleDeadlineReminders(task);
  await logActivity({ userId, action: 'office_task.created', entityType: 'OfficeTask', entityId: task._id });
  return task;
}

export async function updateOfficeTask(userId, taskId, payload) {
  const existing = await OfficeTask.findOne({ _id: taskId, userId });
  if (!existing) throw new ApiError(404, 'Office task not found');

  const wasDone = DONE_STATUSES.has(existing.status);
  Object.assign(existing, payload);

  if (payload.status === 'COMPLETED' && !existing.completedAt) {
    existing.completedAt = new Date();
  }
  if (payload.status && payload.status !== 'COMPLETED') {
    existing.completedAt = null;
  }

  await existing.save();

  const isNowDone = DONE_STATUSES.has(existing.status);
  if (isNowDone && !wasDone) {
    // Rule: completed/cancelled tasks stop generating further reminders.
    await cancelScheduledForEntity(userId, existing._id);
  } else if (payload.deadline) {
    // Deadline changed — re-derive the reminder schedule.
    await cancelScheduledForEntity(userId, existing._id);
    await scheduleDeadlineReminders(existing);
  }

  await logActivity({ userId, action: 'office_task.updated', entityType: 'OfficeTask', entityId: existing._id, metadata: payload });
  return existing;
}

export async function deleteOfficeTask(userId, taskId) {
  const task = await OfficeTask.findOneAndDelete({ _id: taskId, userId });
  if (!task) throw new ApiError(404, 'Office task not found');
  await cancelScheduledForEntity(userId, taskId);
  await logActivity({ userId, action: 'office_task.deleted', entityType: 'OfficeTask', entityId: taskId });
  return task;
}

/** Mark tasks whose deadline has passed and are still open as OVERDUE. Called by the office deadline cron job. */
export async function markOverdueTasks() {
  const result = await OfficeTask.updateMany(
    { status: { $in: ['TODO', 'IN_PROGRESS'] }, deadline: { $lt: new Date() } },
    { $set: { status: 'OVERDUE' } }
  );
  return result.modifiedCount;
}

async function scheduleDeadlineReminders(task) {
  const deadline = dayjs(task.deadline);
  const now = dayjs();

  const candidates = [
    { offsetMinutes: 180, label: 'Task reminder' },
    { offsetMinutes: 60, label: 'Deadline approaching' },
    { offsetMinutes: 0, label: 'Deadline reached' },
  ];

  for (const { offsetMinutes, label } of candidates) {
    const scheduledAt = deadline.subtract(offsetMinutes, 'minute');
    if (scheduledAt.isBefore(now)) continue;

    await scheduleNotification({
      userId: task.userId,
      type: 'OFFICE_DEADLINE',
      subject: `${label}: ${task.title}`,
      content: buildReminderHtml(task, label, deadline),
      scheduledAt: scheduledAt.toDate(),
      relatedEntityId: task._id,
      dedupeKey: `office_task:${task._id}:${offsetMinutes}`,
    });
  }
}

function buildReminderHtml(task, label, deadline) {
  return `
    <p><strong>${label}</strong></p>
    <p>${task.title} is due at ${deadline.format('h:mm A')}.</p>
    <p>Priority: ${task.priority}</p>
  `;
}
