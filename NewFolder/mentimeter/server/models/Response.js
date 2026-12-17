const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
    studentName: { type: String, required: true, trim: true },
    sessionId: { type: String, required: true },
    selectedOptionIndex: { type: Number },
    textAnswer: { type: String },
    isCorrect: { type: Boolean, default: false },
    timeTakenMs: { type: Number, required: true },
    submittedAt: { type: Date, default: Date.now },
    ipAddress: { type: String },
  },
  { timestamps: true }
);

// One submission per session per question
responseSchema.index({ question: 1, sessionId: 1 }, { unique: true });
responseSchema.index({ question: 1, isCorrect: 1, timeTakenMs: 1 });

module.exports = mongoose.model('Response', responseSchema);
