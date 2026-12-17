from __future__ import annotations

import argparse
import logging
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))  # make `etl.*` importable when run as a script

from etl.batch_processor import compute_batch_metrics
from etl.config import settings
from etl.database_writer import get_session_factory, record_sync_run, upsert_batches_and_sessions
from etl.github_writer import write_github_json
from etl.google_sheet import read_master_data
from etl.transformer import clean_and_dedupe
from etl.validator import validate_rows

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("etl.main")


def run(source: str) -> int:
    started_at = datetime.now(timezone.utc)
    logger.info("=== ETL run starting (source=%s) ===", source)

    df = read_master_data(source_mode=source)
    logger.info("Read %d raw rows", len(df))

    valid, rejected = validate_rows(df)
    logger.info("Validated: %d valid, %d rejected", len(valid), len(rejected))
    for r in rejected:
        logger.warning("Rejected row %s: %s", r["row"], r["reason"])

    rows_with_hash = clean_and_dedupe(valid)
    logger.info("After cleaning/dedup: %d rows", len(rows_with_hash))

    clean_rows = [row for row, _hash in rows_with_hash]
    batch_metrics = compute_batch_metrics(clean_rows)
    logger.info("Computed metrics for %d batches", len(batch_metrics))

    session_factory = get_session_factory()
    db = session_factory()
    status = "success"
    written = 0
    try:
        written = upsert_batches_and_sessions(db, rows_with_hash, batch_metrics)
        logger.info("Upserted/updated %d session rows in Postgres", written)

        batch_ids = write_github_json(batch_metrics, rows_with_hash)
        logger.info("Wrote GitHub JSON for %d batches", len(batch_ids))

        record_sync_run(db, status="success", rows_processed=len(rows_with_hash), source=source, started_at=started_at)
    except Exception:
        status = "failed"
        logger.exception("ETL run failed")
        try:
            record_sync_run(db, status="failed", rows_processed=written, source=source, started_at=started_at)
        except Exception:
            logger.exception("Additionally failed to record sync_runs failure entry")
        raise
    finally:
        db.close()

    logger.info(
        "=== ETL run complete: status=%s read=%d valid=%d rejected=%d written=%d batches=%d ===",
        status,
        len(df),
        len(valid),
        len(rejected),
        written,
        len(batch_metrics),
    )
    return 0


def main() -> None:
    parser = argparse.ArgumentParser(description="Experience Platform ETL: Sheet B -> Postgres + GitHub JSON")
    parser.add_argument(
        "--source",
        choices=["google_sheets", "local_csv"],
        default=settings.source_mode,
        help="Where to read master session data from (default: %(default)s)",
    )
    args = parser.parse_args()
    sys.exit(run(args.source))


if __name__ == "__main__":
    main()
