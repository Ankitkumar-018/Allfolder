import { z } from 'zod';
import { GOAL_CATEGORIES, GOAL_STATUSES, GOAL_PRIORITIES, GOAL_TIMEFRAMES } from '../models/Goal.js';

export const createGoalSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).optional(),
  category: z.enum(GOAL_CATEGORIES),
  targetDate: z.coerce.date().optional(),
  priority: z.enum(GOAL_PRIORITIES).optional(),
  timeframe: z.enum(GOAL_TIMEFRAMES).optional(),
  parentGoalId: z.string().length(24).nullable().optional(),
});

export const updateGoalSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(2000).optional(),
  category: z.enum(GOAL_CATEGORIES).optional(),
  targetDate: z.coerce.date().optional(),
  status: z.enum(GOAL_STATUSES).optional(),
  priority: z.enum(GOAL_PRIORITIES).optional(),
  progress: z.number().min(0).max(100).optional(),
  timeframe: z.enum(GOAL_TIMEFRAMES).optional(),
  parentGoalId: z.string().length(24).nullable().optional(),
});
