from datetime import date, datetime, timezone

from sqlalchemy import Date, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class Session(Base):
    """Master session data, sourced from the ETL (Google Sheet -> Postgres).

    Deliberately holds only sheet-sourced fields. User-generated additions
    live in Remark/Correction so a daily ETL re-sync of this table never
    touches anything a human added (see docs/database-design.md).
    """

    __tablename__ = "sessions"

    id: Mapped[int] = mapped_column(primary_key=True)
    batch_id: Mapped[int] = mapped_column(ForeignKey("batches.id"), nullable=False)
    host_id: Mapped[int] = mapped_column(ForeignKey("hosts.id"), nullable=False)
    session_date: Mapped[date] = mapped_column(Date, nullable=False)
    session_number: Mapped[int] = mapped_column(Integer, nullable=False)
    session_name: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    duration_minutes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    rating: Mapped[float] = mapped_column(Float, nullable=False)
    curriculum_remarks: Mapped[str | None] = mapped_column(Text, nullable=True)
    experience_remarks: Mapped[str | None] = mapped_column(Text, nullable=True)
    additional_remarks: Mapped[str | None] = mapped_column(Text, nullable=True)
    source_row_hash: Mapped[str | None] = mapped_column(String(64), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc)
    )

    batch: Mapped["Batch"] = relationship(back_populates="sessions")
    host: Mapped["Host"] = relationship(back_populates="sessions")
    remarks: Mapped[list["Remark"]] = relationship(back_populates="session")
    corrections: Mapped[list["Correction"]] = relationship(back_populates="session")
