import { api } from './api.js';

export const startLearningPlan = (payload) => api.post('/learning/plan', payload || {}).then((r) => r.data);
export const getLearningPlan = () => api.get('/learning/plan').then((r) => r.data.plan);
export const getTodayLearning = () => api.get('/learning/today').then((r) => r.data);
export const updateLearningSession = (id, payload) => api.patch(`/learning/session/${id}`, payload).then((r) => r.data.session);
export const getLearningProgress = () => api.get('/learning/progress').then((r) => r.data);
export const listLearningSessions = (params) => api.get('/learning/sessions', { params }).then((r) => r.data.sessions);
