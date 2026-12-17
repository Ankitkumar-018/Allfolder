import FollowUp from '../models/FollowUp.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const listFollowUps = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

  const [followUps, total] = await Promise.all([
    FollowUp.find(filter)
      .populate({ path: 'patient', populate: { path: 'userId', select: 'name email' } })
      .populate('appointment')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    FollowUp.countDocuments(filter),
  ]);

  return new ApiResponse(200, {
    followUps,
    pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
  }).send(res);
});

export const markFollowUpSent = asyncHandler(async (req, res) => {
  const followUp = await FollowUp.findById(req.params.id);
  if (!followUp) throw new ApiError(404, 'Follow-up not found');

  followUp.status = 'sent';
  followUp.sentBy = req.user._id;
  followUp.sentAt = new Date();
  await followUp.save();

  return new ApiResponse(200, followUp, 'Follow-up marked as sent').send(res);
});
