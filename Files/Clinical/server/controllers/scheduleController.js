import ClinicSchedule from '../models/ClinicSchedule.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const getSchedule = asyncHandler(async (req, res) => {
  const schedule = await ClinicSchedule.find().sort({
    // Keep a stable Sun-Sat display order regardless of insertion order.
    dayOfWeek: 1,
  });
  return new ApiResponse(200, schedule).send(res);
});

export const updateSchedule = asyncHandler(async (req, res) => {
  const { days } = req.body; // array of { dayOfWeek, openTime, closeTime, slotDurationMinutes, isClosed }
  const updates = await Promise.all(
    days.map((day) =>
      ClinicSchedule.findOneAndUpdate({ dayOfWeek: day.dayOfWeek }, day, {
        new: true,
        upsert: true,
      })
    )
  );
  return new ApiResponse(200, updates, 'Clinic schedule updated').send(res);
});
