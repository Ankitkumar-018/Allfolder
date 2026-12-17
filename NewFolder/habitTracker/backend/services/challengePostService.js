const ChallengePost = require('../models/ChallengePost');
const Challenge = require('../models/Challenge');
const logger = require('../config/logger');
const fs = require('fs');
const path = require('path');

/**
 * Create a new progress post for a challenge
 */
const createPost = async (userId, challengeId, { caption, mood }, imageFile) => {
  // Verify user is participant
  const challenge = await Challenge.findById(challengeId);
  if (!challenge) {
    const error = new Error('Challenge not found');
    error.statusCode = 404;
    throw error;
  }

  const isParticipant = challenge.participants.some(
    (p) => p.userId.toString() === userId.toString()
  );
  if (!isParticipant) {
    const error = new Error('You must join the challenge before posting');
    error.statusCode = 403;
    throw error;
  }

  // Calculate which day of the challenge this is
  const startDate = new Date(challenge.startDate);
  const today = new Date();
  const dayNumber = Math.max(1, Math.ceil((today - startDate) / (1000 * 60 * 60 * 24)) + 1);

  const imageUrl = imageFile ? `/uploads/${imageFile.filename}` : null;

  const post = await ChallengePost.create({
    challengeId,
    userId,
    caption: caption || '',
    imageUrl,
    dayNumber,
    mood: mood || 'good',
  });

  await post.populate('userId', 'name avatar');
  logger.info('Challenge post created', { userId, challengeId, postId: post._id });

  return post;
};

/**
 * Get all posts for a challenge, newest first
 */
const getChallengePosts = async (challengeId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const posts = await ChallengePost.find({ challengeId })
    .populate('userId', 'name avatar')
    .populate('comments.userId', 'name')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await ChallengePost.countDocuments({ challengeId });
  return { posts, total, page, limit };
};

/**
 * Like / Unlike a post (toggle)
 */
const toggleLike = async (userId, postId) => {
  const post = await ChallengePost.findById(postId);
  if (!post) {
    const error = new Error('Post not found');
    error.statusCode = 404;
    throw error;
  }

  const alreadyLiked = post.likes.some((l) => l.userId.toString() === userId.toString());

  if (alreadyLiked) {
    post.likes = post.likes.filter((l) => l.userId.toString() !== userId.toString());
  } else {
    post.likes.push({ userId });
  }

  await post.save();
  return { liked: !alreadyLiked, likeCount: post.likes.length };
};

/**
 * Add a comment to a post
 */
const addComment = async (userId, postId, text) => {
  const post = await ChallengePost.findById(postId);
  if (!post) {
    const error = new Error('Post not found');
    error.statusCode = 404;
    throw error;
  }

  if (!text?.trim()) {
    const error = new Error('Comment cannot be empty');
    error.statusCode = 400;
    throw error;
  }

  post.comments.push({ userId, text: text.trim() });
  await post.save();
  await post.populate('comments.userId', 'name');

  const newComment = post.comments[post.comments.length - 1];
  return newComment;
};

/**
 * Delete a post (only owner can delete)
 */
const deletePost = async (userId, postId) => {
  const post = await ChallengePost.findOne({ _id: postId, userId });
  if (!post) {
    const error = new Error('Post not found or not authorized');
    error.statusCode = 404;
    throw error;
  }

  // Delete image file if exists
  if (post.imageUrl) {
    const filePath = path.join(__dirname, '..', post.imageUrl);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

  await post.deleteOne();
  logger.info('Challenge post deleted', { userId, postId });
};

module.exports = { createPost, getChallengePosts, toggleLike, addComment, deletePost };
