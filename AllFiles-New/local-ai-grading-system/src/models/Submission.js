const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    jobId: { type: String, required: true, index: true },
    email: { type: String, required: true, index: true },
    question: { type: String, required: true },
    code: { type: String, required: true },
    inputStatus: { type: String, default: 'Pending' },
    processingStatus: {
      type: String,
      enum: ['Pending', 'Running', 'Completed', 'Failed'],
      default: 'Pending'
    },
    rubric: {
      logic: { type: Number, required: true },
      readability: { type: Number, required: true },
      optimization: { type: Number, required: true }
    },
    aiScores: {
      logic_score: { type: Number, default: 0 },
      readability_score: { type: Number, default: 0 },
      optimization_score: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
      feedback: { type: String, default: '' }
    },
    execution: {
      success: { type: Boolean, default: false },
      stdout: { type: String, default: '' },
      stderr: { type: String, default: '' },
      timedOut: { type: Boolean, default: false },
      exitCode: { type: Number, default: null }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Submission', submissionSchema);
