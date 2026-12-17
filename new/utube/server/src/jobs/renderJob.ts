import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { chromium } from "playwright";
import { env } from "../config/env";
import { Project } from "../models/Project";
import { RenderJob } from "../models/RenderJob";
import { Timeline } from "../models/Timeline";
import { emitJobStatus } from "../sockets";
import { logger } from "../utils/logger";

const WIDTH = 1920;
const HEIGHT = 1080;
const FPS = 30;

function runFfmpeg(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn("ffmpeg", args);
    let stderr = "";
    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}: ${stderr.slice(-2000)}`));
    });
    proc.on("error", reject);
  });
}

async function updateJob(
  jobId: string,
  projectId: string,
  fields: Partial<{
    status: "queued" | "rendering" | "completed" | "failed";
    progress: number;
    stage: string;
    outputPath: string | null;
    error: string | null;
    startedAt: Date;
    completedAt: Date;
  }>,
) {
  await RenderJob.findByIdAndUpdate(jobId, fields);
  emitJobStatus({
    projectId,
    stage: fields.status === "completed" ? "completed" : fields.status === "failed" ? "failed" : "rendering",
    progress: fields.progress ?? 0,
    message: fields.stage,
  });
}

export async function runRenderJob(projectId: string, jobId: string): Promise<void> {
  try {
    const project = await Project.findById(projectId);
    if (!project) throw new Error("Project not found");

    const timeline = await Timeline.findOne({ projectId });
    if (!timeline || timeline.entries.length === 0) {
      throw new Error("Build the timeline before rendering");
    }

    await Project.findByIdAndUpdate(projectId, { status: "rendering" });
    await updateJob(jobId, projectId, {
      status: "rendering",
      stage: "capturing_presentation",
      progress: 5,
      startedAt: new Date(),
    });

    const renderDir = path.join(env.storage.renders, projectId);
    const tmpDir = path.join(renderDir, "tmp");
    fs.mkdirSync(tmpDir, { recursive: true });

    const browser = await chromium.launch();
    const context = await browser.newContext({
      viewport: { width: WIDTH, height: HEIGHT },
      recordVideo: { dir: tmpDir, size: { width: WIDTH, height: HEIGHT } },
    });
    const page = await context.newPage();

    await page.goto(`${env.clientOrigin}/render/${projectId}`, { waitUntil: "load" });
    await page.waitForLoadState("networkidle");

    const totalDurationMs = timeline.totalDuration * 1000;
    const captureStart = Date.now();
    const deadline = captureStart + totalDurationMs + 20_000;
    let done = false;

    while (Date.now() < deadline) {
      try {
        done = await page.evaluate(
          () => (globalThis as unknown as { __RENDER_COMPLETE__?: boolean }).__RENDER_COMPLETE__ === true,
        );
      } catch (evalErr) {
        logger.warn("Render completion check failed, retrying", {
          projectId,
          message: (evalErr as Error).message,
        });
      }
      if (done) break;

      const elapsed = Date.now() - captureStart;
      const progress = Math.min(80, 5 + Math.round((elapsed / totalDurationMs) * 70));
      await updateJob(jobId, projectId, {
        status: "rendering",
        stage: "capturing_presentation",
        progress,
      });

      await page.waitForTimeout(500);
    }

    if (!done) {
      logger.warn("Render capture reached deadline before completion signal", { projectId });
    }

    const video = page.video();
    await context.close();
    await browser.close();

    const videoPath = video ? await video.path() : null;
    if (!videoPath) throw new Error("Playwright did not produce a video recording");

    await updateJob(jobId, projectId, {
      status: "rendering",
      stage: "encoding",
      progress: 85,
    });

    const audioListPath = path.join(tmpDir, "audio-list.txt");
    const audioListContent = timeline.entries
      .map((entry) => {
        const absoluteAudioPath = path.join(env.storage.audio, entry.audio.replace(/^\/audio\//, ""));
        return `file '${absoluteAudioPath.replace(/'/g, "'\\''")}'`;
      })
      .join("\n");
    fs.writeFileSync(audioListPath, audioListContent);

    const outputAbsolutePath = path.join(renderDir, "final.mp4");

    await runFfmpeg([
      "-y",
      "-i",
      videoPath,
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      audioListPath,
      "-map",
      "0:v:0",
      "-map",
      "1:a:0",
      "-vf",
      `scale=${WIDTH}:${HEIGHT},fps=${FPS}`,
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-shortest",
      outputAbsolutePath,
    ]);

    fs.rmSync(tmpDir, { recursive: true, force: true });

    const outputPath = `/renders/${projectId}/final.mp4`;
    await updateJob(jobId, projectId, {
      status: "completed",
      stage: "completed",
      progress: 100,
      outputPath,
      completedAt: new Date(),
    });
    await Project.findByIdAndUpdate(projectId, { status: "completed" });

    logger.info("Render completed", { projectId, outputPath });
  } catch (err) {
    const message = (err as Error).message;
    logger.error("Render failed", { projectId, message });
    await updateJob(jobId, projectId, { status: "failed", stage: "failed", error: message });
    await Project.findByIdAndUpdate(projectId, { status: "failed" });
  }
}
