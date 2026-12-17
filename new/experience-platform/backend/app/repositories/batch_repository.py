from sqlalchemy import select, text
from sqlalchemy.orm import Session as DbSession

from app.models.batch import Batch
from app.models.session import Session as SessionModel
from app.services.rating import AMBER_THRESHOLD, GREEN_THRESHOLD

# One aggregate query for every batch's stats (count/avg/high/low/last-3-avg/
# RAG counts) instead of a per-batch round trip -- at ~200 batches that N+1
# pattern alone was taking 10-20s. `rn` ranks each batch's own sessions
# newest-first so `rn <= 3` isolates the last-3 average per batch.
_ALL_BATCH_STATS_SQL = text(
    """
    WITH ranked AS (
        SELECT batch_id, rating,
               ROW_NUMBER() OVER (PARTITION BY batch_id ORDER BY session_date DESC, id DESC) AS rn
        FROM sessions
    )
    SELECT batch_id,
           COUNT(*) AS sessions,
           AVG(rating) AS average,
           MAX(rating) AS highest,
           MIN(rating) AS lowest,
           AVG(rating) FILTER (WHERE rn <= 3) AS last_3_average,
           COUNT(*) FILTER (WHERE rating >= :green) AS green,
           COUNT(*) FILTER (WHERE rating >= :amber AND rating < :green) AS amber,
           COUNT(*) FILTER (WHERE rating < :amber) AS red
    FROM ranked
    GROUP BY batch_id
    """
)


class BatchRepository:
    def __init__(self, db: DbSession):
        self.db = db

    def list_all(self) -> list[Batch]:
        return list(self.db.execute(select(Batch).order_by(Batch.name)).scalars().all())

    def get(self, batch_id: int) -> Batch | None:
        return self.db.get(Batch, batch_id)

    def get_by_name(self, name: str) -> Batch | None:
        return self.db.execute(select(Batch).where(Batch.name == name)).scalar_one_or_none()

    def create(self, batch: Batch) -> Batch:
        self.db.add(batch)
        self.db.commit()
        self.db.refresh(batch)
        return batch

    def sessions_for_batch(self, batch_id: int) -> list[SessionModel]:
        stmt = select(SessionModel).where(SessionModel.batch_id == batch_id).order_by(SessionModel.session_date)
        return list(self.db.execute(stmt).scalars().all())

    def ratings_for_batch(self, batch_id: int) -> list[float]:
        return [s.rating for s in self.sessions_for_batch(batch_id)]

    def all_stats(self) -> dict[int, dict]:
        rows = self.db.execute(_ALL_BATCH_STATS_SQL, {"green": GREEN_THRESHOLD, "amber": AMBER_THRESHOLD}).mappings().all()
        return {row["batch_id"]: dict(row) for row in rows}

    def stats_for_batch(self, batch_id: int) -> dict | None:
        stmt = text(
            """
            WITH ranked AS (
                SELECT rating,
                       ROW_NUMBER() OVER (ORDER BY session_date DESC, id DESC) AS rn
                FROM sessions WHERE batch_id = :batch_id
            )
            SELECT COUNT(*) AS sessions,
                   AVG(rating) AS average,
                   MAX(rating) AS highest,
                   MIN(rating) AS lowest,
                   AVG(rating) FILTER (WHERE rn <= 3) AS last_3_average,
                   COUNT(*) FILTER (WHERE rating >= :green) AS green,
                   COUNT(*) FILTER (WHERE rating >= :amber AND rating < :green) AS amber,
                   COUNT(*) FILTER (WHERE rating < :amber) AS red
            FROM ranked
            """
        )
        row = self.db.execute(
            stmt, {"batch_id": batch_id, "green": GREEN_THRESHOLD, "amber": AMBER_THRESHOLD}
        ).mappings().first()
        if row is None or row["sessions"] == 0:
            return None
        return dict(row)
