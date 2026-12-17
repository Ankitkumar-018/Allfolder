import mongoose from 'mongoose';

const clinicScheduleSchema = new mongoose.Schema(
  {
    dayOfWeek: {
      type: String,
      enum: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true,
      unique: true,
    },
    openTime: { type: String, default: '09:00' }, // 24h "HH:mm"
    closeTime: { type: String, default: '17:00' },
    slotDurationMinutes: { type: Number, default: 30 },
    isClosed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('ClinicSchedule', clinicScheduleSchema);
