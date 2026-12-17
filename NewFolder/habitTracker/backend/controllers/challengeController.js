const challengeService = require('../services/challengeService');
const { sendSuccess, sendError } = require('../utils/responseFormatter');

const createChallenge = async (req, res) => {
  try {
    const challenge = await challengeService.createChallenge(req.user._id, req.body);
    sendSuccess(res, { challenge }, 'Challenge created', 201);
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const getChallenges = async (req, res) => {
  try {
    const { filter } = req.query;
    const challenges = await challengeService.getChallenges(filter || 'active');
    sendSuccess(res, { challenges, count: challenges.length }, 'Challenges fetched');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const getChallengeById = async (req, res) => {
  try {
    const challenge = await challengeService.getChallengeById(req.params.id);
    sendSuccess(res, { challenge }, 'Challenge fetched');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const joinChallenge = async (req, res) => {
  try {
    const challenge = await challengeService.joinChallenge(req.user._id, req.params.id);
    sendSuccess(res, { challenge }, 'Joined challenge successfully');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await challengeService.getLeaderboard(req.params.id);
    sendSuccess(res, { leaderboard }, 'Leaderboard fetched');
  } catch (error) {
    sendError(res, error.message, error.statusCode || 500);
  }
};

module.exports = { createChallenge, getChallenges, getChallengeById, joinChallenge, getLeaderboard };
