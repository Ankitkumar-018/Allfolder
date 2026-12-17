import mongoose from 'mongoose';

const { Schema } = mongoose;

export const OFFICE_TASK_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
export const OFFICE_TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'OVERDUE'];

const officeTaskSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    priority: { type: String, enum: OFFICE_TASK_PRIORITIES, default: 'MEDIUM' },
    deadline: { type: Date, required: true },
    estimatedMinutes: { type: Number, min: 0, default: 30 },
    status: { type: String, enum: OFFICE_TASK_STATUSES, default: 'TODO' },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    notes: { type: String, trim: true, default: '' },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

officeTaskSchema.index({ userId: 1, deadline: 1 });
officeTaskSchema.index({ userId: 1, status: 1 });

export const OfficeTask = mongoose.model('OfficeTask', officeTaskSchema);
