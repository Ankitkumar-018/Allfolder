import { Router } from "express";
import { getTimelineByProject } from "../controllers/timelineController";
import { asyncHandler } from "../middleware/errorHandler";

export const timelineRoutes = Router();

timelineRoutes.get("/project/:projectId", asyncHandler(getTimelineByProject));
