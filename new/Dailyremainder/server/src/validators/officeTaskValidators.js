import { z } from 'zod';
import { OFFICE_TASK_PRIORITIES, OFFICE_TASK_STATUSES } from '../models/OfficeTask.js';

export const createOfficeTaskSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).optional(),
  priority: z.enum(OFFICE_TASK_PRIORITIES).optional(),
  deadline: z.coerce.date(),
  estimatedMinutes: z.number().min(0).optional(),
  notes: z.string().trim().max(2000).optional(),
});

export const updateOfficeTaskSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(2000).optional(),
  priority: z.enum(OFFICE_TASK_PRIORITIES).optional(),
  deadline: z.coerce.date().optional(),
  estimatedMinutes: z.number().min(0).optional(),
  status: z.enum(OFFICE_TASK_STATUSES).optional(),
  progress: z.number().min(0).max(100).optional(),
  notes: z.string().trim().max(2000).optional(),
});
