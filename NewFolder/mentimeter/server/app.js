require('dotenv').config();
const http    = require('http');
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');

const connectDB       = require('./config/db');
const { initSocket }  = require('./config/socket');

const app    = express();
const server = http.createServer(app);

// Boot
connectDB();
initSocket(server);

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// Routes
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/quizzes',   require('./routes/quiz'));
app.use('/api/questions', require('./routes/question'));
app.use('/api/responses', require('./routes/response'));
app.use('/api/super',     require('./routes/super'));
app.get('/api/health', (_, res) =>
  res.json({ status: 'ok', pid: process.pid, timestamp: new Date().toISOString() })
);

// 404
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () =>
  console.log(`Worker ${process.pid} listening on port ${PORT} [${process.env.NODE_ENV}]`)
);
