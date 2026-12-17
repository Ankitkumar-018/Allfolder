import mongoose from 'mongoose';

const { Schema } = mongoose;

export const NOTIFICATION_TYPES = [
  'MORNING_BRIEFING', 'LEARNING_START', 'OFFICE_DEADLINE', 'EXERCISE',
  'CHANTING', 'MARKET_REVIEW', 'EXPENSE_REVIEW', 'DAILY_REVIEW',
];
export const NOTIFICATION_STATUSES = ['SCHEDULED', 'SENT', 'FAILED', 'CANCELLED'];

const notificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    subject: { type: String, required: true },
    content: { type: String, required: true },
    scheduledAt: { type: Date, required: true },
    sentAt: { type: Date, default: null },
    status: { type: String, enum: NOTIFICATION_STATUSES, default: 'SCHEDULED' },
    relatedEntityId: { type: Schema.Types.ObjectId, default: null },
    // dedupe key so a cron tick never sends the same reminder twice for the same day/entity
    dedupeKey: { type: String, required: true },
    error: { type: String, default: null },
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, dedupeKey: 1 }, { unique: true });
notificationSchema.index({ status: 1, scheduledAt: 1 });

export const Notification = mongoose.model('Notification', notificationSchema);
