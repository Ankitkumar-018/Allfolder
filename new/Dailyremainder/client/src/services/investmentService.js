import { api } from './api.js';

export const listInvestments = () => api.get('/investments').then((r) => r.data.investments);
export const createInvestment = (payload) => api.post('/investments', payload).then((r) => r.data.investment);
export const updateInvestment = (id, payload) => api.patch(`/investments/${id}`, payload).then((r) => r.data.investment);
export const deleteInvestment = (id) => api.delete(`/investments/${id}`);
