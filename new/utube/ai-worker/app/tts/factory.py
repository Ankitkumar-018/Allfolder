from pathlib import Path

from app.config import settings
from app.tts.base import TTSProvider
from app.tts.say_provider import SystemSayTTSProvider

_kokoro_provider: TTSProvider | None = None
_piper_provider: TTSProvider | None = None
_say_provider: TTSProvider | None = None

_PIPER_VOICES = {"hi-female-1", "hi-male-1"}


def _get_kokoro_provider() -> TTSProvider | None:
    global _kokoro_provider
    if _kokoro_provider is not None:
        return _kokoro_provider

    model_path = Path(settings.kokoro_model_path)
    voices_path = Path(settings.kokoro_voices_path)
    kokoro_ready = (
        model_path.exists()
        and model_path.stat().st_size > 50_000_000
        and voices_path.exists()
        and voices_path.stat().st_size > 5_000_000
    )
    if not kokoro_ready:
        return None

    from app.tts.kokoro_provider import KokoroTTSProvider

    _kokoro_provider = KokoroTTSProvider(str(model_path), str(voices_path))
    return _kokoro_provider


def _get_piper_provider() -> TTSProvider | None:
    global _piper_provider
    if _piper_provider is not None:
        return _piper_provider

    piper_dir = Path(settings.piper_models_dir)
    if not piper_dir.exists() or not any(piper_dir.glob("*.onnx")):
        return None

    from app.tts.piper_provider import PiperTTSProvider

    _piper_provider = PiperTTSProvider(str(piper_dir))
    return _piper_provider


def _get_say_provider() -> TTSProvider:
    global _say_provider
    if _say_provider is None:
        _say_provider = SystemSayTTSProvider()
    return _say_provider


def get_tts_provider(voice: str = "default") -> TTSProvider:
    """Pick a provider by voice id, so Hindi/Hinglish voices get a real Hindi
    acoustic model (Piper) instead of an English one (Kokoro) reading Hindi
    phonetically. Falls back to whatever is actually installed/downloaded."""
    if voice in _PIPER_VOICES:
        return _get_piper_provider() or _get_kokoro_provider() or _get_say_provider()

    return _get_kokoro_provider() or _get_say_provider()


def get_all_available_voices():
    kokoro = _get_kokoro_provider()
    voices = []
    for provider in (kokoro or _get_say_provider(), _get_piper_provider()):
        if provider:
            voices.extend(provider.get_available_voices())
    return voices
