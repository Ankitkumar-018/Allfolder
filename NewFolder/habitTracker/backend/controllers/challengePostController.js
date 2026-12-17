const challengePostService = require('../services/challengePostService');
const { sendSuccess, sendError } = require('../utils/responseFormatter');

const createPost = async (req, res) => {
  try {
    const post = await challengePostService.createPost(
      req.user._id,
      req.params.challengeId,
      req.body,
      req.file // multer file
    );
    sendSuccess(res, { post }, 'Progress post shared!', 201);
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const getPosts = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const result = await challengePostService.getChallengePosts(
      req.params.challengeId,
      page || 1,
      limit || 20
    );
    sendSuccess(res, result, 'Posts fetched');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const toggleLike = async (req, res) => {
  try {
    const result = await challengePostService.toggleLike(req.user._id, req.params.postId);
    sendSuccess(res, result, result.liked ? 'Liked!' : 'Unliked');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const addComment = async (req, res) => {
  try {
    const comment = await challengePostService.addComment(
      req.user._id,
      req.params.postId,
      req.body.text
    );
    sendSuccess(res, { comment }, 'Comment added', 201);
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const deletePost = async (req, res) => {
  try {
    await challengePostService.deletePost(req.user._id, req.params.postId);
    sendSuccess(res, {}, 'Post deleted');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

module.exports = { createPost, getPosts, toggleLike, addComment, deletePost };
