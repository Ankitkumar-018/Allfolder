import { z } from 'zod';

const timeString = z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Expected HH:mm 24-hour time');

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  timezone: z.string().optional(),
  preferredReminderTime: timeString.optional(),
  morningBriefingTime: timeString.optional(),
  dailyReviewTime: timeString.optional(),
  currency: z.string().trim().min(1).max(10).optional(),
});
