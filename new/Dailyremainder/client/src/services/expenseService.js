import { api } from './api.js';

export const listExpenses = (params) => api.get('/expenses', { params }).then((r) => r.data.expenses);
export const createExpense = (payload) => api.post('/expenses', payload).then((r) => r.data.expense);
export const createExpensesBulk = (expenses) => api.post('/expenses/bulk', { expenses }).then((r) => r.data.expenses);
export const parseExpenseText = (text) => api.post('/expenses/parse', { text }).then((r) => r.data.candidates);
export const updateExpense = (id, payload) => api.patch(`/expenses/${id}`, payload).then((r) => r.data.expense);
export const deleteExpense = (id) => api.delete(`/expenses/${id}`);
export const getExpenseSummary = (period) => api.get('/expenses/summary', { params: { period } }).then((r) => r.data);
