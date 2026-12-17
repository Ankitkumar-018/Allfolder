from __future__ import annotations

import json
from dataclasses import asdict
from datetime import datetime, timezone
from pathlib import Path

from etl.batch_processor import BatchMetrics
from etl.config import settings
from etl.validator import RawSessionRow


def _batch_id(batch_name: str) -> str:
    """'BATCH-001' stays as-is; anything else gets slugified with a stable
    fallback so directory names are always filesystem-safe."""
    if batch_name.upper().startswith("BATCH-"):
        return batch_name.upper()
    slug = "".join(c if c.isalnum() else "-" for c in batch_name.upper())
    return f"BATCH-{slug}"


def write_github_json(
    batch_metrics: dict[str, BatchMetrics],
    rows_with_hash: list[tuple[RawSessionRow, str]],
) -> list[str]:
    """Write data/manifest.json and data/batches/BATCH-*/{summary,sessions,hosts}.json
    per docs/system-design.md section 14. Returns the list of batch ids written.
    """
    data_dir = Path(settings.github_data_dir)
    batches_dir = data_dir / "batches"
    batches_dir.mkdir(parents=True, exist_ok=True)

    rows_by_batch: dict[str, list[RawSessionRow]] = {}
    for row, _hash in rows_with_hash:
        rows_by_batch.setdefault(row.batch, []).append(row)

    batch_ids: list[str] = []
    now = datetime.now(timezone.utc).isoformat()

    for batch_name, metrics in batch_metrics.items():
        batch_id = _batch_id(batch_name)
        batch_ids.append(batch_id)
        batch_dir = batches_dir / batch_id
        batch_dir.mkdir(parents=True, exist_ok=True)

        summary = {
            "batch": metrics.batch,
            "batch_id": batch_id,
            "session_count": metrics.session_count,
            "average_rating": metrics.average_rating,
            "highest_rating": metrics.highest_rating,
            "lowest_rating": metrics.lowest_rating,
            "last_3_average": metrics.last_3_average,
            "rag": metrics.rag,
            "updated_at": now,
        }
        (batch_dir / "summary.json").write_text(json.dumps(summary, indent=2))

        hosts = [asdict(h) for h in metrics.hosts]
        (batch_dir / "hosts.json").write_text(json.dumps(hosts, indent=2))

        sessions = [
            {
                "host": row.host,
                "date": row.date.isoformat(),
                "session_number": row.session_number,
                "session_name": row.session_name,
                "duration_minutes": row.duration_minutes,
                "rating": row.rating,
                "curriculum_remarks": row.curriculum_remarks,
                "experience_remarks": row.experience_remarks,
                "additional_remarks": row.additional_remarks,
            }
            for row in sorted(rows_by_batch.get(batch_name, []), key=lambda r: (r.date, r.session_number))
        ]
        (batch_dir / "sessions.json").write_text(json.dumps(sessions, indent=2))

    manifest = {"batch_ids": sorted(batch_ids), "updated_at": now}
    (data_dir / "manifest.json").write_text(json.dumps(manifest, indent=2))

    return batch_ids
