from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth, batches, dashboard, history, hosts, sessions, system_health, users
from app.config import settings

app = FastAPI(title="Experience Platform API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")
app.include_router(batches.router, prefix="/api")
app.include_router(hosts.router, prefix="/api")
app.include_router(sessions.router, prefix="/api")
app.include_router(history.router, prefix="/api")
app.include_router(system_health.router, prefix="/api")
app.include_router(users.router, prefix="/api")


@app.get("/")
def root() -> dict:
    return {"status": "ok", "service": "experience-platform-api"}
