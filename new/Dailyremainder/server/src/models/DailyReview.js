import mongoose from 'mongoose';

const { Schema } = mongoose;

const dailyReviewSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true }, // YYYY-MM-DD in the user's timezone

    learning: {
      plannedMinutes: { type: Number, default: 0 },
      actualMinutes: { type: Number, default: 0 },
      topicsCompleted: { type: Number, default: 0 },
    },
    office: {
      completed: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
    exercise: {
      status: { type: String, enum: ['COMPLETED', 'PARTIALLY_COMPLETED', 'MISSED', 'NOT_SCHEDULED'], default: 'NOT_SCHEDULED' },
    },
    chanting: {
      status: { type: String, enum: ['COMPLETED', 'PARTIALLY_COMPLETED', 'MISSED', 'NOT_SCHEDULED'], default: 'NOT_SCHEDULED' },
    },
    investment: {
      marketReviewCompleted: { type: Boolean, default: false },
    },
    expense: {
      total: { type: Number, default: 0 },
    },

    scoreBreakdown: {
      learning: { type: Number, default: 0 },
      office: { type: Number, default: 0 },
      exercise: { type: Number, default: 0 },
      habits: { type: Number, default: 0 },
      finance: { type: Number, default: 0 },
      expenseDiscipline: { type: Number, default: 0 },
    },
    overallScore: { type: Number, min: 0, max: 100, default: 0 },

    whatWentWrong: { type: String, trim: true, default: '' },
    aiInsights: { type: [String], default: [] },
  },
  { timestamps: true }
);

dailyReviewSchema.index({ userId: 1, date: 1 }, { unique: true });

export const DailyReview = mongoose.model('DailyReview', dailyReviewSchema);
