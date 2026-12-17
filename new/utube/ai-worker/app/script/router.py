from fastapi import APIRouter
from pydantic import BaseModel

from app.llm.factory import get_ai_provider

router = APIRouter(prefix="/script", tags=["script"])


class AnalyzeRequest(BaseModel):
    script: str
    language: str = "hinglish"
    style: str = "youtube"


@router.post("/analyze")
async def analyze(req: AnalyzeRequest):
    provider = get_ai_provider()
    return await provider.analyze_script(req.script, req.language, req.style)


@router.post("/enhance")
async def enhance(req: AnalyzeRequest):
    provider = get_ai_provider()
    enhanced = await provider.enhance_script(req.script, req.language, req.style)
    return {"enhancedScript": enhanced}


class TranslateRequest(BaseModel):
    script: str
    sourceLanguage: str = "hinglish"
    targetLanguage: str = "english"


@router.post("/translate")
async def translate(req: TranslateRequest):
    provider = get_ai_provider()
    translated = await provider.translate_script(req.script, req.sourceLanguage, req.targetLanguage)
    return {"translatedScript": translated}
