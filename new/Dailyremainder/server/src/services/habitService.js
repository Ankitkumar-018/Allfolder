import dayjs from 'dayjs';
import { Habit } from '../models/Habit.js';
import { HabitLog } from '../models/HabitLog.js';
import { ApiError } from '../utils/ApiError.js';
import { logActivity } from './activityLogService.js';
import { todayKey } from '../utils/dateUtils.js';

export async function listHabits(userId, { activeOnly } = {}) {
  const query = { userId };
  if (activeOnly) query.active = true;
  return Habit.find(query).sort({ createdAt: 1 });
}

export async function createHabit(userId, payload) {
  const habit = await Habit.create({ ...payload, userId });
  await logActivity({ userId, action: 'habit.created', entityType: 'Habit', entityId: habit._id });
  return habit;
}

export async function updateHabit(userId, habitId, payload) {
  const habit = await Habit.findOneAndUpdate(
    { _id: habitId, userId },
    { $set: payload },
    { new: true, runValidators: true }
  );
  if (!habit) throw new ApiError(404, 'Habit not found');
  await logActivity({ userId, action: 'habit.updated', entityType: 'Habit', entityId: habit._id, metadata: payload });
  return habit;
}

export async function deleteHabit(userId, habitId) {
  const habit = await Habit.findOneAndDelete({ _id: habitId, userId });
  if (!habit) throw new ApiError(404, 'Habit not found');
  await HabitLog.deleteMany({ userId, habitId });
  await logActivity({ userId, action: 'habit.deleted', entityType: 'Habit', entityId: habitId });
  return habit;
}

export async function logHabit(userId, habitId, payload, tz) {
  const habit = await Habit.findOne({ _id: habitId, userId });
  if (!habit) throw new ApiError(404, 'Habit not found');

  const date = payload.date || todayKey(tz);

  const log = await HabitLog.findOneAndUpdate(
    { userId, habitId, date },
    {
      $set: {
        status: payload.status,
        actualDuration: payload.actualDuration ?? habit.duration,
        notes: payload.notes || '',
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await logActivity({ userId, action: 'habit.logged', entityType: 'HabitLog', entityId: log._id, metadata: { habitId, date, status: payload.status } });
  return log;
}

/** Consistency = completed-or-partial logs / target logs over the trailing `days` window. */
export async function getHabitConsistency(userId, habitId, days = 7) {
  const habit = await Habit.findOne({ _id: habitId, userId });
  if (!habit) throw new ApiError(404, 'Habit not found');

  const since = dayjs().subtract(days - 1, 'day').format('YYYY-MM-DD');
  const logs = await HabitLog.find({ userId, habitId, date: { $gte: since } });

  const completed = logs.filter((l) => l.status === 'COMPLETED').length;
  const partial = logs.filter((l) => l.status === 'PARTIALLY_COMPLETED').length;
  const target = Math.round((habit.targetFrequency / 7) * days);

  return {
    habitId,
    windowDays: days,
    completed,
    partial,
    missed: logs.filter((l) => l.status === 'MISSED').length,
    target,
    consistencyPct: target > 0 ? Math.min(100, Math.round(((completed + partial * 0.5) / target) * 100)) : 0,
  };
}

export async function listLogsForRange(userId, startDate, endDate) {
  return HabitLog.find({ userId, date: { $gte: startDate, $lte: endDate } });
}
