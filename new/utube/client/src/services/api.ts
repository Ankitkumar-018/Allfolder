const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

export interface Project {
  _id: string;
  name: string;
  originalScript: string;
  enhancedScript: string | null;
  language: "english" | "hindi" | "hinglish";
  style: string;
  voice: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface RenderStatus {
  id: string;
  status: "queued" | "rendering" | "completed" | "failed";
  progress: number;
  stage: string;
  outputPath: string | null;
  error: string | null;
}

export interface ProjectStatus {
  status: string;
  slides: { _id: string; slideNumber: number; status: string; audioDuration: number | null }[];
  render: RenderStatus | null;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API error ${res.status}: ${body}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  health: () => request<{ status: string }>("/api/health"),
  listProjects: () => request<Project[]>("/api/projects"),
  getProject: (id: string) => request<Project>(`/api/projects/${id}`),

  createProject: (data: {
    name: string;
    language: string;
    style: string;
    voice?: string;
    script?: string;
  }) =>
    request<Project>("/api/projects", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  saveScript: (
    id: string,
    data: { script: string; language?: string; style?: string },
  ) =>
    request<Project>(`/api/projects/${id}/script`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  enhanceScript: (id: string) =>
    request<{ enhancedScript: string }>(`/api/projects/${id}/enhance-script`, { method: "POST" }),
  revertScript: (id: string) => request<Project>(`/api/projects/${id}/revert-script`, { method: "POST" }),
  translateScript: (id: string) =>
    request<Project>(`/api/projects/${id}/translate-script`, { method: "POST" }),
  analyze: (id: string) => request(`/api/projects/${id}/analyze`, { method: "POST" }),
  generateSlides: (id: string) => request(`/api/projects/${id}/generate-slides`, { method: "POST" }),
  generateVoice: (id: string) => request(`/api/projects/${id}/generate-voice`, { method: "POST" }),
  generateTimeline: (id: string) => request(`/api/projects/${id}/generate-timeline`, { method: "POST" }),
  render: (id: string) =>
    request<{ jobId: string; status: string }>(`/api/projects/${id}/render`, { method: "POST" }),
  getStatus: (id: string) => request<ProjectStatus>(`/api/projects/${id}/status`),

  regenerateSlide: (slideId: string) =>
    request(`/api/slides/${slideId}/regenerate`, { method: "POST" }),
  regenerateVoice: (slideId: string) =>
    request(`/api/slides/${slideId}/regenerate-voice`, { method: "POST" }),

  updateProject: (id: string, data: { voice?: string; language?: string; style?: string; name?: string }) =>
    request<Project>(`/api/projects/${id}`, { method: "PATCH", body: JSON.stringify(data) }),

  previewVoice: (voice: string) =>
    request<{ path: string; duration: number }>(`/api/voices/preview`, {
      method: "POST",
      body: JSON.stringify({ voice }),
    }),
};
