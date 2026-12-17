import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import SlideRenderer from "../features/presentation/SlideRenderer";
import { useJobStatus } from "../features/editor/useJobStatus";
import VoicePicker from "../features/editor/VoicePicker";
import { api, type Project, type RenderStatus } from "../services/api";
import { presentationApi, type Slide } from "../services/presentationApi";

const STAGE_LABELS: Record<string, string> = {
  uploading: "Saving script",
  analyzing_script: "Analyzing script",
  creating_slide_plan: "Planning slides",
  generating_slides: "Generating slides",
  generating_voice: "Generating voice",
  building_timeline: "Building timeline",
  rendering: "Rendering video",
  completed: "Completed",
  failed: "Failed",
};

export default function ProjectView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const jobStatus = useJobStatus(id);

  const [project, setProject] = useState<Project | null>(null);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [renderInfo, setRenderInfo] = useState<RenderStatus | null>(null);
  const [showScript, setShowScript] = useState(false);

  async function refresh() {
    if (!id) return;
    try {
      const [projectRes, slidesRes, statusRes] = await Promise.all([
        api.getProject(id),
        presentationApi.getSlides(id),
        api.getStatus(id),
      ]);
      setProject(projectRes);
      setSlides(slidesRes);
      setRenderInfo(statusRes.render);
      if (!selectedId && slidesRes.length > 0) setSelectedId(slidesRes[0]._id);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (jobStatus?.stage === "completed" || jobStatus?.stage === "failed" || jobStatus?.progress === 100) {
      refresh();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobStatus]);

  async function run(action: string, fn: () => Promise<unknown>) {
    setBusyAction(action);
    setError(null);
    try {
      await fn();
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyAction(null);
    }
  }

  async function handleDownload(outputPath: string, filename: string) {
    setError(null);
    try {
      const res = await fetch(presentationApi.audioUrl(outputPath));
      if (!res.ok) throw new Error(`Download failed: ${res.status}`);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleRender() {
    if (!id) return;
    setBusyAction("render");
    setError(null);
    try {
      await api.render(id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyAction(null);
    }
  }

  const selectedSlide = slides.find((s) => s._id === selectedId) ?? null;

  if (error && !project) {
    return <div className="min-h-screen bg-neutral-950 p-6 text-red-400">{error}</div>;
  }

  if (!project) {
    return <div className="min-h-screen bg-neutral-950 p-6 text-neutral-400">Loading…</div>;
  }

  return (
    <div className="flex h-screen flex-col bg-neutral-950 text-neutral-100">
      <header className="flex items-center justify-between border-b border-neutral-800 px-6 py-3">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-sm text-neutral-400 hover:text-neutral-200">
            ← Dashboard
          </Link>
          <h1 className="text-sm font-semibold">{project.name}</h1>
          <span className="rounded-full bg-neutral-800 px-2 py-0.5 text-xs uppercase tracking-wide text-neutral-400">
            {project.status}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {project.language !== "english" && (
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => run("translate", () => api.translateScript(id!))}
              className="rounded-md border border-neutral-800 px-3 py-1.5 text-xs font-medium hover:bg-neutral-900 disabled:opacity-50"
            >
              Convert to English
            </button>
          )}
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => run("enhance", () => api.enhanceScript(id!))}
            className="rounded-md border border-neutral-800 px-3 py-1.5 text-xs font-medium hover:bg-neutral-900 disabled:opacity-50"
          >
            Enhance Script (AI)
          </button>
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => run("analyze", () => api.analyze(id!))}
            className="rounded-md border border-neutral-800 px-3 py-1.5 text-xs font-medium hover:bg-neutral-900 disabled:opacity-50"
          >
            Analyze
          </button>
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => run("slides", () => api.generateSlides(id!))}
            className="rounded-md border border-neutral-800 px-3 py-1.5 text-xs font-medium hover:bg-neutral-900 disabled:opacity-50"
          >
            Generate Slides
          </button>
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => run("voice", () => api.generateVoice(id!))}
            className="rounded-md border border-neutral-800 px-3 py-1.5 text-xs font-medium hover:bg-neutral-900 disabled:opacity-50"
          >
            Generate Voice
          </button>
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => run("timeline", () => api.generateTimeline(id!))}
            className="rounded-md border border-neutral-800 px-3 py-1.5 text-xs font-medium hover:bg-neutral-900 disabled:opacity-50"
          >
            Build Timeline
          </button>
          <button
            type="button"
            onClick={() => navigate(`/projects/${id}/preview`)}
            className="rounded-md border border-neutral-800 px-3 py-1.5 text-xs font-medium hover:bg-neutral-900"
          >
            Preview
          </button>
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={handleRender}
            className="rounded-md bg-violet-600 px-3 py-1.5 text-xs font-medium hover:bg-violet-500 disabled:opacity-50"
          >
            Render Video
          </button>
        </div>
      </header>

      <div className="flex items-center gap-3 border-b border-neutral-800 px-6 py-2">
        <span className="text-xs text-neutral-500">Narration voice:</span>
        <VoicePicker
          language={project.language}
          value={project.voice}
          disabled={busyAction !== null}
          onChange={(voice) => run("voice-select", () => api.updateProject(id!, { voice }))}
        />
        <span className="text-xs text-neutral-600">
          Changing this only affects the next "Generate Voice" run.
        </span>
      </div>

      {project.enhancedScript && (
        <div className="flex items-center justify-between border-b border-neutral-800 bg-violet-950/30 px-6 py-2 text-xs text-violet-300">
          <span>
            Using an AI-updated script (enhanced and/or translated) instead of the original. Slides/voice
            will be generated from this version, in {project.language}.
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowScript((v) => !v)}
              className="underline hover:text-violet-200"
            >
              {showScript ? "Hide" : "View"} enhanced script
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => run("revert", () => api.revertScript(id!))}
              className="underline hover:text-violet-200 disabled:opacity-50"
            >
              Revert to original
            </button>
          </div>
        </div>
      )}
      {showScript && project.enhancedScript && (
        <div className="max-h-48 overflow-y-auto border-b border-neutral-800 bg-neutral-900 px-6 py-3 text-xs text-neutral-300 whitespace-pre-wrap">
          {project.enhancedScript}
        </div>
      )}

      {jobStatus && (
        <div className="border-b border-neutral-800 bg-neutral-900 px-6 py-2 text-xs text-neutral-400">
          {STAGE_LABELS[jobStatus.stage] ?? jobStatus.stage} — {jobStatus.progress}%
          {jobStatus.message ? ` — ${jobStatus.message}` : ""}
        </div>
      )}
      {error && (
        <div className="border-b border-neutral-800 bg-red-950/40 px-6 py-2 text-xs text-red-400">
          {error}
        </div>
      )}
      {renderInfo?.status === "failed" && (
        <div className="border-b border-neutral-800 bg-red-950/40 px-6 py-2 text-xs text-red-400">
          Render failed: {renderInfo.error}
        </div>
      )}
      {renderInfo?.status === "completed" && renderInfo.outputPath && (
        <div className="border-b border-neutral-800 bg-neutral-900 px-6 py-4">
          <div className="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row sm:items-center">
            <video
              controls
              src={presentationApi.audioUrl(renderInfo.outputPath)}
              className="aspect-video w-full max-w-xs rounded-md border border-neutral-800 bg-black sm:w-64"
            />
            <div className="flex-1">
              <p className="text-sm font-medium text-neutral-200">Rendered video ready</p>
              <p className="text-xs text-neutral-500">1920×1080 · H.264/AAC · {project.name}</p>
              <button
                type="button"
                onClick={() =>
                  handleDownload(
                    renderInfo.outputPath!,
                    `${project.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.mp4`,
                  )
                }
                className="mt-2 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
              >
                Download video
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-56 overflow-y-auto border-r border-neutral-800 p-3">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-500">Slides</p>
          <div className="space-y-2">
            {slides.map((s) => (
              <button
                key={s._id}
                type="button"
                onClick={() => setSelectedId(s._id)}
                className={`block w-full rounded-md border p-2 text-left text-xs ${
                  s._id === selectedId
                    ? "border-violet-500 bg-violet-500/10"
                    : "border-neutral-800 hover:bg-neutral-900"
                }`}
              >
                <p className="font-medium text-neutral-200">
                  {s.slideNumber}. {s.title}
                </p>
                <p className="mt-1 text-neutral-500">
                  {s.audioDuration ? `${s.audioDuration.toFixed(1)}s` : "no audio"} · {s.status}
                </p>
              </button>
            ))}
            {slides.length === 0 && (
              <p className="text-xs text-neutral-500">No slides yet — click "Generate Slides".</p>
            )}
          </div>
        </aside>

        <main className="flex flex-1 items-center justify-center overflow-auto bg-black p-6">
          {selectedSlide ? (
            <div className="aspect-video w-full max-w-4xl overflow-hidden rounded-lg border border-neutral-800">
              <SlideRenderer slide={selectedSlide} totalSlides={slides.length} />
            </div>
          ) : (
            <p className="text-neutral-500">Select a slide</p>
          )}
        </main>

        <aside className="w-80 overflow-y-auto border-l border-neutral-800 p-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-500">
            Properties
          </p>
          {selectedSlide ? (
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-xs text-neutral-500">Title</p>
                <p className="text-neutral-200">{selectedSlide.title}</p>
              </div>
              {selectedSlide.bullets.length > 0 && (
                <div>
                  <p className="text-xs text-neutral-500">Bullets</p>
                  <ul className="list-inside list-disc text-neutral-300">
                    {selectedSlide.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}
              {selectedSlide.stats.length > 0 && (
                <div>
                  <p className="text-xs text-neutral-500">Stats</p>
                  <ul className="text-neutral-300">
                    {selectedSlide.stats.map((s) => (
                      <li key={s.label}>
                        {s.label}: <span className="font-medium">{s.value}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <p className="text-xs text-neutral-500">Narration</p>
                <p className="whitespace-pre-wrap text-neutral-300">{selectedSlide.narration}</p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => run("regen-slide", () => api.regenerateSlide(selectedSlide._id))}
                  className="flex-1 rounded-md border border-neutral-800 px-3 py-1.5 text-xs font-medium hover:bg-neutral-900 disabled:opacity-50"
                >
                  Regenerate Slide
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => run("regen-voice", () => api.regenerateVoice(selectedSlide._id))}
                  className="flex-1 rounded-md border border-neutral-800 px-3 py-1.5 text-xs font-medium hover:bg-neutral-900 disabled:opacity-50"
                >
                  Regenerate Voice
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-neutral-500">Select a slide to see its details.</p>
          )}
        </aside>
      </div>

      <footer className="border-t border-neutral-800 px-4 py-3">
        <div className="flex items-center gap-1 overflow-x-auto">
          {slides.map((s) => (
            <button
              key={s._id}
              type="button"
              onClick={() => setSelectedId(s._id)}
              title={`Slide ${s.slideNumber}: ${s.audioDuration?.toFixed(1) ?? "?"}s`}
              className={`h-8 flex-shrink-0 rounded-sm border text-[10px] text-neutral-400 ${
                s._id === selectedId ? "border-violet-500 bg-violet-500/20" : "border-neutral-800 bg-neutral-900"
              }`}
              style={{ width: `${Math.max(24, (s.audioDuration ?? 5) * 4)}px` }}
            >
              {s.slideNumber}
            </button>
          ))}
        </div>
      </footer>
    </div>
  );
}
