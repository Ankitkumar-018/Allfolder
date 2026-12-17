import { useRef, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';

interface HandleProps {
  label: string;
  value: number;
  min: number;
  max: number;
  /** Pixels the pane grows when the pointer moves right. Use -1 for panes anchored on the right. */
  direction: 1 | -1;
  onChange: (value: number) => void;
}

/** Vertical drag handle that resizes the pane next to it. Keyboard: left/right arrows. */
export function ResizeHandle({ label, value, min, max, direction, onChange }: HandleProps) {
  const start = useRef<{ x: number; v: number } | null>(null);
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    start.current = { x: e.clientX, v: value };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    onChange(clamp(start.current.v + direction * (e.clientX - start.current.x)));
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') onChange(clamp(value - direction * 24));
    else if (e.key === 'ArrowRight') onChange(clamp(value + direction * 24));
  };
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={() => (start.current = null)}
      onKeyDown={key}
      className="w-1.5 shrink-0 cursor-col-resize bg-slate-100 transition-colors hover:bg-indigo-200 focus-visible:bg-indigo-300 focus-visible:outline-none dark:bg-ink-800 dark:hover:bg-indigo-900"
    />
  );
}
