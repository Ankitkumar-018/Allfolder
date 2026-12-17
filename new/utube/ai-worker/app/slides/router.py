from fastapi import APIRouter
from pydantic import BaseModel

from app.llm.factory import get_ai_provider

router = APIRouter(prefix="/slides", tags=["slides"])


class SlidePlanRequest(BaseModel):
    script: str
    language: str = "hinglish"
    style: str = "youtube"


class VisualPlanRequest(BaseModel):
    slide: dict


class RegenerateSlideRequest(BaseModel):
    narration: str
    language: str = "hinglish"
    style: str = "youtube"
    title: str = ""


@router.post("/plan")
async def plan(req: SlidePlanRequest):
    provider = get_ai_provider()
    return await provider.generate_slide_plan(req.script, req.language, req.style)


@router.post("/visual-plan")
async def visual_plan(req: VisualPlanRequest):
    provider = get_ai_provider()
    actions = await provider.generate_visual_plan(req.slide)
    return {"actions": actions}


@router.post("/regenerate-one")
async def regenerate_one(req: RegenerateSlideRequest):
    provider = get_ai_provider()
    return await provider.regenerate_slide(req.narration, req.language, req.style, req.title)
