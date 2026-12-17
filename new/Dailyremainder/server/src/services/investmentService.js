import { InvestmentGoal } from '../models/InvestmentGoal.js';
import { ApiError } from '../utils/ApiError.js';
import { logActivity } from './activityLogService.js';

export async function listInvestments(userId) {
  return InvestmentGoal.find({ userId }).sort({ createdAt: -1 });
}

export async function createInvestment(userId, payload) {
  const goal = await InvestmentGoal.create({ ...payload, userId });
  await logActivity({ userId, action: 'investment.created', entityType: 'InvestmentGoal', entityId: goal._id });
  return goal;
}

export async function updateInvestment(userId, goalId, payload) {
  const goal = await InvestmentGoal.findOneAndUpdate(
    { _id: goalId, userId },
    { $set: payload },
    { new: true, runValidators: true }
  );
  if (!goal) throw new ApiError(404, 'Investment goal not found');
  await logActivity({ userId, action: 'investment.updated', entityType: 'InvestmentGoal', entityId: goal._id, metadata: payload });
  return goal;
}

export async function deleteInvestment(userId, goalId) {
  const goal = await InvestmentGoal.findOneAndDelete({ _id: goalId, userId });
  if (!goal) throw new ApiError(404, 'Investment goal not found');
  await logActivity({ userId, action: 'investment.deleted', entityType: 'InvestmentGoal', entityId: goalId });
  return goal;
}

export function summarizeInvestmentProgress(goals) {
  return goals.map((g) => ({
    id: g._id,
    title: g.title,
    progressPct: g.targetAmount > 0 ? Math.min(100, Math.round((g.amountInvested / g.targetAmount) * 100)) : 0,
    status: g.status,
  }));
}
