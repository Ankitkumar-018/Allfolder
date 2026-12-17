from sqlalchemy import select
from sqlalchemy.orm import Session as DbSession

from app.models.remark import Remark


class RemarkRepository:
    def __init__(self, db: DbSession):
        self.db = db

    def list_for_session(self, session_id: int) -> list[Remark]:
        stmt = select(Remark).where(Remark.session_id == session_id).order_by(Remark.created_at.desc())
        return list(self.db.execute(stmt).scalars().all())

    def latest_by_type_for_sessions(self, session_ids: list[int]) -> dict[tuple[int, str], Remark]:
        """Maps (session_id, remark_type) -> most recent Remark, for the
        inline per-column remark display in the session log."""
        if not session_ids:
            return {}
        stmt = (
            select(Remark)
            .where(Remark.session_id.in_(session_ids))
            .order_by(Remark.created_at.asc())
        )
        latest: dict[tuple[int, str], Remark] = {}
        for r in self.db.execute(stmt).scalars().all():
            latest[(r.session_id, r.remark_type)] = r
        return latest

    def recent(self, limit: int = 10) -> list[Remark]:
        stmt = select(Remark).order_by(Remark.created_at.desc()).limit(limit)
        return list(self.db.execute(stmt).scalars().all())

    def create(self, remark: Remark) -> Remark:
        self.db.add(remark)
        self.db.commit()
        self.db.refresh(remark)
        return remark
