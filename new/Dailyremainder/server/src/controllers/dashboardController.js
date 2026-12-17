import { asyncHandler } from '../utils/asyncHandler.js';
import * as dashboardService from '../services/dashboardService.js';

export const today = asyncHandler(async (req, res) => {
  const data = await dashboardService.getTodayDashboard(req.user);
  res.json(data);
});

export const weekly = asyncHandler(async (req, res) => {
  const data = await dashboardService.getWeeklyDashboard(req.user);
  res.json(data);
});

export const monthly = asyncHandler(async (req, res) => {
  const data = await dashboardService.getMonthlyDashboard(req.user);
  res.json(data);
});
