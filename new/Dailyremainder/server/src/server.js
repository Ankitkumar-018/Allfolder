import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { startScheduler } from './jobs/scheduler.js';

async function start() {
  await connectDB();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[server] Listening on port ${env.port} (${env.nodeEnv})`);
  });

  startScheduler();
}

start().catch((err) => {
  console.error('[server] Failed to start:', err);
  process.exit(1);
});
