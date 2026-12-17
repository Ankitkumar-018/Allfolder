const router = require('express').Router();
const { protect } = require('../middleware/auth');
const {
  createQuiz, getQuizzes, getQuiz, updateQuiz, deleteQuiz, getQuizAnalytics, bulkCreateLecture, searchQuizzes
} = require('../controllers/quizController');
const { exportCSV } = require('../controllers/responseController');

// All quiz routes require admin auth
router.use(protect);

router.route('/').get(getQuizzes).post(createQuiz);
router.get('/search', searchQuizzes);
router.post('/bulk-create', bulkCreateLecture);
router.route('/:id').get(getQuiz).put(updateQuiz).delete(deleteQuiz);
router.get('/:id/analytics', getQuizAnalytics);
router.get('/:quizId/export', exportCSV);

module.exports = router;
