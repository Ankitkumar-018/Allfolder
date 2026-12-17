import { z } from 'zod';

export const dailyReviewQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const recordWhatWentWrongSchema = z.object({
  whatWentWrong: z.string().trim().max(2000).optional(),
  marketReviewCompleted: z.boolean().optional(),
});

export const weeklyReviewQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const monthlyReviewQuerySchema = z.object({
  year: z.coerce.number().int().optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
});
