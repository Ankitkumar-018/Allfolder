import { useRef, useState } from "react";
import { api } from "../../services/api";
import { presentationApi } from "../../services/presentationApi";
import { voicesForLanguage } from "./voices";

interface VoicePickerProps {
  language: string;
  value: string;
  onChange: (voice: string) => void;
  disabled?: boolean;
}

export default function VoicePicker({ language, value, onChange, disabled }: VoicePickerProps) {
  const options = voicesForLanguage(language);
  const [previewing, setPreviewing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  async function playDemo(voice: string) {
    setError(null);
    setPreviewing(voice);
    try {
      const { path } = await api.previewVoice(voice);
      const audio = audioRef.current ?? new Audio();
      audioRef.current = audio;
      audio.src = presentationApi.audioUrl(path);
      audio.onended = () => setPreviewing((p) => (p === voice ? null : p));
      await audio.play();
    } catch (err) {
      setError((err as Error).message);
      setPreviewing(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-0 flex-1 rounded-md border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-200 outline-none focus:border-violet-500 disabled:opacity-50"
      >
        {options.map((v) => (
          <option key={v.value} value={v.value}>
            {v.label}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={() => playDemo(value)}
        disabled={previewing !== null}
        title="Play a 10-second demo of this voice"
        className="rounded-md border border-neutral-800 px-2.5 py-1.5 text-xs font-medium text-neutral-300 hover:bg-neutral-900 disabled:opacity-50"
      >
        {previewing === value ? "▶ Playing…" : "▶ Demo"}
      </button>
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  );
}
