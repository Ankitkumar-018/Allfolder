import { aiWorkerClient } from "./aiWorkerClient";
import { Project } from "../models/Project";
import { Slide } from "../models/Slide";
import { Timeline } from "../models/Timeline";
import { emitJobStatus } from "../sockets";
import { logger } from "../utils/logger";

function workingScript(project: { originalScript: string; enhancedScript?: string | null }): string {
  return project.enhancedScript?.trim() || project.originalScript;
}

export async function enhanceScript(projectId: string) {
  const project = await Project.findById(projectId);
  if (!project) throw new Error("Project not found");
  if (!project.originalScript?.trim()) throw new Error("Project has no script to enhance");

  emitJobStatus({ projectId, stage: "analyzing_script", progress: 0, message: "Enhancing script" });

  const { enhancedScript } = await aiWorkerClient.enhanceScript(
    workingScript(project),
    project.language,
    project.style,
  );

  project.enhancedScript = enhancedScript;
  await project.save();
  emitJobStatus({ projectId, stage: "analyzing_script", progress: 100, message: "Script enhanced" });

  logger.info("Script enhanced", { projectId, length: enhancedScript.length });
  return { enhancedScript };
}

export async function translateToEnglish(projectId: string) {
  const project = await Project.findById(projectId);
  if (!project) throw new Error("Project not found");
  if (!project.originalScript?.trim()) throw new Error("Project has no script to translate");

  emitJobStatus({ projectId, stage: "analyzing_script", progress: 0, message: "Translating to English" });

  const { translatedScript } = await aiWorkerClient.translateScript(
    project.originalScript,
    project.language,
    "english",
  );

  project.enhancedScript = translatedScript;
  project.language = "english";
  if (project.voice?.startsWith("hi-")) {
    project.voice = "default";
  }
  await project.save();
  emitJobStatus({ projectId, stage: "analyzing_script", progress: 100, message: "Translated to English" });

  logger.info("Script translated to English", { projectId, length: translatedScript.length });
  return project;
}

export async function revertToOriginalScript(projectId: string) {
  const project = await Project.findByIdAndUpdate(
    projectId,
    { enhancedScript: null },
    { returnDocument: "after" },
  );
  if (!project) throw new Error("Project not found");
  return project;
}

export async function analyzeScript(projectId: string) {
  const project = await Project.findById(projectId);
  if (!project) throw new Error("Project not found");
  if (!project.originalScript?.trim()) throw new Error("Project has no script to analyze");

  project.status = "analyzing_script";
  await project.save();
  emitJobStatus({ projectId, stage: "analyzing_script", progress: 0 });

  const analysis = await aiWorkerClient.analyzeScript(
    workingScript(project),
    project.language,
    project.style,
  );

  project.scriptAnalysis = analysis;
  project.status = "draft";
  await project.save();
  emitJobStatus({ projectId, stage: "analyzing_script", progress: 100 });

  logger.info("Script analyzed", { projectId, slideCount: analysis.slides.length });
  return analysis;
}

