import subprocess
import tempfile
from pathlib import Path

import soundfile as sf

from app.tts.base import TTSProvider, VoiceInfo

_VOICE_TO_MACOS_NAME = {
    "default": "Samantha",
    "kokoro-female-1": "Samantha",
    "kokoro-male-1": "Alex",
}


class SystemSayTTSProvider(TTSProvider):
    """Fallback local TTS using the macOS `say` command.

    Zero downloads, works out of the box on every Mac. Used automatically when
    the Kokoro model files are not present, and swappable back to Kokoro (or any
    other TTSProvider) once they are, since callers only depend on TTSProvider.
    """

    def generate_audio(self, text: str, voice: str, output_path: str) -> str:
        macos_voice = _VOICE_TO_MACOS_NAME.get(voice, "Samantha")

        with tempfile.NamedTemporaryFile(mode="w", suffix=".txt", delete=False) as text_file:
            text_file.write(text)
            text_path = text_file.name

        aiff_path = str(Path(output_path).with_suffix(".aiff"))

        try:
            subprocess.run(
                ["say", "-v", macos_voice, "-f", text_path, "-o", aiff_path],
                check=True,
                capture_output=True,
            )
            subprocess.run(
                ["ffmpeg", "-y", "-i", aiff_path, "-ar", "24000", "-ac", "1", output_path],
                check=True,
                capture_output=True,
            )
        finally:
            Path(text_path).unlink(missing_ok=True)
            Path(aiff_path).unlink(missing_ok=True)

        return output_path

    def get_duration(self, audio_path: str) -> float:
        info = sf.info(audio_path)
        return float(info.frames) / float(info.samplerate)

    def get_available_voices(self) -> list[VoiceInfo]:
        return [
            VoiceInfo("default", "Default (macOS Samantha)", "english"),
            VoiceInfo("kokoro-female-1", "Female (macOS Samantha)", "english"),
            VoiceInfo("kokoro-male-1", "Male (macOS Alex)", "english"),
        ]
