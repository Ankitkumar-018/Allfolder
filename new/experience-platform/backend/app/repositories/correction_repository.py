from sqlalchemy import select
from sqlalchemy.orm import Session as DbSession

from app.models.correction import Correction


class CorrectionRepository:
    def __init__(self, db: DbSession):
        self.db = db

    def list_for_session(self, session_id: int) -> list[Correction]:
        stmt = select(Correction).where(Correction.session_id == session_id).order_by(Correction.created_at.desc())
        return list(self.db.execute(stmt).scalars().all())

    def list_all(self, limit: int = 100) -> list[Correction]:
        stmt = select(Correction).order_by(Correction.created_at.desc()).limit(limit)
        return list(self.db.execute(stmt).scalars().all())

    def recent(self, limit: int = 10) -> list[Correction]:
        return self.list_all(limit=limit)

    def create(self, correction: Correction) -> Correction:
        self.db.add(correction)
        self.db.commit()
        self.db.refresh(correction)
        return correction
