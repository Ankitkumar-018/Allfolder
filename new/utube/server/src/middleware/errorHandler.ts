import type { NextFunction, Request, Response } from "express";
import { logger } from "../utils/logger";

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  const message = err instanceof Error ? err.message : "Unexpected error";
  logger.error("Unhandled request error", { message });
  res.status(500).json({ error: message });
}
