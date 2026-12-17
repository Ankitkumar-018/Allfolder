import re

from fastapi import APIRouter
from pydantic import BaseModel

from app.config import settings
from app.llm.factory import get_ai_provider
from app.tts.factory import get_all_available_voices, get_tts_provider
from app.tts.text_normalize import normalize_currency_for_speech

router = APIRouter(prefix="/tts", tags=["tts"])

PREVIEW_TEXT_BY_LANGUAGE = {
    "hindi": "नमस्ते, यह मेरी आवाज़ का एक नमूना है। मैं इसी अंदाज़ और रफ़्तार में आपकी प्रेजेंटेशन सुनाऊंगी।",
    "english": "Hi, this is a preview of my voice. I'll be narrating your presentation with this tone and pacing.",
}


def _preview_text_for(voice: str) -> str:
    for v in get_all_available_voices():
        if v.id == voice:
            return PREVIEW_TEXT_BY_LANGUAGE.get(v.language, PREVIEW_TEXT_BY_LANGUAGE["english"])
    return PREVIEW_TEXT_BY_LANGUAGE["english"]


_LATIN_LETTERS_RE = re.compile(r"[A-Za-z]")

TRANSLITERATE_SYSTEM = """You transliterate Hindi/Hinglish narration written in Roman letters into
Devanagari script, for a Hindi-only text-to-speech voice to read aloud. Transliterate every word by
sound, including English words, the way a Hindi speaker writes them in Devanagari (e.g. "video" ->
"वीडियो", "channel" -> "चैनल", "please" -> "प्लीज़"). Never translate meaning, only transliterate
pronunciation, and never drop or reorder words. Keep digits, punctuation, and existing Devanagari
text as-is. Output ONLY the transliterated text, nothing else — no commentary, no quotes, no
<think> tags."""


def _voice_language(voice: str) -> str | None:
    return next((v.language for v in get_all_available_voices() if v.id == voice), None)


async def _prepare_speech_text(text: str, voice: str) -> str:
    """Piper's Hindi voices are trained on Devanagari script; Roman-letter Hindi/Hinglish
    text fed to them gets read with English letter-sound rules instead of Hindi phonetics.
    So Roman-script text bound for a Hindi voice is transliterated to Devanagari first."""
    if _voice_language(voice) == "hindi" and _LATIN_LETTERS_RE.search(text):
        provider = get_ai_provider()
        transliterated = await provider.generate_text(text, system=TRANSLITERATE_SYSTEM)
        return transliterated.strip() or text
    return text


class GenerateAudioRequest(BaseModel):
    text: str
    voice: str = "default"
    projectId: str
    slideNumber: int


@router.post("/generate")
async def generate(req: GenerateAudioRequest):
    provider = get_tts_provider(req.voice)

    project_dir = settings.audio_dir / req.projectId
    project_dir.mkdir(parents=True, exist_ok=True)
    output_path = project_dir / f"slide-{req.slideNumber}.wav"

    speech_text = normalize_currency_for_speech(req.text)
    speech_text = await _prepare_speech_text(speech_text, req.voice)
    provider.generate_audio(speech_text, req.voice, str(output_path))
    duration = provider.get_duration(str(output_path))

    return {
        "path": f"/audio/{req.projectId}/slide-{req.slideNumber}.wav",
        "absolutePath": str(output_path),
        "duration": duration,
    }


@router.get("/voices")
def voices():
    return {"voices": [v.to_dict() for v in get_all_available_voices()]}


class PreviewRequest(BaseModel):
    voice: str = "default"


@router.post("/preview")
def preview(req: PreviewRequest):
    provider = get_tts_provider(req.voice)

    safe_voice = re.sub(r"[^a-zA-Z0-9_-]", "_", req.voice)
    preview_dir = settings.audio_dir / "_previews"
    preview_dir.mkdir(parents=True, exist_ok=True)
    output_path = preview_dir / f"{safe_voice}.wav"

    # Deterministic text + voice, so a repeated preview reuses the cached file.
    if not output_path.exists():
        provider.generate_audio(_preview_text_for(req.voice), req.voice, str(output_path))

    duration = provider.get_duration(str(output_path))

    return {
        "path": f"/audio/_previews/{safe_voice}.wav",
        "duration": duration,
    }
