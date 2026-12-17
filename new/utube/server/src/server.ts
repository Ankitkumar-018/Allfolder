import { createServer } from "http";
import { Server } from "socket.io";
import { createApp } from "./app";
import { connectDatabase } from "./config/database";
import { env } from "./config/env";
import { registerSocketHandlers } from "./sockets";
import { logger } from "./utils/logger";
import fs from "fs";

function ensureStorageDirs() {
  for (const dir of Object.values(env.storage)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function main() {
  ensureStorageDirs();
  await connectDatabase();

  const app = createApp();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: env.clientOrigin },
  });

  registerSocketHandlers(io);

  httpServer.listen(env.port, () => {
    logger.info(`Server listening on port ${env.port}`, { env: env.nodeEnv });
  });

  const shutdown = async () => {
    logger.info("Shutting down gracefully...");
    httpServer.close();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  logger.error("Failed to start server", { message: (err as Error).message });
  process.exit(1);
});
