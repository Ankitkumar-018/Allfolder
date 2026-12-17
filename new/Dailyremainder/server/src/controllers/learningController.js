import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import * as learningService from '../services/learningService.js';

export const startPlan = asyncHandler(async (req, res) => {
  const { plan, topics } = await learningService.startPlan(req.userId, req.body);
  res.status(201).json({ plan, topicsCreated: topics.length });
});

export const getPlan = asyncHandler(async (req, res) => {
  const plan = await learningService.getActivePlan(req.userId);
  res.json({ plan });
});

export const getToday = asyncHandler(async (req, res) => {
  const today = await learningService.getTodayPlan(req.userId, req.user.timezone);
  if (!today) throw new ApiError(404, 'No active learning plan. Start one first.');
  res.json(today);
});

export const updateSession = asyncHandler(async (req, res) => {
  const session = await learningService.updateSession(req.userId, req.params.id, req.body);
  res.json({ session });
});

export const listSessions = asyncHandler(async (req, res) => {
  const sessions = await learningService.listSessions(req.userId, req.query);
  res.json({ sessions });
});

export const getProgress = asyncHandler(async (req, res) => {
  const progress = await learningService.getProgress(req.userId);
  res.json(progress);
});
