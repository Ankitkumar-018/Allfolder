from fastapi import FastAPI

from app.script.router import router as script_router
from app.slides.router import router as slides_router
from app.tts.router import router as tts_router

app = FastAPI(title="AI Presentation Generator - AI Worker")

app.include_router(script_router)
app.include_router(slides_router)
app.include_router(tts_router)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}
