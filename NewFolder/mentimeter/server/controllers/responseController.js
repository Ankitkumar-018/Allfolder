const { format } = require('fast-csv');
const Response = require('../models/Response');
const Question = require('../models/Question');
const Quiz = require('../models/Quiz');
const { getLeaderboard } = require('../utils/leaderboard');
const { getIO } = require('../config/socket');
const { getRedis } = require('../config/redis');

const LB_TTL = 3; // seconds — short TTL keeps data fresh while reducing DB hits

/* ─── Redis cache helpers ─────────────────────────────────────── */
const cacheGet = async (key) => {
  try {
    const redis = getRedis();
    if (!redis) return null;
    const raw = await redis.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
};

const cacheSet = async (key, value, ttl = LB_TTL) => {
  try {
    const redis = getRedis();
    if (!redis) return;
    await redis.setex(key, ttl, JSON.stringify(value));
  } catch {}
};

const cacheDel = async (key) => {
  try {
    const redis = getRedis();
    if (!redis) return;
    await redis.del(key);
  } catch {}
};

/* ─── option distribution ─────────────────────────────────────── */
const getOptionDistribution = async (questionId) => {
  const responses = await Response.find({ question: questionId }).select('selectedOptionIndex').lean();
  const dist = {};
  responses.forEach((r) => {
    if (r.selectedOptionIndex != null)
      dist[r.selectedOptionIndex] = (dist[r.selectedOptionIndex] || 0) + 1;
  });
  return dist;
};

/* ─── text answer frequency (for word cloud) ──────────────────── */
const getTextAnswerFrequency = async (questionId) => {
  const responses = await Response.find({ question: questionId, textAnswer: { $exists: true, $ne: null } })
    .select('textAnswer')
    .lean();
  const freq = {};
  responses.forEach((r) => {
    if (r.textAnswer) {
      const key = r.textAnswer.trim().toLowerCase();
      freq[key] = (freq[key] || 0) + 1;
    }
  });
  return Object.entries(freq)
    .map(([text, count]) => ({ text, count }))
    .sort((a, b) => b.count - a.count);
};

/* ─── build full leaderboard payload (cached) ─────────────────── */
const buildPayload = async (questionId) => {
  const cacheKey = `lb:${questionId}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return cached;

  const [leaderboard, totalResponses, optionDistribution, textAnswers, question] = await Promise.all([
    getLeaderboard(questionId),
    Response.countDocuments({ question: questionId }),
    getOptionDistribution(questionId),
    getTextAnswerFrequency(questionId),
    Question.findById(questionId).select('type').lean(),
  ]);

  const payload = { leaderboard, totalResponses, optionDistribution, textAnswers, questionType: question?.type };
  await cacheSet(cacheKey, payload, LB_TTL);
  return payload;
};

/* ═══════════════════════════════════════════════════════════════ */
const submitResponse = async (req, res) => {
  try {
    const { questionId } = req.params;
    const { studentName, sessionId, selectedOptionIndex, textAnswer, timeTakenMs } = req.body;

    const question = await Question.findById(questionId).populate('quiz', 'showCorrectAnswer').lean();
    if (!question) return res.status(404).json({ success: false, message: 'Question not found' });
    if (!question.isOpen) return res.status(403).json({ success: false, message: 'This question is closed' });

    const existing = await Response.findOne({ question: questionId, sessionId }).lean();
    if (existing) return res.status(409).json({ success: false, message: 'Already submitted' });

    const isCorrect =
      question.type === 'mcq' ? selectedOptionIndex === question.correctOptionIndex : false;

    await Response.create({
      question: questionId,
      quiz: question.quiz._id,
      studentName: studentName.trim(),
      sessionId,
      selectedOptionIndex,
      textAnswer,
      isCorrect,
      timeTakenMs,
      ipAddress: req.ip,
    });

    // Invalidate stale cache then rebuild fresh payload
    await cacheDel(`lb:${questionId}`);
    const payload = await buildPayload(questionId);

    try {
      const io = getIO();
      io.to(`question:${questionId}`).emit('leaderboard:update', payload);
      io.to(`admin:${questionId}`).emit('response:new', {
        response: { studentName, isCorrect, timeTakenMs },
        ...payload,
      });
    } catch {}

    const result = { success: true, isCorrect, message: isCorrect ? 'Correct answer!' : 'Wrong answer' };
    if (question.quiz.showCorrectAnswer) {
      result.correctOptionIndex = question.correctOptionIndex;
      result.correctOptionText  = question.options[question.correctOptionIndex]?.text;
    }

    res.status(201).json(result);
  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ success: false, message: 'Already submitted' });
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─── leaderboard endpoint (cached) ──────────────────────────── */
const getLeaderboardHandler = async (req, res) => {
  try {
    const payload = await buildPayload(req.params.questionId);
    res.json({ success: true, ...payload });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─── CSV export ──────────────────────────────────────────────── */
const exportCSV = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.quizId, createdBy: req.admin._id });
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });

    const responses = await Response.find({ quiz: quiz._id })
      .populate('question', 'text order')
      .sort('question submittedAt')
      .lean();

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${quiz.title.replace(/\s+/g, '_')}_results.csv"`);

    const csvStream = format({ headers: true });
    csvStream.pipe(res);
    responses.forEach((r) => {
      csvStream.write({
        Question:         r.question?.text || '',
        'Student Name':   r.studentName,
        'Session ID':     r.sessionId,
        'Selected Option': r.selectedOptionIndex ?? r.textAnswer ?? '',
        'Is Correct':     r.isCorrect ? 'Yes' : 'No',
        'Time Taken (ms)': r.timeTakenMs,
        'Submitted At':   r.submittedAt,
      });
    });
    csvStream.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { submitResponse, getLeaderboardHandler, exportCSV };
