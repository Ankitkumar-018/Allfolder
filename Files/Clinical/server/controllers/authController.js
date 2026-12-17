import crypto from 'crypto';
import User from '../models/User.js';
import Patient from '../models/Patient.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { generateToken } from '../utils/generateToken.js';
import { recordAudit } from '../services/auditService.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'An account with this email already exists');

  // Only allow self-registration as patient/receptionist/doctor from the public endpoint.
  // Admin accounts must be created by an existing admin via /admin/users.
  const safeRole = role === 'admin' ? 'patient' : role || 'patient';

  const user = await User.create({ name, email, password, role: safeRole, phone });

  if (safeRole === 'patient') {
    await Patient.create({ userId: user._id });
  }

  await recordAudit({ userId: user._id, action: 'USER_REGISTERED', entity: 'User', entityId: user._id });

  const token = generateToken(user._id, user.role);
  return new ApiResponse(201, { user: user.toSafeObject(), token }, 'Registration successful').send(res);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated');

  const token = generateToken(user._id, user.role);
  return new ApiResponse(200, { user: user.toSafeObject(), token }, 'Login successful').send(res);
});

export const getProfile = asyncHandler(async (req, res) => {
  let profile = null;
  if (req.user.role === 'patient') {
    profile = await Patient.findOne({ userId: req.user._id });
  }
  return new ApiResponse(200, { user: req.user.toSafeObject(), profile }, 'Profile fetched').send(res);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, ...patientFields } = req.body;

  if (name !== undefined) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  await req.user.save();

  let profile = null;
  if (req.user.role === 'patient') {
    const allowed = [
      'dateOfBirth',
      'gender',
      'phone',
      'address',
      'emergencyContact',
      'allergies',
      'currentMedications',
      'pastMedicalHistory',
      'bloodGroup',
    ];
    const updates = {};
    for (const key of allowed) {
      if (patientFields[key] !== undefined) updates[key] = patientFields[key];
    }
    profile = await Patient.findOneAndUpdate({ userId: req.user._id }, updates, {
      new: true,
      upsert: true,
    });
  }

  return new ApiResponse(200, { user: req.user.toSafeObject(), profile }, 'Profile updated').send(res);
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  // Always return 200 to avoid leaking which emails are registered.
  if (!user) {
    return new ApiResponse(200, null, 'If that email exists, a reset link has been generated').send(res);
  }

  const rawToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // No email transport configured in this build - the token is returned
  // directly so the reset flow is testable end-to-end without SMTP.
  return new ApiResponse(
    200,
    { resetToken: rawToken },
    'If that email exists, a reset link has been generated'
  ).send(res);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  }).select('+resetPasswordToken +resetPasswordExpire');

  if (!user) throw new ApiError(400, 'Password reset token is invalid or has expired');

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  return new ApiResponse(200, null, 'Password has been reset successfully').send(res);
});
