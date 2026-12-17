import type { Request, Response } from "express";
import { Timeline } from "../models/Timeline";

export async function getTimelineByProject(req: Request, res: Response) {
  const timeline = await Timeline.findOne({ projectId: req.params.projectId }).lean();
  if (!timeline) {
    res.status(404).json({ error: "Timeline not found" });
    return;
  }
  res.json(timeline);
}
