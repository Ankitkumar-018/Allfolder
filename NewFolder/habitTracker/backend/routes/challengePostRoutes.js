const express = require('express');
const router = express.Router({ mergeParams: true }); // to access :challengeId from parent
const { protect } = require('../middleware/authMiddleware');
const upload = require('../config/upload');
const {
  createPost,
  getPosts,
  toggleLike,
  addComment,
  deletePost,
} = require('../controllers/challengePostController');

router.use(protect);

// GET  /api/challenges/:challengeId/posts  — get all posts for a challenge
router.get('/', getPosts);

// POST /api/challenges/:challengeId/posts  — create a post (with optional image)
router.post('/', upload.single('image'), createPost);

// POST /api/challenges/posts/:postId/like   — like/unlike
router.post('/:postId/like', toggleLike);

// POST /api/challenges/posts/:postId/comment — add comment
router.post('/:postId/comment', addComment);

// DELETE /api/challenges/posts/:postId — delete post
router.delete('/:postId', deletePost);

module.exports = router;
