"""CLI entrypoint for the local autonomous investment committee.

Examples:
  python main.py run                              # live session, sleeps between cycles
  python main.py run --fast --cycles 3             # quick smoke test, no sleeping
  python main.py run --session-hours 4 --cycle-minutes 10
  python main.py report --session-id 1             # regenerate the HTML report
"""

from __future__ import annotations

import argparse
import logging

from dotenv import load_dotenv

from src.config import DEFAULT_CONFIG
from src.orchestrator import Session
from src.report import generate_html_report

load_dotenv()

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")


def cmd_run(args: argparse.Namespace) -> None:
    config = DEFAULT_CONFIG
    if args.session_hours is not None:
        config.session_hours = args.session_hours
    if args.cycle_minutes is not None:
        config.cycle_minutes = args.cycle_minutes
    if args.watchlist:
        config.watchlist = [t.strip() for t in args.watchlist.split(",") if t.strip()]

    session = Session(config, fast=args.fast, max_cycles=args.cycles)
    session_id = session.run()
    path = generate_html_report(session_id, config)
    print(f"\nSession {session_id} complete. Report: {path}")


def cmd_report(args: argparse.Namespace) -> None:
    path = generate_html_report(args.session_id, DEFAULT_CONFIG)
    print(f"Report written: {path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Local autonomous multi-agent investment committee")
    sub = parser.add_subparsers(dest="command", required=True)

    p_run = sub.add_parser("run", help="run a paper-trading session")
    p_run.add_argument("--fast", action="store_true", help="skip real-time sleeping between cycles (testing)")
    p_run.add_argument("--cycles", type=int, default=None, help="stop after N cycles regardless of session length")
    p_run.add_argument("--session-hours", type=float, default=None)
    p_run.add_argument("--cycle-minutes", type=int, default=None)
    p_run.add_argument("--watchlist", type=str, default=None, help="comma-separated NSE tickers, e.g. RELIANCE.NS,TCS.NS")
    p_run.set_defaults(func=cmd_run)

    p_report = sub.add_parser("report", help="regenerate the HTML report for a past session")
    p_report.add_argument("--session-id", type=int, required=True)
    p_report.set_defaults(func=cmd_report)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
