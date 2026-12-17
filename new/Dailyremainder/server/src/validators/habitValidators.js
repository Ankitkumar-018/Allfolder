import { z } from 'zod';
import { HABIT_CATEGORIES } from '../models/Habit.js';
import { HABIT_LOG_STATUSES } from '../models/HabitLog.js';

const timeString = z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Expected HH:mm 24-hour time');

export const createHabitSchema = z.object({
  name: z.string().trim().min(1).max(100),
  category: z.enum(HABIT_CATEGORIES).optional(),
  targetFrequency: z.number().min(1).max(7).optional(),
  preferredTime: timeString.optional(),
  duration: z.number().min(1).optional(),
});

export const updateHabitSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  category: z.enum(HABIT_CATEGORIES).optional(),
  targetFrequency: z.number().min(1).max(7).optional(),
  preferredTime: timeString.optional(),
  duration: z.number().min(1).optional(),
  active: z.boolean().optional(),
});

export const logHabitSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z.enum(HABIT_LOG_STATUSES),
  actualDuration: z.number().min(0).optional(),
  notes: z.string().trim().max(1000).optional(),
});
