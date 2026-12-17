import wave
from pathlib import Path

from piper import PiperVoice

from app.tts.base import TTSProvider, VoiceInfo

_VOICES = [
    VoiceInfo("hi-female-1", "Female — Priyamvada (Hindi)", "hindi"),
    VoiceInfo("hi-male-1", "Male — Pratham (Hindi)", "hindi"),
]

_VOICE_FILES = {
    "hi-female-1": "hi_IN-priyamvada-medium.onnx",
    "hi-male-1": "hi_IN-pratham-medium.onnx",
}


class PiperTTSProvider(TTSProvider):
    """Local neural TTS with real Hindi acoustic models (piper-tts).

    Kokoro's voices are English-only acoustic models, so Hindi/Hinglish text comes
    out phonetically mangled. Piper's hi_IN voices are trained on actual Hindi
    speech, which is what narration in Hindi or Hinglish needs to sound natural.
    """

    def __init__(self, models_dir: str):
        self._models_dir = Path(models_dir)
        self._voices: dict[str, PiperVoice] = {}

    def _load(self, voice: str) -> PiperVoice:
        if voice not in self._voices:
            filename = _VOICE_FILES.get(voice, _VOICE_FILES["hi-female-1"])
            model_path = self._models_dir / filename
            self._voices[voice] = PiperVoice.load(str(model_path))
        return self._voices[voice]

    def generate_audio(self, text: str, voice: str, output_path: str) -> str:
        piper_voice = self._load(voice if voice in _VOICE_FILES else "hi-female-1")
        with wave.open(output_path, "wb") as wav_file:
            piper_voice.synthesize_wav(text, wav_file)
        return output_path

    def get_duration(self, audio_path: str) -> float:
        with wave.open(audio_path, "rb") as wav_file:
            frames = wav_file.getnframes()
            rate = wav_file.getframerate()
        return frames / float(rate)

    def get_available_voices(self) -> list[VoiceInfo]:
        return _VOICES
