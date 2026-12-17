from __future__ import annotations

import logging
from datetime import datetime
from pathlib import Path

import pandas as pd

from etl.config import settings

logger = logging.getLogger(__name__)


class SheetNotSyncedError(RuntimeError):
    """Raised when the latest Sync_Log entry on Sheet B hasn't succeeded yet.

    The ETL should not assume Apps Script has finished its daily sync
    (docs/system-design.md section 12) -- it must check first.
    """


def _read_local_csv() -> pd.DataFrame:
    fixture_path = Path(__file__).resolve().parent / "fixtures" / "sample_sessions.csv"
    return pd.read_csv(fixture_path)


def _parse_dmy_date(value: str) -> str | None:
    """'20/09/2026' -> '2026-09-20'. Returns None if unparseable."""
    value = (value or "").strip()
    if not value:
        return None
    try:
        return datetime.strptime(value, "%d/%m/%Y").date().isoformat()
    except ValueError:
        return None


def _parse_dmy_datetime(value: str) -> datetime | None:
    """'20/09/2026 18:49:00' -> datetime. Returns None if unparseable
    (the real sheet's Meeting End Time column is sometimes just a bare
    date with no time, which this correctly rejects)."""
    value = (value or "").strip()
    if not value:
        return None
    try:
        return datetime.strptime(value, "%d/%m/%Y %H:%M:%S")
    except ValueError:
        return None


def _duration_minutes(start_raw: str, conclude_raw: str, end_raw: str) -> int | None:
    start = _parse_dmy_datetime(start_raw)
    if start is None:
        return None
    for candidate_raw in (conclude_raw, end_raw):
        end = _parse_dmy_datetime(candidate_raw)
        if end is None:
            continue
        delta_minutes = round((end - start).total_seconds() / 60)
        if 0 < delta_minutes <= 400:
            return delta_minutes
    return None


def _map_real_sheet_columns(raw_df: pd.DataFrame) -> pd.DataFrame:
    """Maps this org's actual Master_Data columns (Program, Institute,
    Batch, Lecture Schedule, Lecture ID, Session Name, Instructor,
    Instructor Email, Rating, Deleted At, Meeting Start Time, Lecture
    Conclude, Meeting End Time, ...) onto the simplified shape
    etl.validator.RawSessionRow expects. Kept separate from the fixture's
    already-simple shape so local_csv mode and real sheets can both flow
    through the same validator/transformer/writer pipeline unchanged.
    """
    rows = []
    # Session numbers are assigned per-batch in chronological order since
    # the sheet has no explicit per-batch sequence column, only a globally
    # unique "Lecture ID" used here as a stable tiebreaker for same-date rows.
    sortable = []
    for _, r in raw_df.iterrows():
        if str(r.get("Deleted At", "")).strip():
            continue  # soft-deleted in the sheet
        batch = str(r.get("Batch", "")).strip()
        if not batch or batch == "-":
            continue
        date_iso = _parse_dmy_date(str(r.get("Lecture Schedule", "")))
        if date_iso is None:
            continue
        try:
            lecture_id = int(str(r.get("Lecture ID", "")).strip())
        except ValueError:
            lecture_id = 0
        sortable.append((batch, date_iso, lecture_id, r))

    sortable.sort(key=lambda t: (t[0], t[1], t[2]))
    seq_by_batch: dict[str, int] = {}
    for batch, date_iso, _lecture_id, r in sortable:
        seq_by_batch[batch] = seq_by_batch.get(batch, 0) + 1
        rating_raw = str(r.get("Rating", "")).strip()
        rows.append(
            {
                "batch": batch,
                "host": str(r.get("Instructor", "")).strip(),
                "host_email": str(r.get("Instructor Email", "")).strip() or None,
                "date": date_iso,
                "session_number": seq_by_batch[batch],
                "session_name": str(r.get("Session Name", "")).strip(),
                "duration_minutes": _duration_minutes(
                    str(r.get("Meeting Start Time", "")),
                    str(r.get("Lecture Conclude", "")),
                    str(r.get("Meeting End Time", "")),
                ),
                "rating": float(rating_raw) if rating_raw else None,
                "curriculum_remarks": None,
                "experience_remarks": None,
                "additional_remarks": None,
            }
        )
    return pd.DataFrame(rows)


def _read_google_sheets() -> pd.DataFrame:
    import gspread
    from google.oauth2.service_account import Credentials

    if not settings.google_sheets_credentials_path or not settings.sheet_b_id:
        raise RuntimeError(
            "GOOGLE_SHEETS_CREDENTIALS_PATH and SHEET_B_ID must be set to use "
            "source_mode=google_sheets. See docs/deployment.md."
        )

    scopes = ["https://www.googleapis.com/auth/spreadsheets.readonly"]
    creds = Credentials.from_service_account_file(settings.google_sheets_credentials_path, scopes=scopes)
    client = gspread.authorize(creds)
    sheet_b = client.open_by_key(settings.sheet_b_id)

    sync_log = sheet_b.worksheet("Sync_Log")
    log_rows = sync_log.get_all_records()
    if not log_rows:
        raise SheetNotSyncedError("Sync_Log is empty -- Apps Script has not run yet.")

    # Column names in Sync_Log are Title Case ("Status"), not the
    # lowercase "status" this originally assumed -- match case-insensitively
    # so this doesn't silently treat every successful sync as unsynced.
    latest = log_rows[-1]
    latest_lower = {str(k).lower(): v for k, v in latest.items()}
    if str(latest_lower.get("status", "")).strip().lower() != "success":
        raise SheetNotSyncedError(f"Latest Sync_Log entry is not a success: {latest!r}")

    master = sheet_b.worksheet("Master_Data")
    raw_records = master.get_all_records()
    raw_df = pd.DataFrame(raw_records)
    return _map_real_sheet_columns(raw_df)


def read_master_data(source_mode: str | None = None) -> pd.DataFrame:
    """Read raw session rows either from a live Google Sheet (Sheet B's
    Master_Data tab, after confirming Sync_Log's latest run succeeded) or
    from the local CSV fixture (source_mode='local_csv', the default --
    lets the whole pipeline run without live Google credentials).
    """
    mode = source_mode or settings.source_mode
    logger.info("Reading master data (source_mode=%s)", mode)
    if mode == "local_csv":
        return _read_local_csv()
    if mode == "google_sheets":
        return _read_google_sheets()
    raise ValueError(f"Unknown source_mode: {mode!r}")
