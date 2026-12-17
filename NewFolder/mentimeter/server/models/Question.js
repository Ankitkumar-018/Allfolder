const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  isCorrect: { type: Boolean, default: false },
  color: { type: String, default: '#6366f1' },
});

const questionSchema = new mongoose.Schema(
  {
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
    text: { type: String, required: true },
    type: { type: String, enum: ['mcq', 'text'], default: 'mcq' },
    options: {
      type: [optionSchema],
      validate: {
        validator: function (opts) {
          if (this.type === 'mcq') return opts.length >= 2 && opts.length <= 6;
          return true;
        },
        message: 'MCQ questions must have 2–6 options',
      },
    },
    correctOptionIndex: { type: Number },
    timerSeconds: { type: Number, default: 30 },
    isOpen: { type: Boolean, default: true },
    qrCode: { type: String },
    accessUrl: { type: String },
    order: { type: Number, default: 0 },
    media: { type: String },
  },
  { timestamps: true }
);

questionSchema.index({ quiz: 1, order: 1 });

module.exports = mongoose.model('Question', questionSchema);
