const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const { getRedis } = require('./redis');

let io;

const initSocket = async (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
    },
    // Tune for high concurrency
    pingTimeout: 20000,
    pingInterval: 25000,
    upgradeTimeout: 10000,
    maxHttpBufferSize: 1e6,
  });

  // Redis adapter — enables Socket.io across all cluster workers
  const redis = getRedis();
  if (redis) {
    try {
      const pub = redis.duplicate();
      const sub = redis.duplicate();
      io.adapter(createAdapter(pub, sub));
      console.log(`[Socket.io] worker ${process.pid} — Redis adapter active`);
    } catch (err) {
      console.error('[Socket.io] Redis adapter failed, falling back to in-memory:', err.message);
    }
  } else {
    console.log(`[Socket.io] worker ${process.pid} — in-memory adapter (single process)`);
  }

  io.on('connection', (socket) => {
    socket.on('join:question', (questionId) => socket.join(`question:${questionId}`));
    socket.on('join:admin',    (questionId) => socket.join(`admin:${questionId}`));
    socket.on('disconnect',    () => {});
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

module.exports = { initSocket, getIO };
