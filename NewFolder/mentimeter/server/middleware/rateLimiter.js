const rateLimit = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const { getRedis } = require('../config/redis');

const makeStore = () => {
  const redis = getRedis();
  if (!redis) return undefined; // falls back to in-memory
  return new RedisStore({ sendCommand: (...args) => redis.call(...args) });
};

const submissionLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many submissions. Try again in a minute.' },
  standardHeaders: true,
  legacyHeaders: false,
  store: makeStore(),
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many login attempts. Try again later.' },
  store: makeStore(),
});

module.exports = { submissionLimiter, authLimiter };
