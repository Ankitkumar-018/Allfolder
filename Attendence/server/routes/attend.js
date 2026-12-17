const express = require('express');
const fs = require('fs');
const path = require('path');
const { findStudent, isAlreadyMarked, recordAttendance } = require('../services/sheets');

const router = express.Router();
const SESSIONS_FILE = path.join(__dirname, '..', 'sessions.json');

function loadSessions() {
  if (!fs.existsSync(SESSIONS_FILE)) return [];
  return JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf8'));
}

function isSessionActive(session) {
  const now = new Date();
  const start = new Date(`${session.date}T${session.startTime}:00`);
  const end = new Date(start.getTime() + session.durationMinutes * 60 * 1000);
  return now >= start && now <= end;
}

// POST /api/attend/:id — submit attendance
router.post('/:id', async (req, res) => {
  const { identifier } = req.body; // email or phone

  if (!identifier || identifier.trim() === '') {
    return res.status(400).json({ error: 'Email or phone is required' });
  }

  const sessions = loadSessions();
  const session = sessions.find((s) => s.id === req.params.id);

  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }

  if (!isSessionActive(session)) {
    return res.status(403).json({ error: 'Session is not currently active' });
  }

  const trimmedId = identifier.trim();

  let student;
  try {
    student = await findStudent(trimmedId);
  } catch (err) {
    console.error('Sheets lookup error:', err);
    return res.status(500).json({ error: 'Failed to look up student. Check Sheets configuration.' });
  }

  if (!student) {
    return res.status(404).json({ error: 'Student not found. Please contact admin.' });
  }

  let alreadyMarked;
  try {
    alreadyMarked = await isAlreadyMarked(session.lectureName, trimmedId);
  } catch (err) {
    console.error('Sheets check error:', err);
    return res.status(500).json({ error: 'Failed to check attendance record.' });
  }

  if (alreadyMarked) {
    return res.status(409).json({ error: 'Attendance already recorded for this session.' });
  }

  try {
    await recordAttendance(session.lectureName, student, trimmedId);
  } catch (err) {
    console.error('Sheets write error:', err);
    return res.status(500).json({ error: 'Failed to record attendance. Try again.' });
  }

  res.json({
    success: true,
    student: {
      name: student.name,
      course: student.course,
      roll_number: student.roll_number,
    },
  });
});

module.exports = router;
