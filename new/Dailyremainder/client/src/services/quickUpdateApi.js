import { api } from './api.js';

export const parseQuickUpdate = (text) => api.post('/quick-update/parse', { text }).then((r) => r.data.detected);
export const confirmQuickUpdate = (payload) => api.post('/quick-update/confirm', payload).then((r) => r.data.results);
