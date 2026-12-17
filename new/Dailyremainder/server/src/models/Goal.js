import mongoose from 'mongoose';

const { Schema } = mongoose;

export const GOAL_CATEGORIES = ['Learning', 'Career', 'Finance', 'Fitness', 'Personal', 'Spiritual', 'Other'];
export const GOAL_STATUSES = ['ACTIVE', 'COMPLETED', 'PAUSED', 'ARCHIVED'];
export const GOAL_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
export const GOAL_TIMEFRAMES = ['LONG_TERM', 'MONTHLY', 'WEEKLY'];

const goalSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    category: { type: String, enum: GOAL_CATEGORIES, required: true },
    targetDate: { type: Date },
    status: { type: String, enum: GOAL_STATUSES, default: 'ACTIVE' },
    priority: { type: String, enum: GOAL_PRIORITIES, default: 'MEDIUM' },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    timeframe: { type: String, enum: GOAL_TIMEFRAMES, default: 'LONG_TERM' },
    parentGoalId: { type: Schema.Types.ObjectId, ref: 'Goal', default: null },
  },
  { timestamps: true }
);

goalSchema.index({ userId: 1, status: 1 });

export const Goal = mongoose.model('Goal', goalSchema);
