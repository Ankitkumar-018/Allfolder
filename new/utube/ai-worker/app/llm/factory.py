from app.config import settings
from app.llm.base import AIProvider
from app.llm.ollama_provider import OllamaProvider

_provider: AIProvider | None = None


def get_ai_provider() -> AIProvider:
    global _provider
    if _provider is not None:
        return _provider

    if settings.ai_provider == "ollama":
        _provider = OllamaProvider(settings.ollama_base_url, settings.ollama_model)
    else:
        raise ValueError(f"Unknown AI_PROVIDER: {settings.ai_provider}")

    return _provider
