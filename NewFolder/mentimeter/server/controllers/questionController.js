const QRCode = require('qrcode');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const Response = require('../models/Response');

const generateQR = async (url) => {
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: 'H',
    margin: 2,
    color: { dark: '#1e1b4b', light: '#ffffff' },
    width: 300,
  });
};

const createQuestion = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.quizId, createdBy: req.admin._id });
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });

    const order = quiz.questions.length;
    const question = await Question.create({ ...req.body, quiz: quiz._id, order });

    const accessUrl = `${process.env.CLIENT_URL}/q/${question._id}`;
    const qrCode = await generateQR(accessUrl);

    question.accessUrl = accessUrl;
    question.qrCode = qrCode;
    await question.save();

    quiz.questions.push(question._id);
    await quiz.save();

    res.status(201).json({ success: true, question });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id).populate('quiz', 'title showCorrectAnswer timerEnabled');
    if (!question) return res.status(404).json({ success: false, message: 'Question not found' });

    // Strip correct answer info for public access
    const safeQuestion = question.toObject();
    if (safeQuestion.options) {
      safeQuestion.options = safeQuestion.options.map(({ text, color, _id }) => ({ text, color, _id }));
    }
    delete safeQuestion.correctOptionIndex;

    res.json({ success: true, question: safeQuestion });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getQuestionAdmin = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: 'Question not found' });

    const quiz = await Quiz.findOne({ _id: question.quiz, createdBy: req.admin._id });
    if (!quiz) return res.status(403).json({ success: false, message: 'Not authorized' });

    res.json({ success: true, question });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: 'Question not found' });

    const quiz = await Quiz.findOne({ _id: question.quiz, createdBy: req.admin._id });
    if (!quiz) return res.status(403).json({ success: false, message: 'Not authorized' });

    Object.assign(question, req.body);
    await question.save();

    res.json({ success: true, question });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: 'Question not found' });

    const quiz = await Quiz.findOne({ _id: question.quiz, createdBy: req.admin._id });
    if (!quiz) return res.status(403).json({ success: false, message: 'Not authorized' });

    await Quiz.findByIdAndUpdate(quiz._id, { $pull: { questions: question._id } });
    await Response.deleteMany({ question: question._id });
    await question.deleteOne();

    res.json({ success: true, message: 'Question deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const toggleQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: 'Question not found' });

    const quiz = await Quiz.findOne({ _id: question.quiz, createdBy: req.admin._id });
    if (!quiz) return res.status(403).json({ success: false, message: 'Not authorized' });

    question.isOpen = !question.isOpen;
    await question.save();

    const { getIO } = require('../config/socket');
    try {
      getIO().to(`question:${question._id}`).emit('question:status', { isOpen: question.isOpen });
    } catch {}

    res.json({ success: true, isOpen: question.isOpen });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const regenerateQR = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: 'Question not found' });

    const quiz = await Quiz.findOne({ _id: question.quiz, createdBy: req.admin._id });
    if (!quiz) return res.status(403).json({ success: false, message: 'Not authorized' });

    const accessUrl = `${process.env.CLIENT_URL}/q/${question._id}`;
    question.accessUrl = accessUrl;
    question.qrCode = await generateQR(accessUrl);
    await question.save();

    res.json({ success: true, qrCode: question.qrCode, accessUrl });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const bulkCreateQuestions = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.quizId, createdBy: req.admin._id });
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });

    const rows = req.body.questions;
    if (!Array.isArray(rows) || rows.length === 0)
      return res.status(400).json({ success: false, message: 'No questions provided' });

    const created = [];
    for (const row of rows) {
      const order = quiz.questions.length + created.length;
      const question = await Question.create({ ...row, quiz: quiz._id, order });
      const accessUrl = `${process.env.CLIENT_URL}/q/${question._id}`;
      question.accessUrl = accessUrl;
      question.qrCode = await generateQR(accessUrl);
      await question.save();
      quiz.questions.push(question._id);
      created.push(question);
    }
    await quiz.save();

    res.status(201).json({ success: true, questions: created, count: created.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createQuestion, getQuestion, getQuestionAdmin, updateQuestion, deleteQuestion, toggleQuestion, regenerateQR, bulkCreateQuestions };
