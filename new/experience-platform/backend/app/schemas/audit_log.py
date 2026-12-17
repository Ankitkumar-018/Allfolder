from datetime import datetime

from app.schemas.base import CamelModel


class AuditLogRead(CamelModel):
    id: int
    user_id: int | None = None
    user_name: str | None = None
    user_role: str | None = None
    action: str
    entity_type: str
    entity_id: int
    details: dict | None = None
    created_at: datetime


class SystemHealth(CamelModel):
    last_sync_status: str | None = None
    last_sync_started_at: datetime | None = None
    last_sync_finished_at: datetime | None = None
    last_sync_rows_processed: int | None = None
    last_sync_source: str | None = None
