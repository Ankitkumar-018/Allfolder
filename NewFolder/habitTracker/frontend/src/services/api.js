import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/me', data),
};

// Habit APIs
export const habitAPI = {
  getAll: () => api.get('/habits'),
  getOne: (id) => api.get(`/habits/${id}`),
  create: (data) => api.post('/habits', data),
  update: (id, data) => api.put(`/habits/${id}`, data),
  delete: (id) => api.delete(`/habits/${id}`),
};

// Progress APIs
export const progressAPI = {
  markComplete: (data) => api.post('/progress', data),
  getHabitProgress: (habitId, days) => api.get(`/progress/${habitId}`, { params: { days } }),
  getTodayProgress: () => api.get('/progress/today'),
  getDashboard: () => api.get('/progress/dashboard'),
};

// Challenge APIs
export const challengeAPI = {
  getAll: (filter) => api.get('/challenges', { params: { filter } }),
  getOne: (id) => api.get(`/challenges/${id}`),
  create: (data) => api.post('/challenges', data),
  join: (id) => api.post(`/challenges/${id}/join`),
  getLeaderboard: (id) => api.get(`/challenges/${id}/leaderboard`),
};

// Challenge Post APIs (social feed with images)
export const challengePostAPI = {
  getPosts: (challengeId, page) =>
    api.get(`/challenges/${challengeId}/posts`, { params: { page } }),

  createPost: (challengeId, formData) =>
    api.post(`/challenges/${challengeId}/posts`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  likePost: (challengeId, postId) =>
    api.post(`/challenges/${challengeId}/posts/${postId}/like`),

  addComment: (challengeId, postId, text) =>
    api.post(`/challenges/${challengeId}/posts/${postId}/comment`, { text }),

  deletePost: (challengeId, postId) =>
    api.delete(`/challenges/${challengeId}/posts/${postId}`),
};

export default api;
