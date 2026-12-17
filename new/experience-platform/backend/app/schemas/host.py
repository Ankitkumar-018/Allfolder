from datetime import datetime

from app.schemas.base import CamelModel
from app.schemas.common import RagStatus


class HostCreate(CamelModel):
    name: str
    email: str | None = None


class HostRead(CamelModel):
    id: int
    name: str
    email: str | None = None
    created_at: datetime


class HostSummary(CamelModel):
    id: int
    name: str
    batches: int
    sessions: int
    average: float
    highest: float
    lowest: float
    last_3_average: float
    rag: RagStatus
    rag_distribution: dict[str, int]


class HostBatchSummary(CamelModel):
    """One row per (host, batch) pair — the Hosts list shows a host once
    per batch they've worked in, not aggregated across all batches."""

    host_id: int
    host_name: str
    batch_id: int
    batch_name: str
    sessions: int
    average: float
    highest: float
    lowest: float
    last_3_average: float
    rag: RagStatus
    rag_distribution: dict[str, int]
