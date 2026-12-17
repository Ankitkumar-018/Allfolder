const express = require('express');
const {
  startCsvGrading,
  startGoogleSheetGrading,
  getJobStatus,
  getSubmissionById
} = require('../controllers/gradingController');

const router = express.Router();

router.post('/csv', startCsvGrading);
router.post('/google-sheet', startGoogleSheetGrading);
router.get('/status/:jobId', getJobStatus);
router.get('/submission/:id', getSubmissionById);

module.exports = router;
