from __future__ import annotations

import hashlib

from etl.validator import RawSessionRow


def _content_hash(row: RawSessionRow) -> str:
    """Stable hash of the fields that matter for change detection.

    Used by database_writer to skip rows whose sheet-sourced content hasn't
    changed since the last sync, instead of blindly upserting everything.
    """
    payload = "|".join(
        [
            row.batch,
            row.host,
            row.host_email or "",
            row.date.isoformat(),
            str(row.session_number),
            row.session_name,
            str(row.duration_minutes),
            str(row.rating),
            row.curriculum_remarks or "",
            row.experience_remarks or "",
            row.additional_remarks or "",
        ]
    )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def clean_and_dedupe(rows: list[RawSessionRow]) -> list[tuple[RawSessionRow, str]]:
    """Trim/normalize strings and dedupe by (batch, host, date, session_number),
    keeping the last occurrence (sheets are append-only-ish; later rows win).

    Returns a list of (row, content_hash) pairs.
    """
    by_key: dict[tuple[str, str, str, int], RawSessionRow] = {}

    for row in rows:
        cleaned = row.model_copy(
            update={
                "batch": row.batch.strip(),
                "host": row.host.strip(),
                "host_email": (row.host_email or "").strip() or None,
                "session_name": row.session_name.strip(),
                "curriculum_remarks": (row.curriculum_remarks or "").strip() or None,
                "experience_remarks": (row.experience_remarks or "").strip() or None,
                "additional_remarks": (row.additional_remarks or "").strip() or None,
            }
        )
        key = (cleaned.batch, cleaned.host, cleaned.date.isoformat(), cleaned.session_number)
        by_key[key] = cleaned  # later occurrence overwrites earlier -> keeps latest

    return [(row, _content_hash(row)) for row in by_key.values()]
