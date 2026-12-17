import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useProjectStore } from "../stores/projectStore";
import { voicesForLanguage } from "../features/editor/voices";
import VoicePicker from "../features/editor/VoicePicker";

const LANGUAGES = [
  { value: "hinglish", label: "Hinglish" },
  { value: "english", label: "English" },
  { value: "hindi", label: "Hindi" },
];

const STYLES = [
  { value: "youtube", label: "YouTube" },
  { value: "educational", label: "Educational" },
  { value: "corporate", label: "Corporate" },
];

export default function NewProject() {
  const navigate = useNavigate();
  const createProject = useProjectStore((s) => s.createProject);

  const [name, setName] = useState("");
  const [script, setScript] = useState("");
  const [language, setLanguage] = useState("hinglish");
  const [style, setStyle] = useState("youtube");
  const [voice, setVoice] = useState("hi-female-1");
  const [submitting, setSubmitting] = useState(false);

  const voiceOptions = voicesForLanguage(language);

  useEffect(() => {
    if (!voiceOptions.some((v) => v.value === voice)) {
      setVoice(voiceOptions[0].value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !script.trim()) {
      setError("Project name and narration script are both required.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const project = await createProject({ name, language, style, voice, script });
      navigate(`/projects/${project._id}`);
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="border-b border-neutral-800 px-6 py-4">
        <h1 className="text-lg font-semibold">New Project</h1>
      </header>

      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6 px-6 py-8">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-300">
            Project name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Top Stock Market Apps in India"
            className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-violet-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-300">
            Narration script
          </label>
          <textarea
            value={script}
            onChange={(e) => setScript(e.target.value)}
            rows={12}
            placeholder="Paste your full narration script here. This is the source of truth — it will not be rewritten unless you enable AI enhancement."
            className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-violet-500"
          />
          <p className="mt-1 text-xs text-neutral-500">{script.length} characters</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-300">Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-violet-500"
            >
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-300">
              Presentation style
            </label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-violet-500"
            >
              {STYLES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-300">Voice</label>
            <VoicePicker language={language} value={voice} onChange={setVoice} />
          </div>
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-violet-600 px-4 py-2 text-sm font-medium hover:bg-violet-500 disabled:opacity-50"
          >
            {submitting ? "Creating…" : "Generate"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="rounded-md border border-neutral-800 px-4 py-2 text-sm font-medium text-neutral-300 hover:bg-neutral-900"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
