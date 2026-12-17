from __future__ import annotations

from datetime import date
from typing import Any

import pandas as pd
from pydantic import BaseModel, ValidationError, field_validator


class RawSessionRow(BaseModel):
    """Shape a row must satisfy before it enters the pipeline.

    Deliberately strict: anything that fails here is rejected with a reason
    rather than silently coerced, since bad rows would otherwise corrupt
    batch/host metrics downstream.
    """

    batch: str
    host: str
    host_email: str | None = None
    date: date
    session_number: int
    session_name: str
    duration_minutes: int | None = None
    rating: float
    curriculum_remarks: str | None = None
    experience_remarks: str | None = None
    additional_remarks: str | None = None

    @field_validator("batch", "host")
    @classmethod
    def not_blank(cls, v: str) -> str:
        v = (v or "").strip()
        if not v:
            raise ValueError("must not be blank")
        return v

    @field_validator("rating")
    @classmethod
    def rating_in_range(cls, v: float) -> float:
        if v < 1 or v > 5:
            raise ValueError("rating must be between 1 and 5")
        return v

    @field_validator("session_number")
    @classmethod
    def session_number_positive(cls, v: int) -> int:
        if v < 1:
            raise ValueError("session_number must be >= 1")
        return v


def validate_rows(df: pd.DataFrame) -> tuple[list[RawSessionRow], list[dict[str, Any]]]:
    """Validate each row of a raw sessions DataFrame.

    Returns (valid_rows, rejected) where rejected entries carry the
    original row data plus a human-readable reason, so the ETL run summary
    can report exactly what was dropped and why.
    """
    valid: list[RawSessionRow] = []
    rejected: list[dict[str, Any]] = []

    for idx, row in df.iterrows():
        raw = row.to_dict()
        try:
            parsed_date = pd.to_datetime(raw.get("date"), errors="raise").date()
        except Exception:
            rejected.append({"row": idx, "data": raw, "reason": f"invalid date: {raw.get('date')!r}"})
            continue

        payload = dict(raw)
        payload["date"] = parsed_date

        # Blank CSV/sheet cells come through pandas as NaN (a float), which
        # fails validation against str|None or breaks int() conversion --
        # normalize every NaN to None before the row hits the model.
        for key, value in list(payload.items()):
            if isinstance(value, float) and pd.isna(value):
                payload[key] = None

        # rating may arrive blank (missing feedback form)
        if payload.get("rating") is None:
            rejected.append({"row": idx, "data": raw, "reason": "missing rating"})
            continue

        if not payload.get("session_name"):
            payload["session_name"] = f"Session {payload.get('session_number')}"

        try:
            duration = payload.get("duration_minutes")
            payload["duration_minutes"] = None if duration is None else int(duration)
        except Exception:
            payload["duration_minutes"] = None

        try:
            model = RawSessionRow(**payload)
        except ValidationError as exc:
            rejected.append({"row": idx, "data": raw, "reason": str(exc)})
            continue

        valid.append(model)

    return valid, rejected
