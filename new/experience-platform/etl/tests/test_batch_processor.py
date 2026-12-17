from datetime import date

from etl.batch_processor import compute_batch_metrics, rag_status
from etl.validator import RawSessionRow


def _row(**overrides) -> RawSessionRow:
    base = dict(
        batch="BATCH-001",
        host="Asha Rao",
        date=date(2026, 8, 3),
        session_number=1,
        session_name="Session 1",
        duration_minutes=60,
        rating=4.5,
        curriculum_remarks=None,
        experience_remarks=None,
        additional_remarks=None,
    )
    base.update(overrides)
    return RawSessionRow(**base)


def test_rag_thresholds():
    assert rag_status(4.5) == "green"
    assert rag_status(5.0) == "green"
    assert rag_status(4.3) == "amber"
    assert rag_status(4.2) == "amber"
    assert rag_status(4.19) == "red"
    assert rag_status(1.0) == "red"


def test_batch_metrics_basic_math():
    rows = [
        _row(session_number=1, rating=4.0),
        _row(session_number=2, rating=4.5),
        _row(session_number=3, rating=5.0),
    ]
    metrics = compute_batch_metrics(rows)
    b = metrics["BATCH-001"]
    assert b.session_count == 3
    assert b.average_rating == 4.5
    assert b.highest_rating == 5.0
    assert b.lowest_rating == 4.0
    assert b.last_3_average == 4.5
    assert b.rag == "green"


def test_last_3_average_uses_most_recent_by_date_order():
    rows = [
        _row(session_number=1, date=date(2026, 8, 1), rating=1.0),
        _row(session_number=2, date=date(2026, 8, 2), rating=5.0),
        _row(session_number=3, date=date(2026, 8, 3), rating=5.0),
        _row(session_number=4, date=date(2026, 8, 4), rating=5.0),
    ]
    metrics = compute_batch_metrics(rows)
    b = metrics["BATCH-001"]
    # last 3 by date order are the three rating=5.0 rows
    assert b.last_3_average == 5.0


def test_per_host_metrics_grouped_within_batch():
    rows = [
        _row(host="Asha Rao", session_number=1, rating=5.0),
        _row(host="Asha Rao", session_number=2, rating=5.0),
        _row(host="Rohit Mehta", session_number=1, rating=2.0),
    ]
    metrics = compute_batch_metrics(rows)
    hosts_by_name = {h.host: h for h in metrics["BATCH-001"].hosts}
    assert hosts_by_name["Asha Rao"].average_rating == 5.0
    assert hosts_by_name["Asha Rao"].rag == "green"
    assert hosts_by_name["Rohit Mehta"].average_rating == 2.0
    assert hosts_by_name["Rohit Mehta"].rag == "red"


def test_multiple_batches_are_independent():
    rows = [
        _row(batch="BATCH-001", rating=5.0),
        _row(batch="BATCH-002", rating=2.0),
    ]
    metrics = compute_batch_metrics(rows)
    assert metrics["BATCH-001"].rag == "green"
    assert metrics["BATCH-002"].rag == "red"
