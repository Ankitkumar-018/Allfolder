import axios from 'axios';

const superApi = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

superApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('superToken');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

superApi.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('superToken');
      window.location.href = '/super/login';
    }
    return Promise.reject(err);
  }
);

export default superApi;
