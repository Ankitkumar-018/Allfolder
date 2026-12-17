import mongoose from 'mongoose';

const intakeFormSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
      unique: true,
    },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },

    // Intake fields (per spec)
    patientName: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0, max: 130 },
    gender: { type: String, enum: ['male', 'female', 'other', 'prefer_not_to_say'], required: true },
    phone: { type: String, required: true, trim: true },
    emergencyContact: { type: String, trim: true },
    symptoms: { type: String, required: true, trim: true, maxlength: 2000 },
    duration: { type: String, trim: true }, // e.g. "3 days"
    allergies: { type: String, trim: true, default: '' },
    currentMedication: { type: String, trim: true, default: '' },
    pastMedicalHistory: { type: String, trim: true, default: '' },
    additionalNotes: { type: String, trim: true, default: '' },

    // AI-generated administrative summary (never diagnostic)
    aiSummary: {
      summary: { type: String, default: '' },
      missingFields: [{ type: String }],
      followUpQuestions: [{ type: String }],
      adminNotes: [{ type: String }],
      generatedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

export default mongoose.model('IntakeForm', intakeFormSchema);
