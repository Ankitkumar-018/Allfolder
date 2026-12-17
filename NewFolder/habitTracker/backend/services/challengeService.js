const Challenge = require('../models/Challenge');
const logger = require('../config/logger');

const createChallenge = async (userId, challengeData) => {
  const challenge = await Challenge.create({ creator: userId, ...challengeData, participants: [{ userId }] });
  logger.info('Challenge created', { userId, challengeId: challenge._id });
  return challenge;
};

const getChallenges = async (filter = 'active') => {
  const now = new Date();
  let query = { isActive: true };

  if (filter === 'active') query.endDate = { $gte: now };
  if (filter === 'ended') query.endDate = { $lt: now };

  return Challenge.find(query)
    .populate('creator', 'name avatar')
    .populate('participants.userId', 'name avatar')
    .sort({ createdAt: -1 });
};

const getChallengeById = async (challengeId) => {
  const challenge = await Challenge.findById(challengeId)
    .populate('creator', 'name avatar')
    .populate('participants.userId', 'name avatar');

  if (!challenge) {
    const error = new Error('Challenge not found');
    error.statusCode = 404;
    throw error;
  }
  return challenge;
};

const joinChallenge = async (userId, challengeId) => {
  const challenge = await Challenge.findById(challengeId);
  if (!challenge) {
    const error = new Error('Challenge not found');
    error.statusCode = 404;
    throw error;
  }

  if (new Date() > challenge.endDate) {
    const error = new Error('Challenge has already ended');
    error.statusCode = 400;
    throw error;
  }

  const alreadyJoined = challenge.participants.some((p) => p.userId.toString() === userId.toString());
  if (alreadyJoined) {
    const error = new Error('You have already joined this challenge');
    error.statusCode = 400;
    throw error;
  }

  if (challenge.participants.length >= challenge.maxParticipants) {
    const error = new Error('Challenge is full');
    error.statusCode = 400;
    throw error;
  }

  challenge.participants.push({ userId });
  await challenge.save();

  logger.info('User joined challenge', { userId, challengeId });
  return challenge;
};

const getLeaderboard = async (challengeId) => {
  const challenge = await Challenge.findById(challengeId).populate('participants.userId', 'name avatar');
  if (!challenge) {
    const error = new Error('Challenge not found');
    error.statusCode = 404;
    throw error;
  }

  const leaderboard = challenge.participants
    .map((p) => ({
      user: p.userId,
      completionCount: p.completionCount,
      currentStreak: p.currentStreak,
      joinedAt: p.joinedAt,
    }))
    .sort((a, b) => b.completionCount - a.completionCount);

  return leaderboard;
};

module.exports = { createChallenge, getChallenges, getChallengeById, joinChallenge, getLeaderboard };
