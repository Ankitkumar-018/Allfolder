import type { Request, Response } from "express";
import { Project } from "../models/Project";
import { RenderJob } from "../models/RenderJob";
import * as pipeline from "../services/pipelineService";
import { emitJobStatus } from "../sockets";
import { logger } from "../utils/logger";
import { Slide } from "../models/Slide";

async function withFailureHandling(
  projectId: string,
  stage: string,
  work: () => Promise<unknown>,
  res: Response,
) {
  try {
    const result = await work();
    res.json(result);
  } catch (err) {
    const message = (err as Error).message;
    logger.error(`Pipeline stage failed: ${stage}`, { projectId, message });
    await Project.findByIdAndUpdate(projectId, { status: "failed" });
    emitJobStatus({ projectId, stage: "failed", progress: 0, message });
    res.status(500).json({ error: message });
  }
}

export async function enhanceScript(req: Request, res: Response) {
  const id = req.params.id as string;
  await withFailureHandling(id, "analyzing_script", () => pipeline.enhanceScript(id), res);
}

export async function translateToEnglish(req: Request, res: Response) {
  const id = req.params.id as string;
  await withFailureHandling(id, "analyzing_script", () => pipeline.translateToEnglish(id), res);
}

export async function revertToOriginalScript(req: Request, res: Response) {
  const id = req.params.id as string;
  const project = await pipeline.revertToOriginalScript(id);
  res.json(project);
}

export async function analyzeScript(req: Request, res: Response) {
  const id = req.params.id as string;
  await withFailureHandling(id, "analyzing_script", () => pipeline.analyzeScript(id), res);
}

export async function generateSlides(req: Request, res: Response) {
  const id = req.params.id as string;
  await withFailureHandling(id, "generating_slides", () => pipeline.generateSlides(id), res);
}

export async function generateVoice(req: Request, res: Response) {
  const id = req.params.id as string;
  await withFailureHandling(id, "generating_voice", () => pipeline.generateVoice(id), res);
}

export async function generateTimeline(req: Request, res: Response) {
  const id = req.params.id as string;
  await withFailureHandling(id, "building_timeline", () => pipeline.generateTimeline(id), res);
}

export async function getStatus(req: Request, res: Response) {
  const id = req.params.id as string;
  const project = await Project.findById(id).lean();
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  const latestRenderJob = await RenderJob.findOne({ projectId: project._id })
    .sort({ createdAt: -1 })
    .lean();

  const slides = await Slide.find({ projectId: project._id })
    .select("slideNumber status audioDuration")
    .sort({ slideNumber: 1 })
    .lean();

  res.json({
    status: project.status,
    slides,
    render: latestRenderJob
      ? {
          id: latestRenderJob._id,
          status: latestRenderJob.status,
          progress: latestRenderJob.progress,
          stage: latestRenderJob.stage,
          outputPath: latestRenderJob.outputPath,
          error: latestRenderJob.error,
        }
      : null,
  });
}
