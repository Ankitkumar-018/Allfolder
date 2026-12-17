const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
    isActive: { type: Boolean, default: true },
    showCorrectAnswer: { type: Boolean, default: false },
    timerEnabled: { type: Boolean, default: false },
    defaultTimerSeconds: { type: Number, default: 30 },
    questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    tags: [String],
  },
  { timestamps: true }
);

quizSchema.virtual('questionCount').get(function () {
  return this.questions.length;
});

module.exports = mongoose.model('Quiz', quizSchema);
