import dotenv from "dotenv";
import path from "path";

dotenv.config();

function resolveStoragePath(relative: string): string {
  return path.resolve(process.env.STORAGE_ROOT ?? path.join(__dirname, "../../../storage"), relative);
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  mongoUri: process.env.MONGO_URI ?? "mongodb://127.0.0.1:27017/ai-presentation-generator",
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",

  storage: {
    root: process.env.STORAGE_ROOT ?? path.join(__dirname, "../../../storage"),
    projects: resolveStoragePath("projects"),
    slides: resolveStoragePath("slides"),
    audio: resolveStoragePath("audio"),
    renders: resolveStoragePath("renders"),
  },

  aiWorker: {
    baseUrl: process.env.AI_WORKER_BASE_URL ?? "http://localhost:8000",
  },

  ollama: {
    baseUrl: process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
    model: process.env.OLLAMA_MODEL ?? "qwen3:8b",
  },
};
