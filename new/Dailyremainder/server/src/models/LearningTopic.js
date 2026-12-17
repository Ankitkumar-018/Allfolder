import mongoose from 'mongoose';

const { Schema } = mongoose;

export const LEARNING_TOPIC_PHASES = ['FOUNDATIONS', 'CLASSICAL_ML', 'DEEP_LEARNING'];
export const LEARNING_TOPIC_TYPES = ['CONCEPT', 'PROJECT', 'REVISION'];
export const LEARNING_TOPIC_STATUSES = [
  'NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'PARTIALLY_COMPLETED', 'NEEDS_REVISION',
];

// A LearningTopic is one curriculum day, cloned onto a user's LearningPlan when they start it.
// The canonical 45-day content lives in services/curriculum/mlDlRoadmap.js.
const learningTopicSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    learningPlanId: { type: Schema.Types.ObjectId, ref: 'LearningPlan', required: true, index: true },
    day: { type: Number, required: true },
    phase: { type: String, enum: LEARNING_TOPIC_PHASES, required: true },
    title: { type: String, required: true, trim: true },
    subtopics: { type: [String], default: [] },
    type: { type: String, enum: LEARNING_TOPIC_TYPES, default: 'CONCEPT' },
    hasMath: { type: Boolean, default: false },
    estimatedMinutes: { type: Number, default: 150 },
    status: { type: String, enum: LEARNING_TOPIC_STATUSES, default: 'NOT_STARTED' },
  },
  { timestamps: true }
);

learningTopicSchema.index({ learningPlanId: 1, day: 1 }, { unique: true });

export const LearningTopic = mongoose.model('LearningTopic', learningTopicSchema);
