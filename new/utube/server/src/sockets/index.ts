import type { Server } from "socket.io";
import { logger } from "../utils/logger";

export type JobStage =
  | "uploading"
  | "analyzing_script"
  | "creating_slide_plan"
  | "generating_slides"
  | "generating_voice"
  | "building_timeline"
  | "rendering"
  | "completed"
  | "failed";

export interface JobStatusEvent {
  projectId: string;
  stage: JobStage;
  progress: number;
  message?: string;
}

let ioInstance: Server | null = null;

export function registerSocketHandlers(io: Server): void {
  ioInstance = io;

  io.on("connection", (socket) => {
    logger.info("Socket connected", { socketId: socket.id });

    socket.on("project:subscribe", (projectId: string) => {
      socket.join(`project:${projectId}`);
    });

    socket.on("disconnect", () => {
      logger.info("Socket disconnected", { socketId: socket.id });
    });
  });
}

export function emitJobStatus(event: JobStatusEvent): void {
  if (!ioInstance) return;
  ioInstance.to(`project:${event.projectId}`).emit("job:status", event);
}
