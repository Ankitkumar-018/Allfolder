const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

export interface SlideStat {
  label: string;
  value: string;
  tone: "positive" | "negative" | "neutral";
}

export interface Slide {
  _id: string;
  projectId: string;
  slideNumber: number;
  kicker: string;
  title: string;
  subtitle: string;
  bullets: string[];
  stats: SlideStat[];
  logoQuery: string;
  visualType: "title" | "content" | "comparison" | "closing";
  layout: string;
  narration: string;
  audioPath: string | null;
  audioDuration: number | null;
  status: string;
}

export interface TimelineAction {
  time: number;
  type: "cursor" | "highlight" | "zoom" | "emphasis" | "fade";
  target: string;
}

export interface TimelineEntry {
  slide: number;
  slideId: string;
  duration: number;
  audio: string;
  actions: TimelineAction[];
  nextSlide: number | null;
}

export interface Timeline {
  _id: string;
  projectId: string;
  entries: TimelineEntry[];
  totalDuration: number;
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) throw new Error(`API error ${res.status} on ${path}`);
  return res.json() as Promise<T>;
}

export const presentationApi = {
  getSlides: (projectId: string) => get<Slide[]>(`/api/projects/${projectId}/slides`),
  getTimeline: (projectId: string) => get<Timeline>(`/api/timelines/project/${projectId}`),
  audioUrl: (path: string) => `${API_BASE_URL}${path}`,
};
