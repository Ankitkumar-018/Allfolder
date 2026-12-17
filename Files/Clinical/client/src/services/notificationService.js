import axiosInstance from './axiosInstance.js';

export const notificationService = {
  list: () => axiosInstance.get('/notifications').then((r) => r.data.data),
  markRead: (id) => axiosInstance.patch(`/notifications/${id}/read`).then((r) => r.data.data),
};
