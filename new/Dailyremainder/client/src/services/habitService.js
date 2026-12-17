import { api } from './api.js';

export const listHabits = (params) => api.get('/habits', { params }).then((r) => r.data.habits);
export const createHabit = (payload) => api.post('/habits', payload).then((r) => r.data.habit);
export const updateHabit = (id, payload) => api.patch(`/habits/${id}`, payload).then((r) => r.data.habit);
export const deleteHabit = (id) => api.delete(`/habits/${id}`);
export const logHabit = (id, payload) => api.post(`/habits/${id}/log`, payload).then((r) => r.data.log);
export const getHabitConsistency = (id, days) => api.get(`/habits/${id}/consistency`, { params: { days } }).then((r) => r.data);
