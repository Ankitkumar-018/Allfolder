from collections import defaultdict
from datetime import date

from sqlalchemy.orm import Session as DbSession

from app.repositories.batch_repository import BatchRepository
from app.repositories.correction_repository import CorrectionRepository
from app.repositories.host_repository import HostRepository
from app.repositories.remark_repository import RemarkRepository
from app.repositories.session_repository import SessionRepository
from app.schemas.batch import BatchDetail, BatchSummary
from app.schemas.dashboard import DashboardSummary, RagCounts, TrendPoint
from app.schemas.host import HostBatchSummary, HostSummary
from app.services.rating import rag_for_average


def _rag_distribution_from_row(row: dict) -> dict[str, int]:
    return {"green": int(row["green"]), "amber": int(row["amber"]), "red": int(row["red"])}


def _rounded(row: dict, key: str) -> float:
    value = row[key]
    return round(float(value), 2) if value is not None else 0.0


def all_batch_summaries(db: DbSession) -> list[BatchSummary]:
    """All batches' stats in one aggregate query instead of one query per
    batch -- at ~200 batches the per-batch loop was the dominant cost of
    loading the Batches page (10s+)."""
    batches = BatchRepository(db).list_all()
    stats_by_id = BatchRepository(db).all_stats()

    summaries = []
    for b in batches:
        row = stats_by_id.get(b.id)
        if row is None:
            summaries.append(
                BatchSummary(
                    id=b.id, name=b.name, sessions=0, average=0.0, highest=0.0, lowest=0.0,
                    last_3_average=0.0, status=rag_for_average(0.0),
                    rag_distribution={"green": 0, "amber": 0, "red": 0},
                )
            )
            continue
        average = _rounded(row, "average")
        summaries.append(
            BatchSummary(
                id=b.id,
                name=b.name,
                sessions=int(row["sessions"]),
                average=average,
                highest=float(row["highest"]),
                lowest=float(row["lowest"]),
                last_3_average=_rounded(row, "last_3_average"),
                status=rag_for_average(average),
                rag_distribution=_rag_distribution_from_row(row),
            )
        )
    return summaries


def batch_summary(db: DbSession, batch) -> BatchSummary:
    row = BatchRepository(db).stats_for_batch(batch.id)
    if row is None:
        return BatchSummary(
            id=batch.id, name=batch.name, sessions=0, average=0.0, highest=0.0, lowest=0.0,
            last_3_average=0.0, status=rag_for_average(0.0), rag_distribution={"green": 0, "amber": 0, "red": 0},
        )
    average = _rounded(row, "average")
    return BatchSummary(
        id=batch.id,
        name=batch.name,
        sessions=int(row["sessions"]),
        average=average,
        highest=float(row["highest"]),
        lowest=float(row["lowest"]),
        last_3_average=_rounded(row, "last_3_average"),
        status=rag_for_average(average),
        rag_distribution=_rag_distribution_from_row(row),
    )


def batch_detail(db: DbSession, batch) -> BatchDetail:
    summary = batch_summary(db, batch)
    return BatchDetail(**summary.model_dump(by_alias=False))


def host_summary(db: DbSession, host) -> HostSummary:
    row = HostRepository(db).stats_for_host(host.id)
    if row is None:
        return HostSummary(
            id=host.id, name=host.name, batches=0, sessions=0, average=0.0, highest=0.0, lowest=0.0,
            last_3_average=0.0, rag=rag_for_average(0.0), rag_distribution={"green": 0, "amber": 0, "red": 0},
        )
    average = _rounded(row, "average")
    return HostSummary(
        id=host.id,
        name=host.name,
        batches=int(row["batches"]),
        sessions=int(row["sessions"]),
        average=average,
        highest=float(row["highest"]),
        lowest=float(row["lowest"]),
        last_3_average=_rounded(row, "last_3_average"),
        rag=rag_for_average(average),
        rag_distribution=_rag_distribution_from_row(row),
    )


def host_batch_summaries(db: DbSession) -> list[HostBatchSummary]:
    host_repo = HostRepository(db)
    batch_repo = BatchRepository(db)
    hosts = {h.id: h for h in host_repo.list_all()}
    batches = {b.id: b for b in batch_repo.list_all()}
    stats = host_repo.all_batch_pair_stats()

    rows: list[HostBatchSummary] = []
    for (host_id, batch_id), row in stats.items():
        host, batch = hosts.get(host_id), batches.get(batch_id)
        if host is None or batch is None:
            continue
        average = _rounded(row, "average")
        rows.append(
            HostBatchSummary(
                host_id=host_id,
                host_name=host.name,
                batch_id=batch_id,
                batch_name=batch.name,
                sessions=int(row["sessions"]),
                average=average,
                highest=float(row["highest"]),
                lowest=float(row["lowest"]),
                last_3_average=_rounded(row, "last_3_average"),
                rag=rag_for_average(average),
                rag_distribution=_rag_distribution_from_row(row),
            )
        )
    rows.sort(key=lambda r: r.host_name)
    return rows


def dashboard_summary(db: DbSession) -> DashboardSummary:
    batches = BatchRepository(db).list_all()
    session_repo = SessionRepository(db)
    all_ratings = session_repo.all_ratings()  # list[(date, rating)]

    total_sessions = len(all_ratings)
    average_rating = round(sum(r for _, r in all_ratings) / total_sessions, 2) if total_sessions else 0.0

    today = date.today()
    sessions_this_month = sum(1 for d, _ in all_ratings if d.year == today.year and d.month == today.month)

    rag_counts = {"green": 0, "amber": 0, "red": 0}
    for _, r in all_ratings:
        rag_counts[rag_for_average(r).value] += 1

    # Monthly rating + session trend, chronological.
    by_month: dict[str, list[float]] = defaultdict(list)
    for d, r in all_ratings:
        by_month[d.strftime("%Y-%m")].append(r)
    months = sorted(by_month)
    rating_trend = [TrendPoint(label=m, value=round(sum(by_month[m]) / len(by_month[m]), 2)) for m in months]
    session_trend = [TrendPoint(label=m, value=len(by_month[m])) for m in months]

    batch_summaries_by_id = {s.id: s for s in all_batch_summaries(db)}
    batch_performance = [
        TrendPoint(label=b.name, value=batch_summaries_by_id[b.id].average)
        for b in batches
        if b.id in batch_summaries_by_id
    ]

    recent_sessions = session_repo.recent(limit=10)
    recent_remarks = RemarkRepository(db).recent(limit=10)
    recent_corrections = CorrectionRepository(db).recent(limit=10)

    return DashboardSummary(
        total_batches=len(batches),
        total_sessions=total_sessions,
        average_rating=average_rating,
        sessions_this_month=sessions_this_month,
        rag_counts=RagCounts(**rag_counts),
        rating_trend=rating_trend,
        session_trend=session_trend,
        batch_performance=batch_performance,
        recent_sessions=[
            {
                "id": s.id,
                "batchId": s.batch_id,
                "hostId": s.host_id,
                "sessionDate": s.session_date.isoformat(),
                "rating": s.rating,
            }
            for s in recent_sessions
        ],
        recent_remarks=[
            {"id": r.id, "sessionId": r.session_id, "body": r.body, "createdAt": r.created_at.isoformat()}
            for r in recent_remarks
        ],
        recent_corrections=[
            {
                "id": c.id,
                "sessionId": c.session_id,
                "fieldName": c.field_name,
                "newValue": c.new_value,
                "createdAt": c.created_at.isoformat(),
            }
            for c in recent_corrections
        ],
    )
