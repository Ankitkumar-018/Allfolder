from sqlalchemy import select, text
from sqlalchemy.orm import Session as DbSession

from app.models.host import Host
from app.models.session import Session as SessionModel
from app.services.rating import AMBER_THRESHOLD, GREEN_THRESHOLD

# One aggregate query for every (host, batch) pair's stats instead of a
# round trip per pair -- with ~600 hosts across ~200 batches that N+1
# pattern was the dominant cost of loading the Hosts page.
_ALL_HOST_BATCH_STATS_SQL = text(
    """
    WITH ranked AS (
        SELECT host_id, batch_id, rating,
               ROW_NUMBER() OVER (PARTITION BY host_id, batch_id ORDER BY session_date DESC, id DESC) AS rn
        FROM sessions
    )
    SELECT host_id, batch_id,
           COUNT(*) AS sessions,
           AVG(rating) AS average,
           MAX(rating) AS highest,
           MIN(rating) AS lowest,
           AVG(rating) FILTER (WHERE rn <= 3) AS last_3_average,
           COUNT(*) FILTER (WHERE rating >= :green) AS green,
           COUNT(*) FILTER (WHERE rating >= :amber AND rating < :green) AS amber,
           COUNT(*) FILTER (WHERE rating < :amber) AS red
    FROM ranked
    GROUP BY host_id, batch_id
    """
)


class HostRepository:
    def __init__(self, db: DbSession):
        self.db = db

    def list_all(self) -> list[Host]:
        return list(self.db.execute(select(Host).order_by(Host.name)).scalars().all())

    def get(self, host_id: int) -> Host | None:
        return self.db.get(Host, host_id)

    def get_by_name(self, name: str) -> Host | None:
        return self.db.execute(select(Host).where(Host.name == name)).scalar_one_or_none()

    def create(self, host: Host) -> Host:
        self.db.add(host)
        self.db.commit()
        self.db.refresh(host)
        return host

    def sessions_for_host(self, host_id: int) -> list[SessionModel]:
        stmt = select(SessionModel).where(SessionModel.host_id == host_id).order_by(SessionModel.session_date)
        return list(self.db.execute(stmt).scalars().all())

    def sessions_for_host_in_batch(self, host_id: int, batch_id: int) -> list[SessionModel]:
        stmt = (
            select(SessionModel)
            .where(SessionModel.host_id == host_id, SessionModel.batch_id == batch_id)
            .order_by(SessionModel.session_date)
        )
        return list(self.db.execute(stmt).scalars().all())

    def host_batch_pairs(self) -> list[tuple[int, int]]:
        """Distinct (host_id, batch_id) pairs that have at least one session —
        the Hosts list shows one row per pair, per the design."""
        stmt = select(SessionModel.host_id, SessionModel.batch_id).distinct()
        return list(self.db.execute(stmt).all())

    def all_batch_pair_stats(self) -> dict[tuple[int, int], dict]:
        rows = (
            self.db.execute(_ALL_HOST_BATCH_STATS_SQL, {"green": GREEN_THRESHOLD, "amber": AMBER_THRESHOLD})
            .mappings()
            .all()
        )
        return {(row["host_id"], row["batch_id"]): dict(row) for row in rows}

    def stats_for_host(self, host_id: int) -> dict | None:
        stmt = text(
            """
            WITH ranked AS (
                SELECT batch_id, rating,
                       ROW_NUMBER() OVER (ORDER BY session_date DESC, id DESC) AS rn
                FROM sessions WHERE host_id = :host_id
            )
            SELECT COUNT(*) AS sessions,
                   COUNT(DISTINCT batch_id) AS batches,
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
            stmt, {"host_id": host_id, "green": GREEN_THRESHOLD, "amber": AMBER_THRESHOLD}
        ).mappings().first()
        if row is None or row["sessions"] == 0:
            return None
        return dict(row)
