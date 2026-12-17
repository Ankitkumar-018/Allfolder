import { asyncHandler } from '../utils/asyncHandler.js';
import * as goalService from '../services/goalService.js';

export const list = asyncHandler(async (req, res) => {
  const goals = await goalService.listGoals(req.userId, req.query);
  res.json({ goals });
});

export const create = asyncHandler(async (req, res) => {
  const goal = await goalService.createGoal(req.userId, req.body);
  res.status(201).json({ goal });
});

export const update = asyncHandler(async (req, res) => {
  const goal = await goalService.updateGoal(req.userId, req.params.id, req.body);
  res.json({ goal });
});

export const remove = asyncHandler(async (req, res) => {
  await goalService.deleteGoal(req.userId, req.params.id);
  res.status(204).send();
});
