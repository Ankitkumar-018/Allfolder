import pandas as pd

from etl.validator import validate_rows


def _df(rows: list[dict]) -> pd.DataFrame:
    return pd.DataFrame(rows)


def test_valid_row_passes():
    df = _df(
        [
            {
                "batch": "BATCH-001",
                "host": "Asha Rao",
                "date": "2026-08-03",
                "session_number": 1,
                "duration_minutes": 60,
                "rating": 4.5,
                "curriculum_remarks": "Good",
                "experience_remarks": "Great",
                "additional_remarks": "",
            }
        ]
    )
    valid, rejected = validate_rows(df)
    assert len(valid) == 1
    assert len(rejected) == 0
    assert valid[0].batch == "BATCH-001"


def test_rejects_out_of_range_rating():
    df = _df(
        [
            {
                "batch": "BATCH-001",
                "host": "Asha Rao",
                "date": "2026-08-03",
                "session_number": 1,
                "duration_minutes": 60,
                "rating": 7,
                "curriculum_remarks": "",
                "experience_remarks": "",
                "additional_remarks": "",
            }
        ]
    )
    valid, rejected = validate_rows(df)
    assert len(valid) == 0
    assert len(rejected) == 1
    assert "rating" in rejected[0]["reason"]


def test_rejects_missing_rating():
    df = _df(
        [
            {
                "batch": "BATCH-001",
                "host": "Asha Rao",
                "date": "2026-08-03",
                "session_number": 1,
                "duration_minutes": 60,
                "rating": None,
                "curriculum_remarks": "",
                "experience_remarks": "",
                "additional_remarks": "",
            }
        ]
    )
    valid, rejected = validate_rows(df)
    assert len(valid) == 0
    assert rejected[0]["reason"] == "missing rating"


def test_rejects_malformed_date():
    df = _df(
        [
            {
                "batch": "BATCH-001",
                "host": "Asha Rao",
                "date": "not-a-date",
                "session_number": 1,
                "duration_minutes": 60,
                "rating": 4,
                "curriculum_remarks": "",
                "experience_remarks": "",
                "additional_remarks": "",
            }
        ]
    )
    valid, rejected = validate_rows(df)
    assert len(valid) == 0
    assert "invalid date" in rejected[0]["reason"]


def test_rejects_blank_batch():
    df = _df(
        [
            {
                "batch": "  ",
                "host": "Asha Rao",
                "date": "2026-08-03",
                "session_number": 1,
                "duration_minutes": 60,
                "rating": 4,
                "curriculum_remarks": "",
                "experience_remarks": "",
                "additional_remarks": "",
            }
        ]
    )
    valid, rejected = validate_rows(df)
    assert len(valid) == 0
    assert len(rejected) == 1
