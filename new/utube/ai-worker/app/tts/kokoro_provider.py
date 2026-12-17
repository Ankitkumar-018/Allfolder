import soundfile as sf
from kokoro_onnx import Kokoro

from app.tts.base import TTSProvider, VoiceInfo

_VOICES = [
    VoiceInfo("default", "Female — Heart (English)", "english"),
    VoiceInfo("af_heart", "Female — Heart (English)", "english"),
    VoiceInfo("af_bella", "Female — Bella (English)", "english"),
    VoiceInfo("am_michael", "Male — Michael (English)", "english"),
    VoiceInfo("bf_emma", "Female — Emma (British English)", "english"),
    VoiceInfo("kokoro-female-1", "Female — Bella (English)", "english"),
    VoiceInfo("kokoro-male-1", "Male — Michael (English)", "english"),
]

_VOICE_ALIASES = {
    "default": "af_heart",
    "kokoro-female-1": "af_bella",
    "kokoro-male-1": "am_michael",
}


class KokoroTTSProvider(TTSProvider):
    def __init__(self, model_path: str, voices_path: str):
        self._kokoro = Kokoro(model_path, voices_path)

    def generate_audio(self, text: str, voice: str, output_path: str) -> str:
        kokoro_voice = _VOICE_ALIASES.get(voice, voice)
        samples, sample_rate = self._kokoro.create(text, voice=kokoro_voice, speed=1.0, lang="en-us")
        sf.write(output_path, samples, sample_rate)
        return output_path

    def get_duration(self, audio_path: str) -> float:
        info = sf.info(audio_path)
        return float(info.frames) / float(info.samplerate)

    def get_available_voices(self) -> list[VoiceInfo]:
        return _VOICES
