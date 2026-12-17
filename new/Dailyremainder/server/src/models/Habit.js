import mongoose from 'mongoose';

const { Schema } = mongoose;

export const HABIT_CATEGORIES = ['EXERCISE', 'SPIRITUAL', 'OTHER'];

const habitSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: HABIT_CATEGORIES, default: 'OTHER' },
    // Target number of times per week this habit should be completed
    targetFrequency: { type: Number, min: 1, max: 7, default: 7 },
    // HH:mm 24-hour local time, interpreted in the user's timezone
    preferredTime: { type: String, default: '18:00' },
    duration: { type: Number, min: 1, default: 30 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

habitSchema.index({ userId: 1, active: 1 });

export const Habit = mongoose.model('Habit', habitSchema);
