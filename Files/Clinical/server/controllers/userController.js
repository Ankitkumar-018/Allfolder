import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { recordAudit } from '../services/auditService.js';

export const listUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 10 } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) filter.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
  ];

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(filter),
  ]);

  return new ApiResponse(200, {
    users,
    pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
  }).send(res);
});

export const updateUser = asyncHandler(async (req, res) => {
  const { role, isActive, name, phone } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  if (role !== undefined) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  await user.save();

  await recordAudit({
    userId: req.user._id,
    action: 'USER_UPDATED_BY_ADMIN',
    entity: 'User',
    entityId: user._id,
    metadata: { role, isActive },
  });

  return new ApiResponse(200, user.toSafeObject(), 'User updated successfully').send(res);
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  if (String(user._id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot delete your own account');
  }

  await user.deleteOne();

  await recordAudit({
    userId: req.user._id,
    action: 'USER_DELETED_BY_ADMIN',
    entity: 'User',
    entityId: user._id,
  });

  return new ApiResponse(200, null, 'User deleted successfully').send(res);
});
