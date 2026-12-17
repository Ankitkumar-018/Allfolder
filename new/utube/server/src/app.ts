import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { healthRoutes } from "./routes/healthRoutes";
import { projectRoutes } from "./routes/projectRoutes";
import { slideRoutes } from "./routes/slideRoutes";
import { timelineRoutes } from "./routes/timelineRoutes";
import { voiceRoutes } from "./routes/voiceRoutes";

export function createApp() {
  const app = express();

  app.use(cors({ origin: env.clientOrigin }));
  app.use(express.json({ limit: "10mb" }));

  app.use("/audio", express.static(env.storage.audio));
  app.use("/renders", express.static(env.storage.renders));

  app.use("/api/health", healthRoutes);
  app.use("/api/projects", projectRoutes);
  app.use("/api/slides", slideRoutes);
  app.use("/api/timelines", timelineRoutes);
  app.use("/api/voices", voiceRoutes);

  app.use(errorHandler);

  return app;
}
