import { Goal } from '../models/Goal.js';
import { ApiError } from '../utils/ApiError.js';
import { logActivity } from './activityLogService.js';

export async function listGoals(userId, filters = {}) {
  const query = { userId };
  if (filters.status) query.status = filters.status;
  if (filters.category) query.category = filters.category;
  if (filters.timeframe) query.timeframe = filters.timeframe;
  return Goal.find(query).sort({ createdAt: -1 });
}

export async function getGoal(userId, goalId) {
  const goal = await Goal.findOne({ _id: goalId, userId });
  if (!goal) throw new ApiError(404, 'Goal not found');
  return goal;
}

export async function createGoal(userId, payload) {
  const goal = await Goal.create({ ...payload, userId });
  await logActivity({ userId, action: 'goal.created', entityType: 'Goal', entityId: goal._id });
  return goal;
}

export async function updateGoal(userId, goalId, payload) {
  const goal = await Goal.findOneAndUpdate(
    { _id: goalId, userId },
    { $set: payload },
    { new: true, runValidators: true }
  );
  if (!goal) throw new ApiError(404, 'Goal not found');
  await logActivity({ userId, action: 'goal.updated', entityType: 'Goal', entityId: goal._id, metadata: payload });
  return goal;
}

export async function deleteGoal(userId, goalId) {
  const goal = await Goal.findOneAndDelete({ _id: goalId, userId });
  if (!goal) throw new ApiError(404, 'Goal not found');
  await logActivity({ userId, action: 'goal.deleted', entityType: 'Goal', entityId: goalId });
  return goal;
}
