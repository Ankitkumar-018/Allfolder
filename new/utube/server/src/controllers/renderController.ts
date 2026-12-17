import type { Request, Response } from "express";
import { RenderJob } from "../models/RenderJob";
import { runRenderJob } from "../jobs/renderJob";
import { logger } from "../utils/logger";

export async function startRender(req: Request, res: Response) {
  const projectId = req.params.id as string;

  const job = await RenderJob.create({ projectId, status: "queued", progress: 0 });
  logger.info("Render job queued", { projectId, jobId: job.id });

  void runRenderJob(projectId, job.id).catch((err) => {
    logger.error("Unhandled render job error", { projectId, message: (err as Error).message });
  });

  res.status(202).json({ jobId: job.id, status: job.status });
}
