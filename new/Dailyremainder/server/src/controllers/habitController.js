import { asyncHandler } from '../utils/asyncHandler.js';
import * as habitService from '../services/habitService.js';

export const list = asyncHandler(async (req, res) => {
  const habits = await habitService.listHabits(req.userId, { activeOnly: req.query.activeOnly === 'true' });
  res.json({ habits });
});

export const create = asyncHandler(async (req, res) => {
  const habit = await habitService.createHabit(req.userId, req.body);
  res.status(201).json({ habit });
});

export const update = asyncHandler(async (req, res) => {
  const habit = await habitService.updateHabit(req.userId, req.params.id, req.body);
  res.json({ habit });
});

export const remove = asyncHandler(async (req, res) => {
  await habitService.deleteHabit(req.userId, req.params.id);
  res.status(204).send();
});

export const log = asyncHandler(async (req, res) => {
  const entry = await habitService.logHabit(req.userId, req.params.id, req.body, req.user.timezone);
  res.status(201).json({ log: entry });
});

export const consistency = asyncHandler(async (req, res) => {
  const days = req.query.days ? Number(req.query.days) : 7;
  const stats = await habitService.getHabitConsistency(req.userId, req.params.id, days);
  res.json(stats);
});
