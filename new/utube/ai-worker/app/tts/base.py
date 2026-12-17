from abc import ABC, abstractmethod


class VoiceInfo:
    def __init__(self, id: str, label: str, language: str):
        self.id = id
        self.label = label
        self.language = language

    def to_dict(self) -> dict:
        return {"id": self.id, "label": self.label, "language": self.language}


class TTSProvider(ABC):
    """Abstraction over any local or cloud text-to-speech engine.

    The generated audio's duration is the source of truth for slide timing,
    so getDuration must be exact.
    """

    @abstractmethod
    def generate_audio(self, text: str, voice: str, output_path: str) -> str:
        """Synthesize `text` with `voice`, write a WAV file to output_path, return that path."""
        ...

    @abstractmethod
    def get_duration(self, audio_path: str) -> float:
        """Return the duration in seconds of the audio file at audio_path."""
        ...

    @abstractmethod
    def get_available_voices(self) -> list[VoiceInfo]:
        ...
