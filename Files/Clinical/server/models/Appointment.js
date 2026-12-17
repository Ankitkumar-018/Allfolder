import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    appointmentDate: { type: Date, required: true },
    timeSlot: { type: String, required: true }, // e.g. "10:30 AM"
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled', 'completed', 'rescheduled'],
      default: 'pending',
    },
    reasonForVisit: { type: String, trim: true, maxlength: 500 },
    notes: { type: String, trim: true, maxlength: 1000 },
    intakeForm: { type: mongoose.Schema.Types.ObjectId, ref: 'IntakeForm', default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

appointmentSchema.index({ appointmentDate: 1, status: 1 });
appointmentSchema.index({ patient: 1 });

export default mongoose.model('Appointment', appointmentSchema);
