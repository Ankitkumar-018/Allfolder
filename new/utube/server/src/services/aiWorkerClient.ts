import { Agent } from "undici";
import { env } from "../config/env";

const BASE_URL = env.aiWorker.baseUrl;

// Node's built-in fetch (undici) aborts after ~300s by default — and that default
// lives on the dispatcher (headersTimeout/bodyTimeout), not on the AbortSignal, so
// passing a longer AbortSignal alone does not override it. Slide plan generation
// runs one local-LLM call per slide, which for a long script can take well past
// 300s, so a dispatcher with matching headroom is required too.
const AI_WORKER_TIMEOUT_MS = 30 * 60 * 1000;

const aiWorkerDispatcher = new Agent({
  headersTimeout: AI_WORKER_TIMEOUT_MS,
  bodyTimeout: AI_WORKER_TIMEOUT_MS,
});

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(AI_WORKER_TIMEOUT_MS),
    dispatcher: aiWorkerDispatcher,
  } as unknown as RequestInit);

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`AI worker error ${res.status} on ${path}: ${text}`);
  }

  return res.json() as Promise<T>;
}

export interface AnalyzedSlide {
  slideNumber: number;
  title: string;
  scriptStart: number;
  scriptEnd: number;
  narration: string;
  visualType: "title" | "content" | "comparison" | "closing";
}

export interface ScriptAnalysis {
  title: string;
  language: string;
  slides: AnalyzedSlide[];
}

export interface SlideStat {
  label: string;
  value: string;
  tone: "positive" | "negative" | "neutral";
}

export interface SlidePlanSlide extends AnalyzedSlide {
  kicker: string;
  subtitle: string;
  bullets: string[];
  stats: SlideStat[];
  logoQuery: string;
  layout: string;
}

export interface SlidePlan {
  title: string;
  language: string;
  slides: SlidePlanSlide[];
}

export interface VisualAction {
  time: number;
  type: "cursor" | "highlight" | "zoom" | "emphasis" | "fade";
  target: string;
}

export interface TTSResult {
  path: string;
  absolutePath: string;
  duration: number;
}

export const aiWorkerClient = {
  analyzeScript: (script: string, language: string, style: string) =>
    post<ScriptAnalysis>("/script/analyze", { script, language, style }),

  generateSlidePlan: (script: string, language: string, style: string) =>
    post<SlidePlan>("/slides/plan", { script, language, style }),

  generateVisualPlan: (slide: Record<string, unknown>) =>
    post<{ actions: VisualAction[] }>("/slides/visual-plan", { slide }),

  generateAudio: (params: {
    text: string;
    voice: string;
    projectId: string;
    slideNumber: number;
  }) => post<TTSResult>("/tts/generate", params),

  regenerateSlide: (params: {
    narration: string;
    language: string;
    style: string;
    title: string;
  }) =>
    post<{
      kicker: string;
      title: string;
      subtitle: string;
      bullets: string[];
      stats: SlideStat[];
      logoQuery: string;
      visualType: string;
      layout: string;
    }>("/slides/regenerate-one", params),

  enhanceScript: (script: string, language: string, style: string) =>
    post<{ enhancedScript: string }>("/script/enhance", { script, language, style }),

  translateScript: (script: string, sourceLanguage: string, targetLanguage: string) =>
    post<{ translatedScript: string }>("/script/translate", {
      script,
      sourceLanguage,
      targetLanguage,
    }),

  previewVoice: (voice: string) => post<{ path: string; duration: number }>("/tts/preview", { voice }),
};
