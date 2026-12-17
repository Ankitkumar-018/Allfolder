import { api } from './api.js';

export const getDailyReview = (date) => api.get('/reviews/daily', { params: { date } }).then((r) => r.data.review);
export const patchDailyReview = (id, payload) => api.patch(`/reviews/daily/${id}`, payload).then((r) => r.data.review);
export const getWeeklyReview = (date) => api.get('/reviews/weekly', { params: { date } }).then((r) => r.data.review);
export const getMonthlyReview = (year, month) => api.get('/reviews/monthly', { params: { year, month } }).then((r) => r.data.review);
export const listDailyReviewHistory = (params) => api.get('/reviews/daily/history', { params }).then((r) => r.data.reviews);
