import axiosInstance from './axiosInstance.js';

export const intakeService = {
  create: (payload) => axiosInstance.post('/intake', payload).then((r) => r.data.data),
  getByAppointment: (appointmentId) =>
    axiosInstance.get(`/intake/${appointmentId}`).then((r) => r.data.data),
  update: (id, payload) => axiosInstance.put(`/intake/${id}`, payload).then((r) => r.data.data),
};
