require('dotenv').config();
const express = require('express');
const cors = require('cors');
const store = require('./store');
const { get_catalog_info } = require('./catalog');
const { handleTurn } = require('./engine');
const { extract } = require('./nlu');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/catalog', (req, res) => res.json(get_catalog_info(req.query.query || '')));

// Body: { sessionId, messageId, message }. Same messageId => same reply, never a second action.
app.post('/api/chat', async (req, res) => {
  const { sessionId, messageId, message } = req.body || {};
  if (!sessionId || typeof message !== 'string' || !message.trim()) return res.status(400).json({ error: 'sessionId and message required' });
  try {
    const out = await handleTurn(sessionId, messageId, message.trim(), extract);
    res.json(out); // if the client aborted, the turn still completed and is persisted
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Something went wrong, your conversation is intact. Please retry.' });
  }
});

app.get('/api/session/:id', async (req, res) => {
  const s = await store.loadSession(req.params.id);
  res.json({ history: s.history, bookings: s.booked, awaiting: !!s.awaiting });
});

const port = process.env.PORT || 5000;
store.init(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/salesagent').then(() =>
  app.listen(port, () => console.log(`API on :${port} | Gemini ${process.env.GEMINI_API_KEY ? 'enabled' : 'KEY MISSING (heuristic fallback)'}`)));
