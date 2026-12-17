import mongoose from "mongoose";
import { env } from "./env";
import { logger } from "../utils/logger";

export async function connectDatabase(): Promise<void> {
  mongoose.set("strictQuery", true);

  mongoose.connection.on("disconnected", () => {
    logger.warn("MongoDB disconnected");
  });

  mongoose.connection.on("reconnected", () => {
    logger.info("MongoDB reconnected");
  });

  await mongoose.connect(env.mongoUri);
  logger.info("MongoDB connected", { uri: env.mongoUri });
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
