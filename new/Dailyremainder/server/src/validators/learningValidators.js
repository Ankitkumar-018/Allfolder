import { z } from 'zod';
import { LEARNING_SESSION_STATUSES } from '../models/LearningSession.js';

export const startPlanSchema = z.object({
  startDate: z.coerce.date().optional(),
});

export const updateSessionSchema = z.object({
  actualMinutes: z.number().min(0).optional(),
  status: z.enum(LEARNING_SESSION_STATUSES).optional(),
  confidenceScore: z.number().min(1).max(5).optional(),
  implementationCompleted: z.boolean().optional(),
  practiceCompleted: z.boolean().optional(),
  projectWorkCompleted: z.boolean().optional(),
  notes: z.string().trim().max(2000).optional(),
});
