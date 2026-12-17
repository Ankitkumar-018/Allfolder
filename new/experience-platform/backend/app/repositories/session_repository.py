from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session as DbSession

from app.models.session import Session as SessionModel


class SessionRepository:
    def __init__(self, db: DbSession):
        self.db = db

    def get(self, session_id: int) -> SessionModel | None:
        return self.db.get(SessionModel, session_id)

    def create(self, session: SessionModel) -> SessionModel:
        self.db.add(session)
        self.db.commit()
        self.db.refresh(session)
        return session

    def list_filtered(
        self,
        batch_id: int | None = None,
        host_id: int | None = None,
        min_rating: float | None = None,
        max_rating: float | None = None,
        start_date: date | None = None,
        end_date: date | None = None,
    ) -> list[SessionModel]:
        stmt = select(SessionModel)
        if batch_id is not None:
            stmt = stmt.where(SessionModel.batch_id == batch_id)
        if host_id is not None:
            stmt = stmt.where(SessionModel.host_id == host_id)
        if min_rating is not None:
            stmt = stmt.where(SessionModel.rating >= min_rating)
        if max_rating is not None:
            stmt = stmt.where(SessionModel.rating <= max_rating)
        if start_date is not None:
            stmt = stmt.where(SessionModel.session_date >= start_date)
        if end_date is not None:
            stmt = stmt.where(SessionModel.session_date <= end_date)
        stmt = stmt.order_by(SessionModel.session_date.desc())
        return list(self.db.execute(stmt).scalars().all())

    def recent(self, limit: int = 10) -> list[SessionModel]:
        stmt = select(SessionModel).order_by(SessionModel.session_date.desc()).limit(limit)
        return list(self.db.execute(stmt).scalars().all())

    def all_ratings(self) -> list[tuple[date, float]]:
        stmt = select(SessionModel.session_date, SessionModel.rating).order_by(SessionModel.session_date)
        return list(self.db.execute(stmt).all())
