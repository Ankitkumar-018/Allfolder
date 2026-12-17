import { Router } from "express";
import {
  getSlide,
  regenerateSlide,
  regenerateVoice,
  updateSlide,
} from "../controllers/slideController";
import { asyncHandler } from "../middleware/errorHandler";

export const slideRoutes = Router();

slideRoutes.get("/:id", asyncHandler(getSlide));
slideRoutes.patch("/:id", asyncHandler(updateSlide));
slideRoutes.post("/:id/regenerate", asyncHandler(regenerateSlide));
slideRoutes.post("/:id/regenerate-voice", asyncHandler(regenerateVoice));
