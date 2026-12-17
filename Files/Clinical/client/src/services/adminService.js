import axiosInstance from './axiosInstance.js';

export const adminService = {
  getDashboard: () => axiosInstance.get('/admin/dashboard').then((r) => r.data.data),
  listUsers: (params) => axiosInstance.get('/admin/users', { params }).then((r) => r.data.data),
  updateUser: (id, payload) => axiosInstance.put(`/admin/users/${id}`, payload).then((r) => r.data.data),
  deleteUser: (id) => axiosInstance.delete(`/admin/users/${id}`).then((r) => r.data.data),
  getSchedule: () => axiosInstance.get('/schedule').then((r) => r.data.data),
  updateSchedule: (days) => axiosInstance.put('/schedule', { days }).then((r) => r.data.data),
};

export const followUpService = {
  list: (params) => axiosInstance.get('/followups', { params }).then((r) => r.data.data),
  markSent: (id) => axiosInstance.patch(`/followups/${id}/sent`).then((r) => r.data.data),
};
