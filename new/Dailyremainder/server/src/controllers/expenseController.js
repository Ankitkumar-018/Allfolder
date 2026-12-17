import { asyncHandler } from '../utils/asyncHandler.js';
import * as expenseService from '../services/expenseService.js';

export const list = asyncHandler(async (req, res) => {
  const expenses = await expenseService.listExpenses(req.userId, req.query);
  res.json({ expenses });
});

export const create = asyncHandler(async (req, res) => {
  const expense = await expenseService.createExpense(req.userId, req.body);
  res.status(201).json({ expense });
});

export const bulkCreate = asyncHandler(async (req, res) => {
  const expenses = await expenseService.createExpensesBulk(req.userId, req.body.expenses);
  res.status(201).json({ expenses });
});

export const parse = asyncHandler(async (req, res) => {
  const candidates = expenseService.parseQuickText(req.body.text);
  res.json({ candidates });
});

export const update = asyncHandler(async (req, res) => {
  const expense = await expenseService.updateExpense(req.userId, req.params.id, req.body);
  res.json({ expense });
});

export const remove = asyncHandler(async (req, res) => {
  await expenseService.deleteExpense(req.userId, req.params.id);
  res.status(204).send();
});

export const summary = asyncHandler(async (req, res) => {
  const data = await expenseService.getExpenseSummary(req.userId, req.query);
  res.json(data);
});
