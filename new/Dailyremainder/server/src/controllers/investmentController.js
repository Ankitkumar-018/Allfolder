import { asyncHandler } from '../utils/asyncHandler.js';
import * as investmentService from '../services/investmentService.js';

export const list = asyncHandler(async (req, res) => {
  const investments = await investmentService.listInvestments(req.userId);
  res.json({ investments });
});

export const create = asyncHandler(async (req, res) => {
  const investment = await investmentService.createInvestment(req.userId, req.body);
  res.status(201).json({ investment });
});

export const update = asyncHandler(async (req, res) => {
  const investment = await investmentService.updateInvestment(req.userId, req.params.id, req.body);
  res.json({ investment });
});

export const remove = asyncHandler(async (req, res) => {
  await investmentService.deleteInvestment(req.userId, req.params.id);
  res.status(204).send();
});
