const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const rootDir = path.resolve(__dirname, '..', '..');

module.exports = {
  rootDir,
  port: Number(process.env.PORT || 4000),
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/local_ai_grader',
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434',
  ollamaModel: process.env.OLLAMA_MODEL || 'llama3.1',
  codeExecTimeoutMs: Number(process.env.CODE_EXEC_TIMEOUT_MS || 3000),
  maxCodeSizeChars: Number(process.env.MAX_CODE_SIZE_CHARS || 20000),
  logLevel: process.env.LOG_LEVEL || 'info',
  tempDir: path.join(rootDir, 'temp'),
  logDir: path.join(rootDir, 'logs')
};
