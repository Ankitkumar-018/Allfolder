import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

AI_WORKER_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_STORAGE_ROOT = AI_WORKER_ROOT.parent / "storage"


class Settings:
    port: int = int(os.getenv("PORT", "8000"))

    ai_provider: str = os.getenv("AI_PROVIDER", "ollama")
    ollama_base_url: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    ollama_model: str = os.getenv("OLLAMA_MODEL", "qwen3:8b")

    tts_provider: str = os.getenv("TTS_PROVIDER", "kokoro")
    kokoro_model_path: str = os.getenv(
        "KOKORO_MODEL_PATH", str(AI_WORKER_ROOT / "models" / "kokoro-v1.0.onnx")
    )
    kokoro_voices_path: str = os.getenv(
        "KOKORO_VOICES_PATH", str(AI_WORKER_ROOT / "models" / "voices-v1.0.bin")
    )
    piper_models_dir: str = os.getenv("PIPER_MODELS_DIR", str(AI_WORKER_ROOT / "models" / "piper"))

    storage_root: Path = Path(os.getenv("STORAGE_ROOT", str(DEFAULT_STORAGE_ROOT)))
    audio_dir: Path = storage_root / "audio"


settings = Settings()
settings.audio_dir.mkdir(parents=True, exist_ok=True)
