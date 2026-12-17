import { api } from './api.js';

export const listOfficeTasks = (params) => api.get('/office/tasks', { params }).then((r) => r.data.tasks);
export const createOfficeTask = (payload) => api.post('/office/tasks', payload).then((r) => r.data.task);
export const updateOfficeTask = (id, payload) => api.patch(`/office/tasks/${id}`, payload).then((r) => r.data.task);
export const deleteOfficeTask = (id) => api.delete(`/office/tasks/${id}`);
