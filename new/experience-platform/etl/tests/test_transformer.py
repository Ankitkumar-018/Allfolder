from datetime import date

from etl.transformer import _content_hash, clean_and_dedupe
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
        curriculum_remarks="Good",
        experience_remarks="Great",
        additional_remarks=None,
    )
    base.update(overrides)
    return RawSessionRow(**base)


def test_dedupe_keeps_latest_for_same_key():
    r1 = _row(rating=4.0)
    r2 = _row(rating=5.0)  # same batch/host/date/session_number, different rating
    result = clean_and_dedupe([r1, r2])
    assert len(result) == 1
    assert result[0][0].rating == 5.0


def test_distinct_keys_both_kept():
    r1 = _row(session_number=1)
    r2 = _row(session_number=2)
    result = clean_and_dedupe([r1, r2])
    assert len(result) == 2


def test_hash_stable_for_identical_content():
    r1 = _row()
    r2 = _row()
    assert _content_hash(r1) == _content_hash(r2)


def test_hash_changes_when_rating_changes():
    r1 = _row(rating=4.0)
    r2 = _row(rating=4.5)
    assert _content_hash(r1) != _content_hash(r2)


def test_strings_are_trimmed():
    r1 = _row(batch="  BATCH-001  ", host="  Asha Rao  ")
    result = clean_and_dedupe([r1])
    assert result[0][0].batch == "BATCH-001"
    assert result[0][0].host == "Asha Rao"
