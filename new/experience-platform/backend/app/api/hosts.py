from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DbSession

from app.database.session import get_db
from app.repositories.host_repository import HostRepository
from app.schemas.host import HostBatchSummary, HostSummary
from app.schemas.session import SessionRead
from app.services.aggregation import host_batch_summaries, host_summary
from app.services.cache import cache_get_or_set
from app.services.session_view import to_session_reads_for_batch

router = APIRouter(tags=["hosts"])


@router.get("/hosts", response_model=list[HostBatchSummary])
def list_hosts(db: DbSession = Depends(get_db)) -> list[HostBatchSummary]:
    def loader():
        return [row.model_dump(mode="json", by_alias=True) for row in host_batch_summaries(db)]

    data = cache_get_or_set("hosts:summary", loader)
    return [HostBatchSummary.model_validate(d) for d in data]


@router.get("/hosts/{host_id}", response_model=HostSummary)
def get_host(host_id: int, db: DbSession = Depends(get_db)) -> HostSummary:
    host = HostRepository(db).get(host_id)
    if host is None:
        raise HTTPException(status_code=404, detail="Host not found")
    data = cache_get_or_set(
        f"host:{host_id}:summary",
        lambda: host_summary(db, host).model_dump(mode="json", by_alias=True),
    )
    return HostSummary.model_validate(data)


@router.get("/hosts/{host_id}/sessions", response_model=list[SessionRead])
def get_host_sessions(host_id: int, db: DbSession = Depends(get_db)) -> list[SessionRead]:
    host = HostRepository(db).get(host_id)
    if host is None:
        raise HTTPException(status_code=404, detail="Host not found")

    def loader():
        sessions = HostRepository(db).sessions_for_host(host_id)
        return [s.model_dump(mode="json", by_alias=True) for s in to_session_reads_for_batch(db, sessions)]

    data = cache_get_or_set(f"host:{host_id}:sessions", loader)
    return [SessionRead.model_validate(d) for d in data]
