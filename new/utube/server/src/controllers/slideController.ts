import type { Request, Response } from "express";
import { Project } from "../models/Project";
import { Slide } from "../models/Slide";
import { aiWorkerClient } from "../services/aiWorkerClient";
import { emitJobStatus } from "../sockets";
import { logger } from "../utils/logger";

export async function getSlide(req: Request, res: Response) {
  const slide = await Slide.findById(req.params.id).lean();
  if (!slide) {
    res.status(404).json({ error: "Slide not found" });
    return;
  }
  res.json(slide);
}

export async function updateSlide(req: Request, res: Response) {
  const { title, subtitle, bullets, narration } = req.body as {
    title?: string;
    subtitle?: string;
    bullets?: string[];
    narration?: string;
  };

  const update: Record<string, unknown> = {};
  if (title !== undefined) update.title = title;
  if (subtitle !== undefined) update.subtitle = subtitle;
  if (bullets !== undefined) update.bullets = bullets;
  if (narration !== undefined) {
    update.narration = narration;
    update.audioPath = null;
    update.audioDuration = null;
    update.status = "slide_ready";
  }
  update.$inc = { version: 1 };

  const slide = await Slide.findByIdAndUpdate(req.params.id, update, { returnDocument: "after" });
  if (!slide) {
    res.status(404).json({ error: "Slide not found" });
    return;
  }
  res.json(slide);
}

export async function regenerateSlide(req: Request, res: Response) {
  const slide = await Slide.findById(req.params.id);
  if (!slide) {
    res.status(404).json({ error: "Slide not found" });
    return;
  }

  const project = await Project.findById(slide.projectId);
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  try {
    const design = await aiWorkerClient.regenerateSlide({
      narration: slide.narration,
      language: project.language,
      style: project.style,
      title: slide.title,
    });

    slide.kicker = design.kicker ?? "";
    slide.title = design.title;
    slide.subtitle = design.subtitle ?? "";
    slide.bullets = design.bullets ?? [];
    slide.stats = (design.stats ?? []) as unknown as typeof slide.stats;
    slide.logoQuery = design.logoQuery ?? "";
    slide.visualType = (design.visualType as typeof slide.visualType) ?? slide.visualType;
    slide.layout = design.layout ?? slide.layout;
    slide.version = (slide.version ?? 1) + 1;
    slide.status = "slide_ready";
    await slide.save();

    logger.info("Slide regenerated", { slideId: slide.id, projectId: project.id });
    res.json(slide);
  } catch (err) {
    const message = (err as Error).message;
    logger.error("Slide regeneration failed", { slideId: req.params.id, message });
    res.status(500).json({ error: message });
  }
}

export async function regenerateVoice(req: Request, res: Response) {
  const slide = await Slide.findById(req.params.id);
  if (!slide) {
    res.status(404).json({ error: "Slide not found" });
    return;
  }

  const project = await Project.findById(slide.projectId);
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  try {
    emitJobStatus({
      projectId: project.id,
      stage: "generating_voice",
      progress: 0,
      message: `Regenerating voice for slide ${slide.slideNumber}`,
    });

    const result = await aiWorkerClient.generateAudio({
      text: slide.narration,
      voice: project.voice,
      projectId: project.id,
      slideNumber: slide.slideNumber,
    });

    slide.audioPath = result.path;
    slide.audioDuration = result.duration;
    slide.status = "voice_ready";
    await slide.save();

    emitJobStatus({
      projectId: project.id,
      stage: "generating_voice",
      progress: 100,
      message: `Slide ${slide.slideNumber} voice ready`,
    });

    logger.info("Slide voice regenerated", { slideId: slide.id, projectId: project.id });
    res.json(slide);
  } catch (err) {
    const message = (err as Error).message;
    logger.error("Slide voice regeneration failed", { slideId: req.params.id, message });
    res.status(500).json({ error: message });
  }
}
