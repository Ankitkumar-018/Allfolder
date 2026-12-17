import mongoose from 'mongoose';

const { Schema } = mongoose;

export const HABIT_LOG_STATUSES = ['COMPLETED', 'PARTIALLY_COMPLETED', 'MISSED'];

const habitLogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    habitId: { type: Schema.Types.ObjectId, ref: 'Habit', required: true, index: true },
    date: { type: String, required: true }, // YYYY-MM-DD in the user's timezone
    status: { type: String, enum: HABIT_LOG_STATUSES, required: true },
    actualDuration: { type: Number, min: 0, default: 0 },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

habitLogSchema.index({ userId: 1, habitId: 1, date: 1 }, { unique: true });

export const HabitLog = mongoose.model('HabitLog', habitLogSchema);
