import dayjs from 'dayjs';
import { Expense } from '../models/Expense.js';
import { ApiError } from '../utils/ApiError.js';
import { logActivity } from './activityLogService.js';
import { parseQuickExpenseText } from '../utils/expenseParser.js';

export async function listExpenses(userId, filters = {}) {
  const query = { userId };

  if (filters.category) query.category = filters.category;

  if (filters.from || filters.to) {
    query.date = {};
    if (filters.from) query.date.$gte = new Date(filters.from);
    if (filters.to) query.date.$lte = new Date(filters.to);
  }

  return Expense.find(query).sort({ date: -1 });
}

export async function createExpense(userId, payload) {
  const expense = await Expense.create({ ...payload, userId });
  await logActivity({ userId, action: 'expense.created', entityType: 'Expense', entityId: expense._id, metadata: { amount: expense.amount, category: expense.category } });
  return expense;
}

export async function createExpensesBulk(userId, items) {
  const docs = await Expense.insertMany(items.map((item) => ({ ...item, userId })));
  await logActivity({ userId, action: 'expense.bulk_created', entityType: 'Expense', metadata: { count: docs.length } });
  return docs;
}

export async function updateExpense(userId, expenseId, payload) {
  const expense = await Expense.findOneAndUpdate(
    { _id: expenseId, userId },
    { $set: payload },
    { new: true, runValidators: true }
  );
  if (!expense) throw new ApiError(404, 'Expense not found');
  await logActivity({ userId, action: 'expense.updated', entityType: 'Expense', entityId: expense._id, metadata: payload });
  return expense;
}

export async function deleteExpense(userId, expenseId) {
  const expense = await Expense.findOneAndDelete({ _id: expenseId, userId });
  if (!expense) throw new ApiError(404, 'Expense not found');
  await logActivity({ userId, action: 'expense.deleted', entityType: 'Expense', entityId: expenseId });
  return expense;
}

export function parseQuickText(text) {
  return parseQuickExpenseText(text);
}

export async function getExpenseSummary(userId, { period = 'month' } = {}) {
  const now = dayjs();
  const start = period === 'week' ? now.startOf('week') : period === 'day' ? now.startOf('day') : now.startOf('month');

  const expenses = await Expense.find({ userId, date: { $gte: start.toDate() } });

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const byCategory = {};
  for (const e of expenses) {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  }

  const todayTotal = expenses
    .filter((e) => dayjs(e.date).isSame(now, 'day'))
    .reduce((sum, e) => sum + e.amount, 0);

  return { period, since: start.toISOString(), total, todayTotal, byCategory, count: expenses.length };
}
