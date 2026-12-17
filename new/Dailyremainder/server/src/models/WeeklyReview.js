import mongoose from 'mongoose';

const { Schema } = mongoose;

const weeklyReviewSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    weekStartDate: { type: String, required: true }, // YYYY-MM-DD
    weekEndDate: { type: String, required: true },

    scores: {
      learning: { type: Number, default: 0 },
      office: { type: Number, default: 0 },
      exercise: { type: Number, default: 0 },
      spiritual: { type: Number, default: 0 },
      finance: { type: Number, default: 0 },
      expense: { type: Number, default: 0 },
    },
    overallScore: { type: Number, min: 0, max: 100, default: 0 },

    learningHours: { type: Number, default: 0 },
    expenseSummary: {
      total: { type: Number, default: 0 },
      byCategory: { type: Schema.Types.Mixed, default: {} },
    },
    investmentProgress: { type: Schema.Types.Mixed, default: {} },

    bestArea: { type: String, default: '' },
    weakestArea: { type: String, default: '' },
    repeatedProblems: { type: [String], default: [] },
    recommendations: { type: [String], default: [] },
  },
  { timestamps: true }
);

weeklyReviewSchema.index({ userId: 1, weekStartDate: 1 }, { unique: true });

export const WeeklyReview = mongoose.model('WeeklyReview', weeklyReviewSchema);
