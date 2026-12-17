from datetime import date, datetime

from app.schemas.base import CamelModel
from app.schemas.common import RagStatus


class BatchCreate(CamelModel):
    name: str
    start_date: date | None = None
    end_date: date | None = None


class BatchRead(CamelModel):
    id: int
    name: str
    start_date: date | None = None
    end_date: date | None = None
    created_at: datetime


class BatchSummary(CamelModel):
    id: int
    name: str
    sessions: int
    average: float
    highest: float
    lowest: float
    last_3_average: float
    status: RagStatus
    rag_distribution: dict[str, int]


class BatchDetail(BatchSummary):
    pass
