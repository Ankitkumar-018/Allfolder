require('dotenv').config();
const cluster = require('cluster');
const os      = require('os');

// Number of workers — default to CPU count, cap at 4 for free/small servers
const WORKERS = parseInt(process.env.WEB_CONCURRENCY || os.cpus().length, 10);

if (cluster.isPrimary) {
  console.log(`Primary ${process.pid} — spawning ${WORKERS} workers`);

  for (let i = 0; i < WORKERS; i++) cluster.fork();

  cluster.on('exit', (worker, code, signal) => {
    console.warn(`Worker ${worker.process.pid} exited (${signal || code}) — restarting`);
    cluster.fork();
  });
} else {
  // Each worker runs the full Express + Socket.io server
  require('./app');
}
