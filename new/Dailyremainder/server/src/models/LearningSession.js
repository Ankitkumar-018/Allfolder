import mongoose from 'mongoose';

const { Schema } = mongoose;

export const LEARNING_SESSION_STATUSES = [
  'NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'PARTIALLY_COMPLETED', 'NEEDS_REVISION',
];

const learningSessionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    learningPlanId: { type: Schema.Types.ObjectId, ref: 'LearningPlan', required: true, index: true },
    learningTopicId: { type: Schema.Types.ObjectId, ref: 'LearningTopic', required: true },
    date: { type: String, required: true }, // YYYY-MM-DD in the user's timezone
    phase: { type: String, required: true },
    topic: { type: String, required: true },
    subtopics: { type: [String], default: [] },
    plannedMinutes: { type: Number, default: 0 },
    actualMinutes: { type: Number, default: 0 },
    status: { type: String, enum: LEARNING_SESSION_STATUSES, default: 'NOT_STARTED' },
    // 1 = don't understand, 2 = weak, 3 = basic, 4 = good, 5 = can explain and implement independently
    confidenceScore: { type: Number, min: 1, max: 5, default: null },
    implementationCompleted: { type: Boolean, default: false },
    practiceCompleted: { type: Boolean, default: false },
    projectWorkCompleted: { type: Boolean, default: false },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

learningSessionSchema.index({ userId: 1, date: 1 });
learningSessionSchema.index({ learningPlanId: 1, learningTopicId: 1 }, { unique: true });

export const LearningSession = mongoose.model('LearningSession', learningSessionSchema);
