import axiosInstance from './axiosInstance.js';

export const appointmentService = {
  create: (payload) => axiosInstance.post('/appointments', payload).then((r) => r.data.data),
  list: (params) => axiosInstance.get('/appointments', { params }).then((r) => r.data.data),
  getById: (id) => axiosInstance.get(`/appointments/${id}`).then((r) => r.data.data),
  update: (id, payload) => axiosInstance.put(`/appointments/${id}`, payload).then((r) => r.data.data),
  updateStatus: (id, status) =>
    axiosInstance.patch(`/appointments/${id}/status`, { status }).then((r) => r.data.data),
  cancel: (id) => axiosInstance.delete(`/appointments/${id}`).then((r) => r.data.data),
};
