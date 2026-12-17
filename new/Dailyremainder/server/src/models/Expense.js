import mongoose from 'mongoose';

const { Schema } = mongoose;

export const EXPENSE_CATEGORIES = [
  'Food', 'Transport', 'Shopping', 'Bills', 'Education',
  'Health', 'Entertainment', 'Investment', 'Other',
];
export const PAYMENT_METHODS = ['Cash', 'UPI', 'Card', 'Bank', 'Other'];

const expenseSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    category: { type: String, enum: EXPENSE_CATEGORIES, default: 'Other' },
    description: { type: String, trim: true, default: '' },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, default: 'Other' },
    date: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
);

expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ userId: 1, category: 1 });

export const Expense = mongoose.model('Expense', expenseSchema);
