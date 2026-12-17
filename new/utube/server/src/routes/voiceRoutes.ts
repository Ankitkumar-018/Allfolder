import { Router } from "express";
import { listVoices, previewVoice } from "../controllers/voiceController";
import { asyncHandler } from "../middleware/errorHandler";

export const voiceRoutes = Router();

voiceRoutes.get("/", asyncHandler(listVoices));
voiceRoutes.post("/preview", asyncHandler(previewVoice));
