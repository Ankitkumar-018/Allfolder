import { useEffect, useRef, useState } from "react";
import { presentationApi, type Slide, type Timeline, type TimelineAction } from "../../services/presentationApi";
import SlideRenderer, { targetKey } from "./SlideRenderer";

interface PresentationPlayerProps {
  slides: Slide[];
  timeline: Timeline;
  mode: "preview" | "render";
  onComplete?: () => void;
  fullBleed?: boolean;
}

const PULSE_WINDOW = 2.5;

function findTargetElement(stage: HTMLDivElement, target: string): HTMLElement | null {
  const key = targetKey(target);
  const exact = stage.querySelector<HTMLElement>(`[data-target="${key}"]`);
  if (exact) return exact;

  const candidates = Array.from(stage.querySelectorAll<HTMLElement>("[data-target]"));
  const fuzzy = candidates.find((el) => {
    const candidateKey = el.dataset.target ?? "";
    return candidateKey.includes(key) || key.includes(candidateKey);
  });
  return fuzzy ?? null;
}

function applyAction(stage: HTMLDivElement, cursorEl: HTMLDivElement, action: TimelineAction, active: boolean) {
  const el = findTargetElement(stage, action.target);

  if (action.type === "cursor") {
    if (!el) return;
    const stageRect = stage.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    cursorEl.style.opacity = "1";
    cursorEl.style.transform = `translate(${rect.left - stageRect.left + rect.width / 2}px, ${
      rect.top - stageRect.top + rect.height / 2
    }px)`;
    return;
  }

  if (!el) return;

  el.classList.remove("action-highlight", "action-zoom", "action-emphasis", "action-fade");
  if (active) {
    el.classList.add(`action-${action.type}`);
  }
}

export default function PresentationPlayer({
  slides,
  timeline,
  mode,
  onComplete,
  fullBleed = false,
}: PresentationPlayerProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const startRef = useRef<number>(performance.now());
  const completedRef = useRef(false);

  const entry = timeline.entries[slideIndex];
  const slide = slides.find((s) => s.slideNumber === entry?.slide);

  const elapsedBefore = timeline.entries.slice(0, slideIndex).reduce((sum, e) => sum + e.duration, 0);
  const progress = timeline.totalDuration > 0 ? ((elapsedBefore + elapsed) / timeline.totalDuration) * 100 : 0;

  function advance() {
    if (slideIndex + 1 < timeline.entries.length) {
      setSlideIndex((i) => i + 1);
      setElapsed(0);
      startRef.current = performance.now();
    } else if (!completedRef.current) {
      completedRef.current = true;
      onComplete?.();
    }
  }

  useEffect(() => {
    startRef.current = performance.now();
    setElapsed(0);

    if (mode === "preview" && audioRef.current && entry) {
      audioRef.current.src = presentationApi.audioUrl(entry.audio);
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideIndex]);

  useEffect(() => {
    if (!entry) return;

    const interval = setInterval(() => {
      let t: number;
      if (mode === "preview" && audioRef.current && !audioRef.current.paused) {
        t = audioRef.current.currentTime;
      } else {
        t = (performance.now() - startRef.current) / 1000;
      }
      setElapsed(t);

      if (t >= entry.duration) {
        advance();
      }
    }, 100);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideIndex, entry]);

  useEffect(() => {
    if (!stageRef.current || !cursorRef.current || !entry) return;

    for (const action of entry.actions) {
      const active = elapsed >= action.time && elapsed <= action.time + PULSE_WINDOW;
      if (action.type === "cursor" && elapsed >= action.time) {
        applyAction(stageRef.current, cursorRef.current, action, true);
      } else {
        applyAction(stageRef.current, cursorRef.current, action, active);
      }
    }
  }, [elapsed, entry]);

  if (!entry || !slide) {
    return <div className="flex h-full w-full items-center justify-center bg-neutral-950 text-neutral-500">No timeline to play</div>;
  }

  return (
    <div
      className={
        fullBleed
          ? "relative h-screen w-screen overflow-hidden bg-black"
          : "relative aspect-video w-full overflow-hidden bg-black"
      }
    >
      <div ref={stageRef} className="relative h-full w-full">
        <SlideRenderer slide={slide} totalSlides={slides.length} />
        <div
          ref={cursorRef}
          className="pointer-events-none absolute left-0 top-0 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#c8952c] bg-[#c8952c]/30 opacity-0 shadow-lg transition-transform duration-500"
        />
      </div>

      {mode === "preview" && <audio ref={audioRef} onEnded={advance} />}

      {mode === "preview" && (
        <div className="absolute bottom-0 left-0 right-0 flex flex-col gap-1 bg-gradient-to-t from-black/70 to-transparent px-6 py-4">
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
            <div className="h-full bg-violet-500 transition-[width]" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs text-neutral-300">
            Slide {slideIndex + 1} / {timeline.entries.length}
          </p>
        </div>
      )}
    </div>
  );
}
