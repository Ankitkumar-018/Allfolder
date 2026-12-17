import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import goalRoutes from './routes/goalRoutes.js';
import officeTaskRoutes from './routes/officeTaskRoutes.js';
import habitRoutes from './routes/habitRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import investmentRoutes from './routes/investmentRoutes.js';
import learningRoutes from './routes/learningRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import quickUpdateRoutes from './routes/quickUpdateRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: env.clientUrl, credentials: true }));
  app.use(express.json());
  if (env.nodeEnv !== 'test') {
    app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
  }

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many attempts. Please try again later.' },
  });

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', time: new Date().toISOString() });
  });

  app.use('/api/auth', authLimiter, authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/goals', goalRoutes);
  app.use('/api/office/tasks', officeTaskRoutes);
  app.use('/api/habits', habitRoutes);
  app.use('/api/expenses', expenseRoutes);
  app.use('/api/investments', investmentRoutes);
  app.use('/api/learning', learningRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/quick-update', quickUpdateRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
