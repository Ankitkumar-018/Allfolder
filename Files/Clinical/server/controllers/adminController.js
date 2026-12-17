import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import IntakeForm from '../models/IntakeForm.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const [totalUsers, totalPatients, totalAppointments, statusCounts, intakeCount, usersByRole] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'patient' }),
      Appointment.countDocuments(),
      Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      IntakeForm.countDocuments(),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    ]);

  // Appointments booked per day for the last 14 days - feeds the admin trend chart.
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
  const dailyTrend = await Appointment.aggregate([
    { $match: { createdAt: { $gte: fourteenDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return new ApiResponse(200, {
    totalUsers,
    totalPatients,
    totalAppointments,
    totalIntakeForms: intakeCount,
    statusCounts: Object.fromEntries(statusCounts.map((s) => [s._id, s.count])),
    usersByRole: Object.fromEntries(usersByRole.map((r) => [r._id, r.count])),
    dailyTrend: dailyTrend.map((d) => ({ date: d._id, count: d.count })),
  }).send(res);
});