export async function generateSlides(projectId: string) {
  const project = await Project.findById(projectId);
  if (!project) throw new Error("Project not found");
  if (!project.originalScript?.trim()) throw new Error("Project has no script to plan from");

  project.status = "creating_slide_plan";
  await project.save();
  emitJobStatus({ projectId, stage: "creating_slide_plan", progress: 0 });

  const plan = await aiWorkerClient.generateSlidePlan(
    workingScript(project),
    project.language,
    project.style,
  );

  project.status = "generating_slides";
  await project.save();

  await Slide.deleteMany({ projectId: project.id });

  // The LLM occasionally emits a leftover near-duplicate slide with a title but no
  // content (e.g. a stray "X Pricing" slide after the real one already covered it).
  // A slide with nothing to show is worse than not having it.
  const usableSlides = plan.slides.filter(
    (s) =>
      s.visualType === "title" ||
      s.visualType === "closing" ||
      (s.bullets && s.bullets.length > 0) ||
      (s.stats && s.stats.length > 0) ||
      s.subtitle,
  );

  const total = usableSlides.length;
  const createdSlides = [];
  for (let i = 0; i < total; i++) {
    const s = usableSlides[i];
    const slide = await Slide.create({
      projectId: project.id,
      slideNumber: s.slideNumber,
      kicker: s.kicker ?? "",
      title: s.title,
      subtitle: s.subtitle ?? "",
      bullets: s.bullets ?? [],
      stats: s.stats ?? [],
      logoQuery: s.logoQuery ?? "",
      visualType: s.visualType ?? "content",
      layout: s.layout ?? "bullets",
      narration: s.narration,
      scriptStart: s.scriptStart ?? 0,
      scriptEnd: s.scriptEnd ?? 0,
      status: "slide_ready",
    });
    createdSlides.push(slide);
    emitJobStatus({
      projectId,
      stage: "generating_slides",
      progress: Math.round(((i + 1) / total) * 100),
    });
  }

  project.slides = createdSlides.map((s) => s._id);
  if (!project.name || project.name === "Untitled") {
    project.name = plan.title || project.name;
  }
  project.status = "draft";
  await project.save();

  logger.info("Slide plan generated", { projectId, slideCount: total });
  return createdSlides;
}

export async function generateVoice(projectId: string) {
  const project = await Project.findById(projectId);
  if (!project) throw new Error("Project not found");

  const slides = await Slide.find({ projectId: project.id }).sort({ slideNumber: 1 });
  if (slides.length === 0) throw new Error("Generate the slide plan before generating voice");

  project.status = "generating_voice";
  await project.save();
  emitJobStatus({ projectId, stage: "generating_voice", progress: 0 });

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i];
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
      projectId,
      stage: "generating_voice",
      progress: Math.round(((i + 1) / slides.length) * 100),
    });
  }

  project.status = "draft";
  await project.save();

  logger.info("Voice generated for all slides", { projectId, slideCount: slides.length });
  return slides;
}

export async function generateTimeline(projectId: string) {
  const project = await Project.findById(projectId);
  if (!project) throw new Error("Project not found");

  const slides = await Slide.find({ projectId: project.id }).sort({ slideNumber: 1 });
  if (slides.length === 0) throw new Error("Generate the slide plan before building a timeline");
  if (slides.some((s) => s.audioDuration == null)) {
    throw new Error("Generate voice for all slides before building the timeline");
  }

  project.status = "building_timeline";
  await project.save();
  emitJobStatus({ projectId, stage: "building_timeline", progress: 0 });

  const entries = [];
  let totalDuration = 0;

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i];
    let actions: { time: number; type: string; target: string }[] = [];
    try {
      const visualPlan = await aiWorkerClient.generateVisualPlan({
        title: slide.title,
        bullets: slide.bullets,
        estimatedDuration: slide.audioDuration,
      });
      actions = visualPlan.actions ?? [];
    } catch (err) {
      logger.warn("Visual plan generation failed, continuing without actions", {
        projectId,
        slideNumber: slide.slideNumber,
        message: (err as Error).message,
      });
    }

    slide.animations = actions as unknown as typeof slide.animations;
    await slide.save();

    entries.push({
      slide: slide.slideNumber,
      slideId: slide._id,
      duration: slide.audioDuration as number,
      audio: slide.audioPath as string,
      actions,
      nextSlide: i + 1 < slides.length ? slides[i + 1].slideNumber : null,
    });

    totalDuration += slide.audioDuration as number;

    emitJobStatus({
      projectId,
      stage: "building_timeline",
      progress: Math.round(((i + 1) / slides.length) * 100),
    });
  }

  const timeline = await Timeline.findOneAndUpdate(
    { projectId: project.id },
    { projectId: project.id, entries, totalDuration },
    { upsert: true, returnDocument: "after" },
  );

  project.timeline = timeline._id;
  project.status = "draft";
  await project.save();

  logger.info("Timeline built", { projectId, totalDuration });
  return timeline;
}
