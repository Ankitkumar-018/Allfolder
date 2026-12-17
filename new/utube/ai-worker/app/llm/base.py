from abc import ABC, abstractmethod
from typing import Any


class AIProvider(ABC):
    """Abstraction over any local or cloud text-generation model.

    Swap the implementation (Ollama model, another local model, a cloud
    model) without touching script/slide/timeline business logic.
    """

    @abstractmethod
    async def generate_text(self, prompt: str, system: str | None = None) -> str:
        ...

    @abstractmethod
    async def generate_json(
        self, prompt: str, system: str | None = None, schema_hint: str | None = None
    ) -> Any:
        ...

    @abstractmethod
    async def analyze_script(self, script: str, language: str, style: str) -> dict:
        ...

    @abstractmethod
    async def generate_slide_plan(self, script: str, language: str, style: str) -> dict:
        ...

    @abstractmethod
    async def generate_visual_plan(self, slide: dict) -> list[dict]:
        ...

    @abstractmethod
    async def regenerate_slide(self, narration: str, language: str, style: str, title: str) -> dict:
        ...

    @abstractmethod
    async def enhance_script(self, script: str, language: str, style: str) -> str:
        ...

    @abstractmethod
    async def translate_script(self, script: str, source_language: str, target_language: str) -> str:
        ...
