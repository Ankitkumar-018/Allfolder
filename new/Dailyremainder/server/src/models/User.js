import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    timezone: {
      type: String,
      default: 'Asia/Kolkata',
    },
    // HH:mm 24-hour local time strings, interpreted in `timezone`
    preferredReminderTime: {
      type: String,
      default: '09:00',
    },
    morningBriefingTime: {
      type: String,
      default: '06:30',
    },
    dailyReviewTime: {
      type: String,
      default: '21:30',
    },
    currency: {
      type: String,
      default: 'INR',
    },
  },
  { timestamps: true }
);

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

export const User = mongoose.model('User', userSchema);
