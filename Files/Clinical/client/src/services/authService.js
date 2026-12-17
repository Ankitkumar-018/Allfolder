import axiosInstance from './axiosInstance.js';

export const authService = {
  register: (payload) => axiosInstance.post('/auth/register', payload).then((r) => r.data.data),
  login: (payload) => axiosInstance.post('/auth/login', payload).then((r) => r.data.data),
  getProfile: () => axiosInstance.get('/auth/profile').then((r) => r.data.data),
  updateProfile: (payload) => axiosInstance.put('/auth/profile', payload).then((r) => r.data.data),
  forgotPassword: (payload) => axiosInstance.post('/auth/forgot-password', payload).then((r) => r.data.data),
  resetPassword: (token, payload) =>
    axiosInstance.post(`/auth/reset-password/${token}`, payload).then((r) => r.data.data),
};
