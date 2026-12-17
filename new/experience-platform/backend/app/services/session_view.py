from app.models.remark import Remark
from app.repositories.host_repository import HostRepository
from app.repositories.remark_repository import RemarkRepository
from app.schemas.session import SessionRead


def _merged_remark(session, remark_type: str, remarks_by_type: dict[str, Remark]) -> str | None:
    """The inline "Add a remark" columns show the latest user-added Remark
    of that type, falling back to the ETL-sourced master text if no one has
    added one yet."""
    remark = remarks_by_type.get(remark_type)
    if remark is not None:
        return remark.body
    return getattr(session, f"{remark_type}_remarks", None)


def to_session_read(
    db,
    s,
    host_name: str | None = None,
    batch_name: str | None = None,
    remarks_by_type: dict[str, Remark] | None = None,
) -> SessionRead:
    if remarks_by_type is None:
        remarks_by_type = {
            r.remark_type: r
            for r in sorted(RemarkRepository(db).list_for_session(s.id), key=lambda r: r.created_at)
        }
    return SessionRead(
        id=s.id,
        batch_id=s.batch_id,
        batch_name=batch_name,
        host_id=s.host_id,
        host_name=host_name,
        session_date=s.session_date,
        session_number=s.session_number,
        session_name=s.session_name,
        duration_minutes=s.duration_minutes,
        rating=s.rating,
        curriculum_remarks=_merged_remark(s, "curriculum", remarks_by_type),
        experience_remarks=_merged_remark(s, "experience", remarks_by_type),
        additional_remarks=_merged_remark(s, "additional", remarks_by_type),
        created_at=s.created_at,
        updated_at=s.updated_at,
    )


def to_session_reads_for_batch(db, sessions) -> list[SessionRead]:
    """Batches sessions may belong to a single batch or span several (e.g.
    a host's sessions) — batch name is resolved per-session either way."""
    from app.repositories.batch_repository import BatchRepository

    host_repo = HostRepository(db)
    batch_repo = BatchRepository(db)
    remark_repo = RemarkRepository(db)
    latest = remark_repo.latest_by_type_for_sessions([s.id for s in sessions])
    batches = {b.id: b for b in batch_repo.list_all()}
    results = []
    for s in sessions:
        host = host_repo.get(s.host_id)
        batch = batches.get(s.batch_id)
        by_type = {t: r for (sid, t), r in latest.items() if sid == s.id}
        results.append(
            to_session_read(
                db,
                s,
                host_name=host.name if host else None,
                batch_name=batch.name if batch else None,
                remarks_by_type=by_type,
            )
        )
    return results
