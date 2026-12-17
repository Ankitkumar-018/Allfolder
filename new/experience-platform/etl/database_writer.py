from __future__ import annotations

import logging
import sys
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import create_engine, insert, select
from sqlalchemy.orm import Session as OrmSession
from sqlalchemy.orm import sessionmaker

from etl.batch_processor import BatchMetrics
from etl.config import settings
from etl.transformer import _content_hash  # noqa: F401 (re-exported for tests)
from etl.validator import RawSessionRow

logger = logging.getLogger(__name__)

# The ETL reuses the backend's ORM models rather than redefining the schema
# -- it's the same database, and the backend agent owns migrations. This
# repo has no installed package boundary between etl/ and backend/, so we
# add backend/ to sys.path to import them directly.
_BACKEND_ROOT = Path(__file__).resolve().parent.parent / "backend"
if str(_BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(_BACKEND_ROOT))

try:
    from app.models.batch import Batch  # type: ignore
    from app.models.host import Host  # type: ignore
    from app.models.session import Session as SessionModel  # type: ignore
    from app.models.sync_run import SyncRun  # type: ignore

    _HAS_ORM_MODELS = True
except ImportError:  # pragma: no cover - only if backend/app/models isn't ready yet
    logger.warning("backend/app/models not importable; database_writer will no-op ORM writes.")
    _HAS_ORM_MODELS = False


def get_session_factory() -> sessionmaker:
    engine = create_engine(settings.database_url, pool_pre_ping=True)
    return sessionmaker(bind=engine)


def upsert_batches_and_sessions(
    db: OrmSession,
    rows_with_hash: list[tuple[RawSessionRow, str]],
    batch_metrics: dict[str, BatchMetrics],
) -> int:
    """Upsert batches, hosts, and sessions. Idempotent: a session row is only
    written/updated when its content hash differs from what's stored, so an
    unchanged sheet produces zero writes on a re-run. Never touches remarks,
    corrections, or audit_logs (docs/database-design.md's separation
    principle) -- those are user-generated and out of ETL scope entirely.

    Batched deliberately: one row-at-a-time round trip per session is fine
    against a local Postgres but is minutes-to-hours slow against a remote
    DB with real network latency (e.g. Neon) at sheet scale (tens of
    thousands of rows) -- so batches/hosts/sessions are each looked up with
    a single query and written with a single bulk insert/update pass.
    """
    if not _HAS_ORM_MODELS:
        logger.warning("Skipping database write: ORM models unavailable.")
        return 0

    written = 0

    # Batches: one SELECT for all, one bulk INSERT for whatever's missing.
    batch_names = list(batch_metrics.keys())
    batch_cache: dict[str, Batch] = {
        b.name: b for b in db.scalars(select(Batch).where(Batch.name.in_(batch_names))).all()
    }
    missing_batches = [n for n in batch_names if n not in batch_cache]
    if missing_batches:
        db.execute(insert(Batch), [{"name": n} for n in missing_batches])
        db.flush()
        for b in db.scalars(select(Batch).where(Batch.name.in_(missing_batches))).all():
            batch_cache[b.name] = b

    # Hosts: same pattern, plus backfilling email on existing hosts that
    # don't have one yet.
    host_emails = {row.host: row.host_email for row, _ in rows_with_hash if row.host_email}
    all_host_names = sorted({row.host for row, _ in rows_with_hash})
    existing_hosts = db.scalars(select(Host).where(Host.name.in_(all_host_names))).all()
    host_cache: dict[str, Host] = {h.name: h for h in existing_hosts}
    for h in existing_hosts:
        if not h.email and host_emails.get(h.name):
            h.email = host_emails[h.name]
    missing_hosts = [n for n in all_host_names if n not in host_cache]
    if missing_hosts:
        db.execute(insert(Host), [{"name": n, "email": host_emails.get(n)} for n in missing_hosts])
        db.flush()
        for h in db.scalars(select(Host).where(Host.name.in_(missing_hosts))).all():
            host_cache[h.name] = h

    # Sessions: one SELECT covering every session in these batches, then
    # in-memory diffing against content hash decides insert vs update vs skip.
    batch_ids = [b.id for b in batch_cache.values()]
    existing_by_key = {
        (s.batch_id, s.host_id, s.session_date, s.session_number): s
        for s in db.scalars(select(SessionModel).where(SessionModel.batch_id.in_(batch_ids))).all()
    }

    to_insert: list[dict] = []
    for row, content_hash in rows_with_hash:
        batch = batch_cache[row.batch]
        host = host_cache[row.host]
        key = (batch.id, host.id, row.date, row.session_number)
        existing = existing_by_key.get(key)

        if existing is not None and existing.source_row_hash == content_hash:
            continue  # unchanged since last sync -- skip

        if existing is not None:
            existing.session_name = row.session_name
            existing.duration_minutes = row.duration_minutes
            existing.rating = row.rating
            existing.curriculum_remarks = row.curriculum_remarks
            existing.experience_remarks = row.experience_remarks
            existing.additional_remarks = row.additional_remarks
            existing.source_row_hash = content_hash
        else:
            to_insert.append(
                {
                    "batch_id": batch.id,
                    "host_id": host.id,
                    "session_date": row.date,
                    "session_number": row.session_number,
                    "session_name": row.session_name,
                    "duration_minutes": row.duration_minutes,
                    "rating": row.rating,
                    "curriculum_remarks": row.curriculum_remarks,
                    "experience_remarks": row.experience_remarks,
                    "additional_remarks": row.additional_remarks,
                    "source_row_hash": content_hash,
                }
            )
        written += 1

    if to_insert:
        db.execute(insert(SessionModel), to_insert)

    db.commit()
    return written


def record_sync_run(db: OrmSession, *, status: str, rows_processed: int, source: str, started_at: datetime) -> None:
    if not _HAS_ORM_MODELS:
        logger.warning("Skipping sync_runs write: ORM models unavailable.")
        return
    db.add(
        SyncRun(
            started_at=started_at,
            finished_at=datetime.now(timezone.utc),
            status=status,
            rows_processed=rows_processed,
            source=source,
        )
    )
    db.commit()
