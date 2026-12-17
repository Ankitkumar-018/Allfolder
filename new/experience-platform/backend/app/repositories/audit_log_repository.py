from sqlalchemy import select
from sqlalchemy.orm import Session as DbSession

from app.models.audit_log import AuditLog


class AuditLogRepository:
    def __init__(self, db: DbSession):
        self.db = db

    def list_all(self, limit: int = 100) -> list[AuditLog]:
        stmt = select(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit)
        return list(self.db.execute(stmt).scalars().all())

    def create(
        self,
        *,
        user_id: int | None,
        action: str,
        entity_type: str,
        entity_id: int,
        details: dict | None = None,
    ) -> AuditLog:
        log = AuditLog(
            user_id=user_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            details=details,
        )
        self.db.add(log)
        self.db.commit()
        self.db.refresh(log)
        return log
