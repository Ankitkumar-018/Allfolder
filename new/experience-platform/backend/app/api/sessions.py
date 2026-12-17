from fastapi import APIRouter, Depends, HTTPException

from app.auth.dependencies import CurrentUser
from app.auth.rbac import require_contributor
from app.database.session import get_db
from app.models.correction import Correction
from app.models.remark import REMARK_TYPES, Remark
from app.repositories.audit_log_repository import AuditLogRepository
from app.repositories.batch_repository import BatchRepository
from app.repositories.correction_repository import CorrectionRepository
from app.repositories.host_repository import HostRepository
from app.repositories.remark_repository import RemarkRepository
from app.repositories.session_repository import SessionRepository
from app.schemas.session import (
    CorrectionCreate,
    CorrectionRead,
    RemarkCreate,
    RemarkRead,
    SessionRead,
)
from app.services.cache import cache_invalidate
from app.services.session_view import to_session_read
from sqlalchemy.orm import Session as DbSession

router = APIRouter(tags=["sessions"])


@router.get("/sessions/{session_id}", response_model=SessionRead)
def get_session(session_id: int, db: DbSession = Depends(get_db)) -> SessionRead:
    session = SessionRepository(db).get(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    host = HostRepository(db).get(session.host_id)
    batch = BatchRepository(db).get(session.batch_id)
    return to_session_read(db, session, host_name=host.name if host else None, batch_name=batch.name if batch else None)


@router.get("/sessions/{session_id}/remarks", response_model=list[RemarkRead])
def list_remarks(session_id: int, db: DbSession = Depends(get_db)) -> list[RemarkRead]:
    return [RemarkRead.model_validate(r) for r in RemarkRepository(db).list_for_session(session_id)]


@router.post("/sessions/{session_id}/remarks", response_model=RemarkRead, status_code=201)
def create_remark(
    session_id: int,
    payload: RemarkCreate,
    db: DbSession = Depends(get_db),
    user: CurrentUser = Depends(require_contributor),
) -> RemarkRead:
    session = SessionRepository(db).get(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    if payload.remark_type not in REMARK_TYPES:
        raise HTTPException(status_code=400, detail=f"remarkType must be one of {REMARK_TYPES}")

    remark = Remark(
        session_id=session_id,
        user_id=user.user_id or 0,
        remark_type=payload.remark_type,
        body=payload.body,
    )
    remark = RemarkRepository(db).create(remark)

    batch = BatchRepository(db).get(session.batch_id)
    AuditLogRepository(db).create(
        user_id=user.user_id,
        action="create_remark",
        entity_type="session",
        entity_id=session_id,
        details={
            "remark_id": remark.id,
            "remark_type": payload.remark_type,
            "old": None,
            "new": payload.body,
            "session_name": session.session_name,
            "batch_name": batch.name if batch else None,
        },
    )
    cache_invalidate(f"batch:{session.batch_id}:sessions", f"host:{session.host_id}:sessions", "dashboard:summary")

    return RemarkRead.model_validate(remark)


@router.get("/sessions/{session_id}/corrections", response_model=list[CorrectionRead])
def list_corrections(session_id: int, db: DbSession = Depends(get_db)) -> list[CorrectionRead]:
    return [CorrectionRead.model_validate(c) for c in CorrectionRepository(db).list_for_session(session_id)]


@router.post("/sessions/{session_id}/corrections", response_model=CorrectionRead, status_code=201)
def create_correction(
    session_id: int,
    payload: CorrectionCreate,
    db: DbSession = Depends(get_db),
    user: CurrentUser = Depends(require_contributor),
) -> CorrectionRead:
    session = SessionRepository(db).get(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")

    old_value = getattr(session, payload.field_name, None)
    correction = Correction(
        session_id=session_id,
        user_id=user.user_id or 0,
        field_name=payload.field_name,
        old_value=str(old_value) if old_value is not None else None,
        new_value=payload.new_value,
        reason=payload.reason,
    )
    correction = CorrectionRepository(db).create(correction)

    # Apply the correction to the master record so reads reflect it,
    # while the Correction row preserves the audit trail (old + new).
    if hasattr(session, payload.field_name):
        setattr(session, payload.field_name, payload.new_value)
        db.commit()

    batch = BatchRepository(db).get(session.batch_id)
    AuditLogRepository(db).create(
        user_id=user.user_id,
        action="create_correction",
        entity_type="session",
        entity_id=session_id,
        details={
            "field": payload.field_name,
            "old": old_value,
            "new": payload.new_value,
            "session_name": session.session_name,
            "batch_name": batch.name if batch else None,
        },
    )
    cache_invalidate(
        f"batch:{session.batch_id}:sessions",
        f"batch:{session.batch_id}:summary",
        f"host:{session.host_id}:sessions",
        f"host:{session.host_id}:summary",
        "batches:summary",
        "hosts:summary",
        "dashboard:summary",
    )

    return CorrectionRead.model_validate(correction)
