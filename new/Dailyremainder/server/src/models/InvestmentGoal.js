import mongoose from 'mongoose';

const { Schema } = mongoose;

export const INVESTMENT_STATUSES = ['ACTIVE', 'COMPLETED', 'PAUSED'];

const investmentGoalSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    targetAmount: { type: Number, min: 0, required: true },
    monthlyTarget: { type: Number, min: 0, default: 0 },
    amountInvested: { type: Number, min: 0, default: 0 },
    startDate: { type: Date, default: Date.now },
    targetDate: { type: Date },
    status: { type: String, enum: INVESTMENT_STATUSES, default: 'ACTIVE' },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

investmentGoalSchema.index({ userId: 1, status: 1 });

export const InvestmentGoal = mongoose.model('InvestmentGoal', investmentGoalSchema);
