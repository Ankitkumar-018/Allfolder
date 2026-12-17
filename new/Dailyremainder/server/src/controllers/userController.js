import { asyncHandler } from '../utils/asyncHandler.js';
import { User } from '../models/User.js';

export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({ user: req.user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.userId,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  res.status(200).json({ user });
});
