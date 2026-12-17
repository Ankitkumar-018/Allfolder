require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const sessionsRouter = require('./routes/sessions');
const attendRouter = require('./routes/attend');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

app.use('/api/sessions', sessionsRouter);
app.use('/api/attend', attendRouter);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
