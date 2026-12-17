import { api } from './api.js';

export const getTodayDashboard = () => api.get('/dashboard/today').then((r) => r.data);
export const getWeeklyDashboard = () => api.get('/dashboard/weekly').then((r) => r.data);
export const getMonthlyDashboard = () => api.get('/dashboard/monthly').then((r) => r.data);
