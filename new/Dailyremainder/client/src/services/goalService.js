import { api } from './api.js';

export const listGoals = (params) => api.get('/goals', { params }).then((r) => r.data.goals);
export const createGoal = (payload) => api.post('/goals', payload).then((r) => r.data.goal);
export const updateGoal = (id, payload) => api.patch(`/goals/${id}`, payload).then((r) => r.data.goal);
export const deleteGoal = (id) => api.delete(`/goals/${id}`);
