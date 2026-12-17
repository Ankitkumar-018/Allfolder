const express = require('express');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');
const { COURSES } = require('../services/sheets');

const router = express.Router();
const SESSIONS_FILE = path.join(__dirname, '..', 'sessions.json');

function loadSessions() {
  if (!fs.existsSync(SESSIONS_FILE)) return [];
  return JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf8'));
}

function saveSessions(sessions) {
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2));
}

function getSessionStatus(session) {
  const now = new Date();
  const start = new Date(`${session.date}T${session.startTime}:00`);
  const end = new Date(start.getTime() + session.durationMinutes * 60 * 1000);

  if (now < start) return 'upcoming';
  if (now >= start && now <= end) return 'active';
  return 'expired';
}

function requireAdmin(req, res, next) {
  const password = req.headers['x-admin-password'];
  if (password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// GET /api/sessions — list all sessions
router.get('/', requireAdmin, (req, res) => {
  const sessions = loadSessions();
  const withStatus = sessions.map((s) => ({ ...s, status: getSessionStatus(s) }));
  res.json(withStatus);
});

// GET /api/sessions/:id — get single session with status
router.get('/:id', (req, res) => {
  const sessions = loadSessions();
  const session = sessions.find((s) => s.id === req.params.id);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  res.json({ ...session, status: getSessionStatus(session) });
});

// POST /api/sessions — create session
router.post('/', requireAdmin, async (req, res) => {
  const { lectureName, course, date, startTime, durationMinutes } = req.body;

  if (!lectureName || !course || !date || !startTime || !durationMinutes) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (!COURSES.includes(course)) {
    return res.status(400).json({ error: 'Invalid course' });
  }

  const id = uuidv4();
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const attendUrl = `${clientUrl}/attend?session=${id}`;

  let qrDataUrl;
  try {
    qrDataUrl = await QRCode.toDataURL(attendUrl, { width: 300, margin: 2 });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to generate QR code' });
  }

  const session = {
    id,
    lectureName,
    course,
    date,
    startTime,
    durationMinutes: Number(durationMinutes),
    createdAt: new Date().toISOString(),
    qrDataUrl,
    attendUrl,
  };

  const sessions = loadSessions();
  sessions.push(session);
  saveSessions(sessions);

  res.status(201).json({ ...session, status: getSessionStatus(session) });
});

// POST /api/sessions/forgot-password — reset password without old password
router.post('/forgot-password', (req, res) => {
  const { newPassword } = req.body;
  if (!newPassword) return res.status(400).json({ error: 'newPassword is required' });

  const envPath = path.join(__dirname, '..', '.env');
  let envContent = '';
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  }

  if (envContent.match(/^ADMIN_PASSWORD=.*/m)) {
    envContent = envContent.replace(/^ADMIN_PASSWORD=.*/m, `ADMIN_PASSWORD=${newPassword}`);
  } else {
    envContent += `\nADMIN_PASSWORD=${newPassword}`;
  }

  fs.writeFileSync(envPath, envContent);
  process.env.ADMIN_PASSWORD = newPassword;
  res.json({ success: true });
});

// POST /api/sessions/change-password — update admin password
router.post('/change-password', requireAdmin, (req, res) => {
  const { newPassword } = req.body;
  if (!newPassword) return res.status(400).json({ error: 'newPassword is required' });

  const envPath = path.join(__dirname, '..', '.env');
  let envContent = '';
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  }

  if (envContent.match(/^ADMIN_PASSWORD=.*/m)) {
    envContent = envContent.replace(/^ADMIN_PASSWORD=.*/m, `ADMIN_PASSWORD=${newPassword}`);
  } else {
    envContent += `\nADMIN_PASSWORD=${newPassword}`;
  }

  fs.writeFileSync(envPath, envContent);
  process.env.ADMIN_PASSWORD = newPassword;
  res.json({ success: true });
});

// DELETE /api/sessions/:id — delete session
router.delete('/:id', requireAdmin, (req, res) => {
  let sessions = loadSessions();
  const idx = sessions.findIndex((s) => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Session not found' });

  sessions.splice(idx, 1);
  saveSessions(sessions);
  res.json({ success: true });
});

module.exports = router;
