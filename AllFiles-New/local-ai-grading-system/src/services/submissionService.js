const Submission = require('../models/Submission');

async function createSubmissionRecord(data) {
  return Submission.create(data);
}

async function getSubmissionById(id) {
  return Submission.findById(id).lean();
}

module.exports = {
  createSubmissionRecord,
  getSubmissionById
};
