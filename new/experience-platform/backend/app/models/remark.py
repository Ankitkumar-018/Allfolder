from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

# Matches the three remark columns in the session log UI.
REMARK_TYPES = ["curriculum", "experience", "additional"]


class Remark(Base):
    """User-generated addition to a session. Never touched by the ETL."""

    __tablename__ = "remarks"

    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[int] = mapped_column(ForeignKey("sessions.id"), nullable=False)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    remark_type: Mapped[str] = mapped_column(String(32), nullable=False, default="additional")
    body: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    session: Mapped["Session"] = relationship(back_populates="remarks")
