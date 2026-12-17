import dayjs from 'dayjs';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as dailyReviewService from '../services/dailyReviewService.js';
import * as weeklyReviewService from '../services/weeklyReviewService.js';
import * as monthlyReviewService from '../services/monthlyReviewService.js';

export const getDaily = asyncHandler(async (req, res) => {
  const review = await dailyReviewService.getDailyReview(req.userId, req.query.date);
  res.json({ review });
});

export const patchDaily = asyncHandler(async (req, res) => {
  const review = await dailyReviewService.recordWhatWentWrong(req.userId, req.params.id, req.body);
  res.json({ review });
});

export const listDaily = asyncHandler(async (req, res) => {
  const reviews = await dailyReviewService.listDailyReviews(req.userId, req.query);
  res.json({ reviews });
});

export const getWeekly = asyncHandler(async (req, res) => {
  const review = await weeklyReviewService.getWeeklyReview(req.userId, req.query.date);
  res.json({ review });
});

export const listWeekly = asyncHandler(async (req, res) => {
  const reviews = await weeklyReviewService.listWeeklyReviews(req.userId);
  res.json({ reviews });
});

export const getMonthly = asyncHandler(async (req, res) => {
  const now = dayjs();
  const year = req.query.year || now.year();
  const month = req.query.month || now.month() + 1;
  const review = await monthlyReviewService.getMonthlyReview(req.userId, year, month);
  res.json({ review });
});

export const listMonthly = asyncHandler(async (req, res) => {
  const reviews = await monthlyReviewService.listMonthlyReviews(req.userId);
  res.json({ reviews });
});
