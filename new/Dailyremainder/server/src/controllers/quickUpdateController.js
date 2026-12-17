import { asyncHandler } from '../utils/asyncHandler.js';
import * as quickUpdateService from '../services/quickUpdateService.js';

export const parse = asyncHandler(async (req, res) => {
  const detected = await quickUpdateService.parseQuickUpdate(req.userId, req.body.text, req.user.timezone);
  res.json({ detected });
});

export const confirm = asyncHandler(async (req, res) => {
  const results = await quickUpdateService.confirmQuickUpdate(req.userId, req.body, req.user.timezone);
  res.json({ results });
});
