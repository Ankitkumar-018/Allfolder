from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session as DbSession

from app.database.session import get_db
from app.models.sync_run import SyncRun
from app.schemas.audit_log import SystemHealth

router = APIRouter(tags=["system-health"])


@router.get("/system-health", response_model=SystemHealth)
def get_system_health(db: DbSession = Depends(get_db)) -> SystemHealth:
    stmt = select(SyncRun).order_by(SyncRun.started_at.desc()).limit(1)
    last_run = db.execute(stmt).scalar_one_or_none()
    if last_run is None:
        return SystemHealth()
    return SystemHealth(
        last_sync_status=last_run.status,
        last_sync_started_at=last_run.started_at,
        last_sync_finished_at=last_run.finished_at,
        last_sync_rows_processed=last_run.rows_processed,
        last_sync_source=last_run.source,
    )
