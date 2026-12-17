const path = require('path');
const { runCodeSafely } = require('../services/codeRunnerService');
const { gradeWithOllama } = require('../services/ollamaService');
const { createSubmissionRecord } = require('../services/submissionService');
const { appendOutputRow } = require('../services/csvService');
const { validateSubmissionRow } = require('../services/gradingService');
const logger = require('../logger/logger');

async function processGradingJob({
  job,
  submissions,
  rubric,
  outputCsvPath
}) {
  job.status = 'Running';
  job.startedAt = new Date().toISOString();
  job.total = submissions.length;

  logger.info(`[${job.jobId}] Grading started. Total submissions: ${submissions.length}`);

  for (let index = 0; index < submissions.length; index += 1) {
    const row = submissions[index];
    const rowNumber = index + 1;

    const submissionState = {
      rowNumber,
      email: row.email,
      status: 'Running',
      error: ''
    };

    job.submissionStates[rowNumber] = submissionState;

    try {
      if (!validateSubmissionRow(row)) {
        throw new Error('Invalid row. Required fields: email, question, code.');
      }

      const executionResult = await runCodeSafely(row.code);

      const aiResult = await gradeWithOllama({
        question: row.question,
        code: row.code,
        executionResult,
        rubric
      });

      await createSubmissionRecord({
        jobId: job.jobId,
        email: row.email,
        question: row.question,
        code: row.code,
        inputStatus: row.status,
        processingStatus: 'Completed',
        rubric,
        aiScores: aiResult,
        execution: executionResult
      });

      await appendOutputRow(outputCsvPath, {
        email: row.email,
        total_marks: aiResult.total,
        feedback: aiResult.feedback,
        status: 'Completed'
      });

      submissionState.status = 'Completed';
      job.completed += 1;
      logger.info(`[${job.jobId}] Row ${rowNumber} completed (${row.email}).`);
    } catch (error) {
      const failureFeedback = `Grading failed: ${error.message}`;

      await createSubmissionRecord({
        jobId: job.jobId,
        email: row.email || `invalid-row-${rowNumber}`,
        question: row.question || '',
        code: row.code || '',
        inputStatus: row.status || 'Pending',
        processingStatus: 'Failed',
        rubric,
        aiScores: {
          logic_score: 0,
          readability_score: 0,
          optimization_score: 0,
          total: 0,
          feedback: failureFeedback
        },
        execution: {
          success: false,
          stdout: '',
          stderr: error.message,
          timedOut: false,
          exitCode: null
        }
      });

      await appendOutputRow(outputCsvPath, {
        email: row.email || `invalid-row-${rowNumber}`,
        total_marks: 0,
        feedback: failureFeedback,
        status: 'Failed'
      });

      submissionState.status = 'Failed';
      submissionState.error = error.message;
      job.failed += 1;

      logger.error(`[${job.jobId}] Row ${rowNumber} failed: ${error.message}`);
    }
  }

  job.finishedAt = new Date().toISOString();
  job.status = 'Completed';
  job.outputCsvPath = path.resolve(outputCsvPath);

  logger.info(`[${job.jobId}] Grading finished. Completed: ${job.completed}, Failed: ${job.failed}`);
}

module.exports = { processGradingJob };
