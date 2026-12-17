const router = require('express').Router();
const { protect } = require('../middleware/auth');
const {
  createQuestion, getQuestion, getQuestionAdmin, updateQuestion,
  deleteQuestion, toggleQuestion, regenerateQR, bulkCreateQuestions
} = require('../controllers/questionController');

// Public: student accesses question by ID (no auth needed)
router.get('/:id/public', getQuestion);

// Admin routes
router.use(protect);
router.post('/quiz/:quizId', createQuestion);
router.post('/quiz/:quizId/bulk', bulkCreateQuestions);
router.get('/:id', getQuestionAdmin);
router.put('/:id', updateQuestion);
router.delete('/:id', deleteQuestion);
router.patch('/:id/toggle', toggleQuestion);
router.post('/:id/regenerate-qr', regenerateQR);

module.exports = router;
