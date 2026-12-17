const Redis = require('ioredis');

let client = null;

const getRedis = () => {
  if (client) return client;

  if (!process.env.REDIS_URL) {
    // No Redis configured — app still works, just without caching/clustering
    return null;
  }

  client = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    lazyConnect: false,
  });

  client.on('connect', () => console.log(`[Redis] worker ${process.pid} connected`));
  client.on('error',   (err) => console.error(`[Redis] error: ${err.message}`));

  return client;
};

module.exports = { getRedis };
