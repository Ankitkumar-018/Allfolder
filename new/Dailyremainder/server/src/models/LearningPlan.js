import mongoose from 'mongoose';

const { Schema } = mongoose;

export const LEARNING_PLAN_STATUSES = ['ACTIVE', 'COMPLETED', 'PAUSED'];

const learningPlanSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    roadmapName: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    targetDate: { type: Date, required: true },
    totalDays: { type: Number, required: true },
    currentDay: { type: Number, default: 1 },
    status: { type: String, enum: LEARNING_PLAN_STATUSES, default: 'ACTIVE' },
    progress: { type: Number, min: 0, max: 100, default: 0 },
  },
  { timestamps: true }
);

// One active plan per user is the expected steady state, but not enforced at the DB level
// so a user can restart/pause and start a fresh plan without deleting history.
learningPlanSchema.index({ userId: 1, status: 1 });

export const LearningPlan = mongoose.model('LearningPlan', learningPlanSchema);
