const express = require('express');
const config = require('./config');
const logger = require('./logger/logger');
const { connectMongo } = require('./db/mongo');
const gradingRoutes = require('./routes/gradingRoutes');

const app = express();

app.use(express.json({ limit: '5mb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'local-ai-grading-system' });
});

app.use('/api/grading', gradingRoutes);

app.use((error, req, res, next) => {
  logger.error(`Unhandled error: ${error.message}`);
  res.status(500).json({ error: 'Internal server error' });
});

async function startServer() {
  try {
    await connectMongo();
    app.listen(config.port, () => {
      logger.info(`Server started on http://localhost:${config.port}`);
    });
  } catch (error) {
    logger.error(`Server startup failed: ${error.message}`);
    process.exit(1);
  }
}

startServer();
