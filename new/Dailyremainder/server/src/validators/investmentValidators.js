import { z } from 'zod';
import { INVESTMENT_STATUSES } from '../models/InvestmentGoal.js';

export const createInvestmentSchema = z.object({
  title: z.string().trim().min(1).max(200),
  targetAmount: z.number().min(0),
  monthlyTarget: z.number().min(0).optional(),
  amountInvested: z.number().min(0).optional(),
  startDate: z.coerce.date().optional(),
  targetDate: z.coerce.date().optional(),
  notes: z.string().trim().max(2000).optional(),
});

export const updateInvestmentSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  targetAmount: z.number().min(0).optional(),
  monthlyTarget: z.number().min(0).optional(),
  amountInvested: z.number().min(0).optional(),
  startDate: z.coerce.date().optional(),
  targetDate: z.coerce.date().optional(),
  status: z.enum(INVESTMENT_STATUSES).optional(),
  notes: z.string().trim().max(2000).optional(),
});
