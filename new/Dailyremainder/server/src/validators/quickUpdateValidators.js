import { z } from 'zod';

export const parseQuickUpdateSchema = z.object({
  text: z.string().trim().min(1).max(2000),
});

export const confirmQuickUpdateSchema = z.object({
  learning: z.array(z.object({
    sessionId: z.string(),
    actualMinutes: z.number().min(0).optional(),
    markCompleted: z.boolean().optional(),
    confidenceScore: z.number().min(1).max(5).optional(),
  })).optional(),
  office: z.array(z.object({
    taskId: z.string(),
    status: z.string().optional(),
  })).optional(),
  expenses: z.array(z.object({
    amount: z.number().min(0),
    category: z.string().optional(),
    description: z.string().optional(),
  })).optional(),
  habits: z.array(z.object({
    habitId: z.string(),
    status: z.string().optional(),
  })).optional(),
});
