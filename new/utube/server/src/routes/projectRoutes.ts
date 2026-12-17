import { Router } from "express";
import {
  createProject,
  getProject,
  listProjects,
  listProjectSlides,
  saveScript,
  updateProject,
} from "../controllers/projectController";
import {
  analyzeScript,
  enhanceScript,
  generateSlides,
  generateTimeline,
  generateVoice,
  getStatus,
  revertToOriginalScript,
  translateToEnglish,
} from "../controllers/pipelineController";
import { startRender } from "../controllers/renderController";
import { asyncHandler } from "../middleware/errorHandler";

export const projectRoutes = Router();

projectRoutes.get("/", asyncHandler(listProjects));
projectRoutes.post("/", asyncHandler(createProject));
projectRoutes.get("/:id", asyncHandler(getProject));
projectRoutes.patch("/:id", asyncHandler(updateProject));
projectRoutes.get("/:id/slides", asyncHandler(listProjectSlides));
projectRoutes.post("/:id/script", asyncHandler(saveScript));

projectRoutes.post("/:id/enhance-script", asyncHandler(enhanceScript));
projectRoutes.post("/:id/revert-script", asyncHandler(revertToOriginalScript));
projectRoutes.post("/:id/translate-script", asyncHandler(translateToEnglish));
projectRoutes.post("/:id/analyze", asyncHandler(analyzeScript));
projectRoutes.post("/:id/generate-slides", asyncHandler(generateSlides));
projectRoutes.post("/:id/generate-voice", asyncHandler(generateVoice));
projectRoutes.post("/:id/generate-timeline", asyncHandler(generateTimeline));
projectRoutes.post("/:id/render", asyncHandler(startRender));
projectRoutes.get("/:id/status", asyncHandler(getStatus));
