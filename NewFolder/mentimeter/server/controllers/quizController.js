const QRCode = require('qrcode');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const Response = require('../models/Response');

const generateQR = (url) => QRCode.toDataURL(url, {
  errorCorrectionLevel: 'H', margin: 2,
  color: { dark: '#1e1b4b', light: '#ffffff' }, width: 300,
});

const createQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.create({ ...req.body, createdBy: req.admin._id });
    res.status(201).json({ success: true, quiz });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ createdBy: req.admin._id })
      .populate('questions', 'text type isOpen order')
      .sort('-createdAt');
    res.json({ success: true, quizzes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, createdBy: req.admin._id }).populate({
      path: 'questions',
      options: { sort: { order: 1 } },
    });
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });
    res.json({ success: true, quiz });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.admin._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });
    res.json({ success: true, quiz });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findOneAndDelete({ _id: req.params.id, createdBy: req.admin._id });
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });

    const questionIds = quiz.questions;
    await Question.deleteMany({ _id: { $in: questionIds } });
    await Response.deleteMany({ quiz: quiz._id });

    res.json({ success: true, message: 'Quiz deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getQuizAnalytics = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, createdBy: req.admin._id }).populate('questions');
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });

    const analytics = await Promise.all(
      quiz.questions.map(async (q) => {
        const responses = await Response.find({ question: q._id });
        const total = responses.length;
        const correct = responses.filter((r) => r.isCorrect).length;
        const avgTime = total ? responses.reduce((s, r) => s + r.timeTakenMs, 0) / total : 0;

        const optionCounts = {};
        responses.forEach((r) => {
          const key = r.selectedOptionIndex ?? 'text';
          optionCounts[key] = (optionCounts[key] || 0) + 1;
        });

        return {
          questionId: q._id,
          questionText: q.text,
          totalResponses: total,
          correctResponses: correct,
          accuracyRate: total ? Math.round((correct / total) * 100) : 0,
          avgTimeTakenMs: Math.round(avgTime),
          optionDistribution: optionCounts,
        };
      })
    );

    res.json({ success: true, quiz: { title: quiz.title }, analytics });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const bulkCreateLecture = async (req, res) => {
  try {
    const { title, description, questions } = req.body;
    if (!title?.trim()) return res.status(400).json({ success: false, message: 'Lecture title is required' });
    if (!Array.isArray(questions) || questions.length === 0)
      return res.status(400).json({ success: false, message: 'No questions provided' });

    // Duplicate title check (case-insensitive, same admin)
    const existing = await Quiz.findOne({
      title: { $regex: new RegExp(`^${title.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
      createdBy: req.admin._id,
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `A lecture quiz named "${existing.title}" already exists.`,
        existingId: existing._id,
      });
    }

    const quiz = await Quiz.create({ title: title.trim(), description: description?.trim(), createdBy: req.admin._id });

    const created = [];
    for (const row of questions) {
      const question = await Question.create({ ...row, quiz: quiz._id, order: created.length });
      const accessUrl = `${process.env.CLIENT_URL}/q/${question._id}`;
      question.accessUrl = accessUrl;
      question.qrCode = await generateQR(accessUrl);
      await question.save();
      quiz.questions.push(question._id);
      created.push(question);
    }
    await quiz.save();

    res.status(201).json({ success: true, quiz: { ...quiz.toObject(), questions: created }, count: created.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const searchQuizzes = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || !q.trim()) return res.json({ success: true, quizzes: [] });

    const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const quizzes = await Quiz.find({
      createdBy: req.admin._id,
      $or: [{ title: regex }, { description: regex }],
    })
      .populate('questions', '_id')
      .sort('-createdAt')
      .limit(10);

    const results = quizzes.map((quiz) => ({
      _id: quiz._id,
      title: quiz.title,
      description: quiz.description,
      isActive: quiz.isActive,
      questionCount: quiz.questions.length,
      createdAt: quiz.createdAt,
    }));

    res.json({ success: true, quizzes: results });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createQuiz, getQuizzes, getQuiz, updateQuiz, deleteQuiz, getQuizAnalytics, bulkCreateLecture, searchQuizzes };
