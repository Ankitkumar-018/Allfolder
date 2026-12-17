const morgan = require('morgan');
const logger = require('../config/logger');

// Custom Morgan stream → Winston
const morganStream = {
  write: (message) => {
    logger.info(message.trim(), { type: 'request' });
  },
};

const requestLogger = morgan(
  ':method :url :status :res[content-length] - :response-time ms - :remote-addr',
  { stream: morganStream }
);

module.exports = requestLogger;
