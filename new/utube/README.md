# AI Presentation Video Generator (Local-First)

Local-first AI presentation video generator, built for macOS Apple Silicon (M1 Pro, 16GB).
Turns a narration script into a slide-synced narrated video, using local models only
(Ollama LLM + local TTS) — no paid cloud AI APIs required for the core workflow.

## Structure

- `client/` — React + Vite + TypeScript + Tailwind + Zustand + Socket.IO client
- `server/` — Node + Express + TypeScript + MongoDB (Mongoose) + Socket.IO + Playwright/FFmpeg rendering
- `ai-worker/` — Python (FastAPI) service: LLM (Ollama) + TTS (Kokoro / macOS `say` fallback)
- `shared/` — Types and JSON schemas shared across client/server/ai-worker
- `storage/` — Local filesystem storage for generated projects, slides, audio, renders

## Requirements

- Node.js 22, npm
- Python 3.14 (venv in `ai-worker/.venv`)
- MongoDB 7 (`mongod` running as a local service)
- FFmpeg
- Ollama, with a model pulled: `ollama pull qwen3:8b`
- Playwright Chromium (installed via `npx playwright install chromium` in `server/`)
- Kokoro TTS model weights in `ai-worker/models/` (`kokoro-v1.0.onnx`, `voices-v1.0.bin`) —
  optional. Without them the AI worker automatically falls back to the macOS `say` command,
  so narration generation works out of the box either way.

## Running everything

Three processes, three terminals:

```bash
# Terminal 1 — AI worker (Ollama + TTS)
cd ai-worker
source .venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000

# Terminal 2 — API server (also drives Playwright + FFmpeg rendering)
cd server
npm run dev      # http://localhost:4000

# Terminal 3 — client
cd client
npm run dev      # http://localhost:5173
```

Open `http://localhost:5173`.

Rendering (Phase 8) requires the client dev server to be reachable at `CLIENT_ORIGIN`
(`server/.env`, default `http://localhost:5173`) — the render job drives a headless
Chromium against the live client to capture the presentation.

## End-to-end pipeline

1. **New Project** → paste script, pick language/style/voice → creates a `Project`.
2. **Analyze** (`POST /api/projects/:id/analyze`) — local LLM (Ollama) splits the script
   into sections without rewriting it.
3. **Generate Slides** (`POST /api/projects/:id/generate-slides`) — LLM produces concise
   slide designs (title/bullets/layout) per section; stored as `Slide` documents.
4. **Generate Voice** (`POST /api/projects/:id/generate-voice`) — TTS synthesizes narration
   per slide; the resulting audio duration becomes each slide's timing source of truth.
5. **Build Timeline** (`POST /api/projects/:id/generate-timeline`) — combines audio
   durations with LLM-suggested visual actions (cursor/highlight/zoom/emphasis/fade) into
   a deterministic `Timeline`.
6. **Preview** — `/projects/:id/preview` plays the real React presentation player with
   narration audio and synced visual actions.
7. **Render Video** (`POST /api/projects/:id/render`) — Playwright captures the presentation
   (via the render-only route `/render/:id`), FFmpeg muxes it with the concatenated
   narration audio into `storage/renders/<projectId>/final.mp4` (1920x1080, H.264/AAC, 30fps).

Any slide or its voice can be regenerated independently:
`POST /api/slides/:id/regenerate`, `POST /api/slides/:id/regenerate-voice`.

Live progress for every stage streams over Socket.IO (`job:status` events).

## Swapping models

- LLM: implement `AIProvider` (`ai-worker/app/llm/base.py`) and register it in
  `ai-worker/app/llm/factory.py`. Switch via `AI_PROVIDER` / `OLLAMA_MODEL` in `ai-worker/.env`.
- TTS: implement `TTSProvider` (`ai-worker/app/tts/base.py`) and register it in
  `ai-worker/app/tts/factory.py`. Switch via `TTS_PROVIDER` in `ai-worker/.env`.

## Health checks

- `curl http://localhost:4000/api/health` — server + MongoDB
- `curl http://localhost:8000/health` — AI worker
- `curl http://localhost:8000/tts/voices` — available TTS voices
