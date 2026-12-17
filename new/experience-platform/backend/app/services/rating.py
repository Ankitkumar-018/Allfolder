from app.schemas.common import RagStatus

# Thresholds, applied to an average rating on a 1-5 scale:
#   >= 4.5 -> green, >= 4.2 -> amber, else -> red.
# Org convention: 4.50-5.00 green, 4.20-4.49 amber, 0-4.19 red. Centralized
# here so the ETL (etl/batch_processor.py) and frontend (RatingBadge,
# mock data) mirror the same thresholds.
GREEN_THRESHOLD = 4.5
AMBER_THRESHOLD = 4.2


def rag_for_average(average: float) -> RagStatus:
    if average >= GREEN_THRESHOLD:
        return RagStatus.green
    if average >= AMBER_THRESHOLD:
        return RagStatus.amber
    return RagStatus.red


def compute_rating_stats(ratings: list[float]) -> dict:
    if not ratings:
        return {"average": 0.0, "highest": 0.0, "lowest": 0.0, "last_3_average": 0.0}
    average = sum(ratings) / len(ratings)
    last_3 = ratings[-3:]
    return {
        "average": round(average, 2),
        "highest": max(ratings),
        "lowest": min(ratings),
        "last_3_average": round(sum(last_3) / len(last_3), 2),
    }
