import { z } from 'zod';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../models/Expense.js';

export const createExpenseSchema = z.object({
  amount: z.number().min(0),
  category: z.enum(EXPENSE_CATEGORIES).optional(),
  description: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(PAYMENT_METHODS).optional(),
  date: z.coerce.date().optional(),
});

export const updateExpenseSchema = createExpenseSchema.partial();

export const bulkExpenseSchema = z.object({
  expenses: z.array(createExpenseSchema).min(1).max(50),
});

export const parseExpenseTextSchema = z.object({
  text: z.string().trim().min(1).max(1000),
});
