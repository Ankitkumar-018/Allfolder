const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const Response = require('../models/Response');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const superLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password required' });

    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (admin.role !== 'superadmin') {
      return res.status(403).json({ success: false, message: 'Super admin access required' });
    }

    const token = signToken(admin._id);
    res.json({ success: true, token, admin: admin.toJSON() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const superSetup = async (req, res) => {
  try {
    const secret = req.headers['x-super-secret'];
    if (!secret || secret !== process.env.SUPER_ADMIN_SECRET) {
      return res.status(403).json({ success: false, message: 'Invalid super secret' });
    }

    const existing = await Admin.findOne({ role: 'superadmin' });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Super admin already exists' });
    }

    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password required' });
    }

    const superAdmin = await Admin.create({ name, email, password, role: 'superadmin' });
    const token = signToken(superAdmin._id);
    res.status(201).json({ success: true, token, admin: superAdmin.toJSON() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getDashboard = async (req, res) => {
  try {
    const [totalAdmins, totalQuizzes, totalQuestions, totalResponses] = await Promise.all([
      Admin.countDocuments({ role: { $ne: 'superadmin' } }),
      Quiz.countDocuments(),
      Question.countDocuments(),
      Response.countDocuments(),
    ]);

    res.json({ success: true, totalAdmins, totalQuizzes, totalQuestions, totalResponses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.find({ role: { $ne: 'superadmin' } }).sort('-createdAt');

    const adminsWithStats = await Promise.all(
      admins.map(async (admin) => {
        const quizIds = await Quiz.find({ createdBy: admin._id }).distinct('_id');
        const [quizCount, questionCount, responseCount] = await Promise.all([
          Quiz.countDocuments({ createdBy: admin._id }),
          Question.countDocuments({ quiz: { $in: quizIds } }),
          Response.countDocuments({ quiz: { $in: quizIds } }),
        ]);
        return { ...admin.toJSON(), quizCount, questionCount, responseCount };
      })
    );

    res.json({ success: true, admins: adminsWithStats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAdminDetail = async (req, res) => {
  try {
    const { adminId } = req.params;
    const admin = await Admin.findOne({ _id: adminId, role: { $ne: 'superadmin' } });
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found' });

    const quizzes = await Quiz.find({ createdBy: adminId }).sort('-createdAt');

    const quizzesWithStats = await Promise.all(
      quizzes.map(async (quiz) => {
        const [questionCount, responseCount] = await Promise.all([
          Question.countDocuments({ quiz: quiz._id }),
          Response.countDocuments({ quiz: quiz._id }),
        ]);
        return { ...quiz.toObject(), questionCount, responseCount };
      })
    );

    res.json({ success: true, admin: admin.toJSON(), quizzes: quizzesWithStats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { superLogin, superSetup, getDashboard, getAllAdmins, getAdminDetail };
