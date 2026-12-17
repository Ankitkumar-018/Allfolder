from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DbSession

from app.database.session import get_db
from app.repositories.batch_repository import BatchRepository
from app.schemas.batch import BatchDetail, BatchSummary
from app.schemas.session import SessionRead
from app.services.aggregation import all_batch_summaries, batch_detail
from app.services.cache import cache_get_or_set
from app.services.session_view import to_session_reads_for_batch

router = APIRouter(tags=["batches"])


@router.get("/batches", response_model=list[BatchSummary])
def list_batches(
    rating_min: float | None = None,
    rating_max: float | None = None,
    status_filter: str | None = None,
    db: DbSession = Depends(get_db),
) -> list[BatchSummary]:
    data = cache_get_or_set("batches:summary", lambda: [s.model_dump(mode="json", by_alias=True) for s in all_batch_summaries(db)], ttl=60)
    summaries = [BatchSummary.model_validate(d) for d in data]
    if rating_min is not None:
        summaries = [s for s in summaries if s.average >= rating_min]
    if rating_max is not None:
        summaries = [s for s in summaries if s.average <= rating_max]
    if status_filter is not None:
        summaries = [s for s in summaries if s.status.value == status_filter]
    return summaries


@router.get("/batches/{batch_id}", response_model=BatchDetail)
def get_batch(batch_id: int, db: DbSession = Depends(get_db)) -> BatchDetail:
    batch = BatchRepository(db).get(batch_id)
    if batch is None:
        raise HTTPException(status_code=404, detail="Batch not found")
    data = cache_get_or_set(
        f"batch:{batch_id}:summary",
        lambda: batch_detail(db, batch).model_dump(mode="json", by_alias=True),
    )
    return BatchDetail.model_validate(data)


@router.get("/batches/{batch_id}/sessions", response_model=list[SessionRead])
def get_batch_sessions(
    batch_id: int,
    host_id: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    db: DbSession = Depends(get_db),
) -> list[SessionRead]:
    batch = BatchRepository(db).get(batch_id)
    if batch is None:
        raise HTTPException(status_code=404, detail="Batch not found")

    def loader():
        sessions = BatchRepository(db).sessions_for_batch(batch_id)
        return [s.model_dump(mode="json", by_alias=True) for s in to_session_reads_for_batch(db, sessions)]

    data = cache_get_or_set(f"batch:{batch_id}:sessions", loader)
    sessions = [SessionRead.model_validate(d) for d in data]

    if host_id is not None:
        sessions = [s for s in sessions if s.host_id == host_id]
    if start_date is not None:
        sessions = [s for s in sessions if s.session_date >= start_date]
    if end_date is not None:
        sessions = [s for s in sessions if s.session_date <= end_date]
    return sessions
