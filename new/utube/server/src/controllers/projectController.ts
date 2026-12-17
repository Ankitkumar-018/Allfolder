import type { Request, Response } from "express";
import { Project, type Language } from "../models/Project";
import { Slide } from "../models/Slide";
import { emitJobStatus } from "../sockets";
import { logger } from "../utils/logger";

export async function listProjects(_req: Request, res: Response) {
  const projects = await Project.find().sort({ updatedAt: -1 }).lean();
  res.json(projects);
}

export async function getProject(req: Request, res: Response) {
  const id = req.params.id as string;
  const project = await Project.findById(id).lean();
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json(project);
}

export async function createProject(req: Request, res: Response) {
  const { name, language, style, voice, script } = req.body as {
    name?: string;
    language?: Language;
    style?: string;
    voice?: string;
    script?: string;
  };

  if (!name) {
    res.status(400).json({ error: "name is required" });
    return;
  }

  const project = await Project.create({
    name,
    language,
    style,
    voice,
    originalScript: script ?? "",
  });
  logger.info("Project created", { projectId: project.id, name });
  res.status(201).json(project);
}

export async function updateProject(req: Request, res: Response) {
  const id = req.params.id as string;
  const { name, language, style, voice } = req.body as {
    name?: string;
    language?: Language;
    style?: string;
    voice?: string;
  };

  const update: Record<string, unknown> = {};
  if (name !== undefined) update.name = name;
  if (language !== undefined) update.language = language;
  if (style !== undefined) update.style = style;
  if (voice !== undefined) update.voice = voice;

  const project = await Project.findByIdAndUpdate(id, update, { returnDocument: "after" });
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json(project);
}

export async function listProjectSlides(req: Request, res: Response) {
  const id = req.params.id as string;
  const slides = await Slide.find({ projectId: id }).sort({ slideNumber: 1 }).lean();
  res.json(slides);
}

export async function saveScript(req: Request, res: Response) {
  const id = req.params.id as string;
  const { script, language, style } = req.body as {
    script?: string;
    language?: Language;
    style?: string;
  };

  if (!script || !script.trim()) {
    res.status(400).json({ error: "script is required" });
    return;
  }

  const update: Record<string, unknown> = { originalScript: script };
  if (language) update.language = language;
  if (style) update.style = style;

  const project = await Project.findByIdAndUpdate(id, update, {
    returnDocument: "after",
  });

  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  logger.info("Script saved", { projectId: project.id, length: script.length });
  emitJobStatus({ projectId: project.id, stage: "uploading", progress: 100 });
  res.json(project);
}
