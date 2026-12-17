from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session as DbSession

from app.database.session import get_db
from app.repositories.audit_log_repository import AuditLogRepository
from app.repositories.user_repository import UserRepository
from app.schemas.audit_log import AuditLogRead

router = APIRouter(tags=["history"])


@router.get("/history", response_model=list[AuditLogRead])
def get_history(limit: int = 100, db: DbSession = Depends(get_db)) -> list[AuditLogRead]:
    user_repo = UserRepository(db)
    logs = AuditLogRepository(db).list_all(limit=limit)
    results = []
    for log in logs:
        user = user_repo.get(log.user_id) if log.user_id else None
        results.append(
            AuditLogRead(
                id=log.id,
                user_id=log.user_id,
                user_name=user.name if user else None,
                user_role=user_repo.role_name(user) if user else None,
                action=log.action,
                entity_type=log.entity_type,
                entity_id=log.entity_id,
                details=log.details,
                created_at=log.created_at,
            )
        )
    return results
