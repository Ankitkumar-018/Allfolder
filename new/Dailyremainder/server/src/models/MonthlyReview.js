import mongoose from 'mongoose';

const { Schema } = mongoose;

const monthlyReviewSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    month: { type: Number, required: true }, // 1-12
    year: { type: Number, required: true },

    monthlyGoalProgress: { type: Schema.Types.Mixed, default: [] },
    learningProgress: { type: Schema.Types.Mixed, default: {} },
    projectProgress: { type: [String], default: [] },
    officeProductivity: { type: Schema.Types.Mixed, default: {} },
    exerciseConsistencyPct: { type: Number, default: 0 },
    expenseTrends: { type: Schema.Types.Mixed, default: {} },
    investmentProgress: { type: Schema.Types.Mixed, default: {} },
    habitConsistency: { type: Schema.Types.Mixed, default: {} },

    majorAchievements: { type: [String], default: [] },
    majorProblems: { type: [String], default: [] },
    nextMonthPriorities: { type: [String], default: [] },
  },
  { timestamps: true }
);

monthlyReviewSchema.index({ userId: 1, year: 1, month: 1 }, { unique: true });

export const MonthlyReview = mongoose.model('MonthlyReview', monthlyReviewSchema);
