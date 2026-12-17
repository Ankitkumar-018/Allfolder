const path = require('path');
const {
  readSubmissionsFromCsv,
  initializeOutputCsv
} = require('../services/csvService');
const { downloadSheetAsCsv } = require('../services/googleSheetService');
const { loadRubricFromFile } = require('../services/gradingService');
const { processGradingJob } = require('../workers/gradingWorker');
const { getSubmissionById: getSubmissionByIdService } = require('../services/submissionService');
const { makeJobId, resolveOutputPath } = require('../utils/fileUtils');
const logger = require('../logger/logger');

const jobs = new Map();

function createInitialJob(jobId, sourceType, sourcePath) {
  return {
    jobId,
    sourceType,
    sourcePath,
    status: 'Pending',
    createdAt: new Date().toISOString(),
    startedAt: null,
    finishedAt: null,
    total: 0,
    completed: 0,
    failed: 0,
    outputCsvPath: null,
    submissionStates: {}
  };
}

async function startCsvGrading(req, res) {
  try {
    const { inputCsvPath, rubricPath, outputCsvPath } = req.body;

    if (!inputCsvPath || !rubricPath) {
      return res.status(400).json({
        error: 'inputCsvPath and rubricPath are required.'
      });
    }

    const jobId = makeJobId();
    const resolvedOutput = resolveOutputPath(
      path.join(process.cwd(), 'data', 'output', 'graded-results-{timestamp}.csv'),
      outputCsvPath
    );

    const job = createInitialJob(jobId, 'csv', path.resolve(inputCsvPath));
    jobs.set(jobId, job);

    const [submissions, rubric] = await Promise.all([
      readSubmissionsFromCsv(inputCsvPath),
      loadRubricFromFile(rubricPath)
    ]);

    await initializeOutputCsv(resolvedOutput);

    processGradingJob({
      job,
      submissions,
      rubric,
      outputCsvPath: resolvedOutput
    }).catch((error) => {
      logger.error(`[${jobId}] Background job failed: ${error.message}`);
      job.status = 'Failed';
      job.finishedAt = new Date().toISOString();
    });

    return res.status(202).json({
      message: 'CSV grading job started.',
      jobId,
      outputCsvPath: resolvedOutput,
      statusUrl: `/api/grading/status/${jobId}`
    });
  } catch (error) {
    logger.error(`Failed to start CSV grading: ${error.message}`);
    return res.status(500).json({ error: error.message });
  }
}

async function startGoogleSheetGrading(req, res) {
  try {
    const { sheetUrl, rubricPath, outputCsvPath } = req.body;

    if (!sheetUrl || !rubricPath) {
      return res.status(400).json({
        error: 'sheetUrl and rubricPath are required.'
      });
    }

    const jobId = makeJobId();
    const downloadedCsvPath = path.join(process.cwd(), 'temp', `${jobId}-sheet.csv`);
    const resolvedOutput = resolveOutputPath(
      path.join(process.cwd(), 'data', 'output', 'graded-results-{timestamp}.csv'),
      outputCsvPath
    );

    const job = createInitialJob(jobId, 'google_sheet', sheetUrl);
    jobs.set(jobId, job);

    await downloadSheetAsCsv(sheetUrl, downloadedCsvPath);

    const [submissions, rubric] = await Promise.all([
      readSubmissionsFromCsv(downloadedCsvPath),
      loadRubricFromFile(rubricPath)
    ]);

    await initializeOutputCsv(resolvedOutput);

    processGradingJob({
      job,
      submissions,
      rubric,
      outputCsvPath: resolvedOutput
    }).catch((error) => {
      logger.error(`[${jobId}] Background job failed: ${error.message}`);
      job.status = 'Failed';
      job.finishedAt = new Date().toISOString();
    });

    return res.status(202).json({
      message: 'Google Sheet grading job started.',
      jobId,
      outputCsvPath: resolvedOutput,
      statusUrl: `/api/grading/status/${jobId}`
    });
  } catch (error) {
    logger.error(`Failed to start Google Sheet grading: ${error.message}`);
    return res.status(500).json({ error: error.message });
  }
}

function getJobStatus(req, res) {
  const { jobId } = req.params;
  const job = jobs.get(jobId);

  if (!job) {
    return res.status(404).json({ error: 'Job not found.' });
  }

  return res.json(job);
}

async function getSubmissionById(req, res) {
  try {
    const submission = await getSubmissionByIdService(req.params.id);

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found.' });
    }

    return res.json(submission);
  } catch (error) {
    logger.error(`Failed to fetch submission: ${error.message}`);
    return res.status(500).json({ error: error.message });
  }
}

module.exports = {
  startCsvGrading,
  startGoogleSheetGrading,
  getJobStatus,
  getSubmissionById
};
