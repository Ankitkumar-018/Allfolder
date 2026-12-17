import mongoose from 'mongoose';

const followUpSchema = new mongoose.Schema(
  {
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['draft', 'sent'], default: 'draft' },
    sentBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    sentAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('FollowUp', followUpSchema);
