import type { Request, Response } from "express";
import { env } from "../config/env";
import { aiWorkerClient } from "../services/aiWorkerClient";

export async function listVoices(_req: Request, res: Response) {
  const res2 = await fetch(`${env.aiWorker.baseUrl}/tts/voices`);
  const data = await res2.json();
  res.json(data);
}

export async function previewVoice(req: Request, res: Response) {
  const { voice } = req.body as { voice?: string };
  if (!voice) {
    res.status(400).json({ error: "voice is required" });
    return;
  }

  const result = await aiWorkerClient.previewVoice(voice);
  res.json(result);
}
