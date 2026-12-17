from app.schemas.base import CamelModel


class RagCounts(CamelModel):
    green: int
    amber: int
    red: int


class TrendPoint(CamelModel):
    label: str
    value: float


class DashboardSummary(CamelModel):
    total_batches: int
    total_sessions: int
    average_rating: float
    sessions_this_month: int
    rag_counts: RagCounts
    rating_trend: list[TrendPoint]
    session_trend: list[TrendPoint]
    batch_performance: list[TrendPoint]
    recent_sessions: list[dict]
    recent_remarks: list[dict]
    recent_corrections: list[dict]
