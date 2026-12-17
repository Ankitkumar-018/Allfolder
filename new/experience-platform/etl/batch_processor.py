from __future__ import annotations

from collections import defaultdict
from dataclasses import dataclass, field

from etl.validator import RawSessionRow

# RAG thresholds. Must match backend/app/services/rating.py and
# frontend/src/components/RatingBadge.tsx -- all three independently encode
# this same rule since it's cheap and avoids a network round-trip in the UI.
GREEN_THRESHOLD = 4.5
AMBER_THRESHOLD = 4.2


def rag_status(average_rating: float) -> str:
    if average_rating >= GREEN_THRESHOLD:
        return "green"
    if average_rating >= AMBER_THRESHOLD:
        return "amber"
    return "red"


@dataclass
class HostMetrics:
    host: str
    session_count: int
    average_rating: float
    highest_rating: float
    lowest_rating: float
    last_3_average: float
    rag: str


@dataclass
class BatchMetrics:
    batch: str
    session_count: int
    average_rating: float
    highest_rating: float
    lowest_rating: float
    last_3_average: float
    rag: str
    hosts: list[HostMetrics] = field(default_factory=list)


def _metrics_for(ratings_in_order: list[float]) -> tuple[float, float, float, float, str]:
    avg = sum(ratings_in_order) / len(ratings_in_order)
    last_3 = ratings_in_order[-3:]
    last_3_avg = sum(last_3) / len(last_3)
    return avg, max(ratings_in_order), min(ratings_in_order), last_3_avg, rag_status(avg)


def compute_batch_metrics(rows: list[RawSessionRow]) -> dict[str, BatchMetrics]:
    """Group validated/cleaned rows by batch (and host within batch) and
    compute the metrics doc section 5-8 displays (average/highest/lowest/
    last-3 average/RAG status).
    """
    by_batch: dict[str, list[RawSessionRow]] = defaultdict(list)
    for row in rows:
        by_batch[row.batch].append(row)

    results: dict[str, BatchMetrics] = {}
    for batch_name, batch_rows in by_batch.items():
        batch_rows_sorted = sorted(batch_rows, key=lambda r: (r.date, r.session_number))
        ratings = [r.rating for r in batch_rows_sorted]
        avg, high, low, last3, rag = _metrics_for(ratings)

        by_host: dict[str, list[RawSessionRow]] = defaultdict(list)
        for row in batch_rows_sorted:
            by_host[row.host].append(row)

        host_metrics = []
        for host_name, host_rows in by_host.items():
            host_rows_sorted = sorted(host_rows, key=lambda r: (r.date, r.session_number))
            h_ratings = [r.rating for r in host_rows_sorted]
            h_avg, h_high, h_low, h_last3, h_rag = _metrics_for(h_ratings)
            host_metrics.append(
                HostMetrics(
                    host=host_name,
                    session_count=len(host_rows_sorted),
                    average_rating=round(h_avg, 2),
                    highest_rating=h_high,
                    lowest_rating=h_low,
                    last_3_average=round(h_last3, 2),
                    rag=h_rag,
                )
            )

        results[batch_name] = BatchMetrics(
            batch=batch_name,
            session_count=len(batch_rows_sorted),
            average_rating=round(avg, 2),
            highest_rating=high,
            lowest_rating=low,
            last_3_average=round(last3, 2),
            rag=rag,
            hosts=host_metrics,
        )

    return results
