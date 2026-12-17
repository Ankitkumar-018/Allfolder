const Response = require('../models/Response');

/**
 * Returns ranked leaderboard for a question.
 * Rank: correct answers first, then sorted by fastest time.
 * Incorrect answers are ranked below, also sorted by time.
 */
const getLeaderboard = async (questionId, limit = 20) => {
  const responses = await Response.find({ question: questionId })
    .select('studentName isCorrect timeTakenMs submittedAt')
    .lean();

  const ranked = responses
    .sort((a, b) => {
      if (a.isCorrect !== b.isCorrect) return b.isCorrect - a.isCorrect;
      return a.timeTakenMs - b.timeTakenMs;
    })
    .slice(0, limit)
    .map((r, index) => ({
      rank: index + 1,
      studentName: r.studentName,
      isCorrect: r.isCorrect,
      timeTakenMs: r.timeTakenMs,
      timeDisplay: formatTime(r.timeTakenMs),
    }));

  return ranked;
};

const formatTime = (ms) => {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

module.exports = { getLeaderboard };
