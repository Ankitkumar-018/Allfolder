const app = require('./app');
const connectDB = require('./config/db');
const logger = require('./config/logger');
const config = require('./config/env');

const startServer = async () => {
  await connectDB();

  app.listen(config.port, () => {
    logger.info(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
    console.log(`Server running → http://localhost:${config.port}`);
  });
};

startServer();
