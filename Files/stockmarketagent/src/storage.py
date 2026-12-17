"""SQLite persistence layer. Everything the committee does gets written here:
prices sampled, every agent's raw verdict, the consensus decision, trades and
portfolio snapshots. This is the "shared memory / decision log" the session
report and the reliability tracker both read back from."""

from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    start_ts TEXT NOT NULL,
    end_ts TEXT,
    starting_capital REAL NOT NULL,
    leverage REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'running'
);

CREATE TABLE IF NOT EXISTS price_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    cycle INTEGER NOT NULL,
    ts TEXT NOT NULL,
    ticker TEXT NOT NULL,
    close REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS agent_calls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    cycle INTEGER NOT NULL,
    ts TEXT NOT NULL,
    ticker TEXT NOT NULL,
    agent_name TEXT NOT NULL,
    action TEXT,
    confidence REAL,
    direction REAL,
    reasoning TEXT,
    evidence_json TEXT
);

CREATE TABLE IF NOT EXISTS critic_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    cycle INTEGER NOT NULL,
    ts TEXT NOT NULL,
    ticker TEXT NOT NULL,
    comments TEXT,
    adjustments_json TEXT,
    flags_json TEXT
);

CREATE TABLE IF NOT EXISTS agent_reliability (
    agent_name TEXT PRIMARY KEY,
    correct_count REAL NOT NULL DEFAULT 0,
    total_count REAL NOT NULL DEFAULT 0,
    accuracy REAL NOT NULL DEFAULT 0.5,
    trust_score REAL NOT NULL DEFAULT 0.5
);

CREATE TABLE IF NOT EXISTS consensus_decisions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    cycle INTEGER NOT NULL,
    ts TEXT NOT NULL,
    ticker TEXT NOT NULL,
    directional_confidence REAL,
    verdict_action TEXT,
    weighted_votes_json TEXT,
    reasoning_summary TEXT,
    alternatives_json TEXT,
    expected_risk_return_json TEXT
);

CREATE TABLE IF NOT EXISTS trades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    cycle INTEGER NOT NULL,
    ts TEXT NOT NULL,
    ticker TEXT NOT NULL,
    action TEXT NOT NULL,
    quantity REAL NOT NULL,
    price REAL NOT NULL,
    cost REAL NOT NULL,
    realized_pnl REAL,
    cash_after REAL NOT NULL,
    decision_id INTEGER
);

CREATE TABLE IF NOT EXISTS portfolio_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    cycle INTEGER NOT NULL,
    ts TEXT NOT NULL,
    cash REAL NOT NULL,
    positions_json TEXT NOT NULL,
    total_value REAL NOT NULL
);
"""


@contextmanager
def connect(db_path: str):
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db(db_path: str) -> None:
    with connect(db_path) as conn:
        conn.executescript(SCHEMA)
        conn.execute(
            """INSERT OR IGNORE INTO agent_reliability (agent_name, accuracy, trust_score)
               SELECT ?, 0.5, 0.5 WHERE NOT EXISTS (
                   SELECT 1 FROM agent_reliability WHERE agent_name = ?)""",
            ("_placeholder", "_placeholder"),
        )
        conn.execute("DELETE FROM agent_reliability WHERE agent_name = '_placeholder'")


def start_session(db_path: str, capital: float, leverage: float, start_ts: str) -> int:
    with connect(db_path) as conn:
        cur = conn.execute(
            "INSERT INTO sessions (start_ts, starting_capital, leverage, status) VALUES (?, ?, ?, 'running')",
            (start_ts, capital, leverage),
        )
        return cur.lastrowid


def end_session(db_path: str, session_id: int, end_ts: str, status: str = "completed") -> None:
    with connect(db_path) as conn:
        conn.execute(
            "UPDATE sessions SET end_ts = ?, status = ? WHERE id = ?",
            (end_ts, status, session_id),
        )


def log_price(db_path: str, session_id: int, cycle: int, ts: str, ticker: str, close: float) -> None:
    with connect(db_path) as conn:
        conn.execute(
            "INSERT INTO price_snapshots (session_id, cycle, ts, ticker, close) VALUES (?, ?, ?, ?, ?)",
            (session_id, cycle, ts, ticker, close),
        )


def log_agent_call(db_path: str, session_id: int, cycle: int, ts: str, ticker: str,
                    agent_name: str, verdict: dict) -> int:
    with connect(db_path) as conn:
        cur = conn.execute(
            """INSERT INTO agent_calls
               (session_id, cycle, ts, ticker, agent_name, action, confidence, direction, reasoning, evidence_json)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (session_id, cycle, ts, ticker, agent_name,
             verdict.get("action"), verdict.get("confidence"), verdict.get("direction"),
             verdict.get("reasoning"), json.dumps(verdict.get("evidence", []))),
        )
        return cur.lastrowid


def log_critic_note(db_path: str, session_id: int, cycle: int, ts: str, ticker: str, critic: dict) -> None:
    with connect(db_path) as conn:
        conn.execute(
            """INSERT INTO critic_notes (session_id, cycle, ts, ticker, comments, adjustments_json, flags_json)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (session_id, cycle, ts, ticker, critic.get("comments"),
             json.dumps(critic.get("confidence_adjustments", {})),
             json.dumps(critic.get("flags", []))),
        )


def log_consensus(db_path: str, session_id: int, cycle: int, ts: str, ticker: str, result: dict) -> int:
    with connect(db_path) as conn:
        cur = conn.execute(
            """INSERT INTO consensus_decisions
               (session_id, cycle, ts, ticker, directional_confidence, verdict_action,
                weighted_votes_json, reasoning_summary, alternatives_json, expected_risk_return_json)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (session_id, cycle, ts, ticker, result["directional_confidence"], result["verdict_action"],
             json.dumps(result["weighted_votes"]), result["reasoning_summary"],
             json.dumps(result.get("alternatives", [])),
             json.dumps(result.get("expected_risk_return", {}))),
        )
        return cur.lastrowid


def log_trade(db_path: str, session_id: int, cycle: int, ts: str, ticker: str, action: str,
              quantity: float, price: float, cost: float, cash_after: float,
              decision_id: int | None, realized_pnl: float | None = None) -> None:
    with connect(db_path) as conn:
        conn.execute(
            """INSERT INTO trades
               (session_id, cycle, ts, ticker, action, quantity, price, cost, realized_pnl, cash_after, decision_id)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (session_id, cycle, ts, ticker, action, quantity, price, cost, realized_pnl, cash_after, decision_id),
        )


def log_portfolio_snapshot(db_path: str, session_id: int, cycle: int, ts: str,
                            cash: float, positions: dict, total_value: float) -> None:
    with connect(db_path) as conn:
        conn.execute(
            """INSERT INTO portfolio_snapshots (session_id, cycle, ts, cash, positions_json, total_value)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (session_id, cycle, ts, cash, json.dumps(positions), total_value),
        )


def get_trust_map(db_path: str, agent_names: list[str], default_trust: float) -> dict[str, float]:
    with connect(db_path) as conn:
        rows = conn.execute("SELECT agent_name, trust_score FROM agent_reliability").fetchall()
    trust = {name: default_trust for name in agent_names}
    trust.update({row["agent_name"]: row["trust_score"] for row in rows})
    return trust


def update_agent_reliability(db_path: str, agent_name: str, was_correct: bool,
                              learning_rate: float, floor: float, ceiling: float) -> None:
    with connect(db_path) as conn:
        row = conn.execute(
            "SELECT correct_count, total_count, accuracy FROM agent_reliability WHERE agent_name = ?",
            (agent_name,),
        ).fetchone()
        if row is None:
            correct_count, total_count = (1.0 if was_correct else 0.0), 1.0
            accuracy = correct_count / total_count
        else:
            correct_count = row["correct_count"] + (1.0 if was_correct else 0.0)
            total_count = row["total_count"] + 1.0
            # EMA-blend the running accuracy so recent cycles matter more than
            # ancient history from earlier in the session.
            observed = 1.0 if was_correct else 0.0
            accuracy = (1 - learning_rate) * row["accuracy"] + learning_rate * observed
        trust_score = min(max(accuracy, floor), ceiling)
        conn.execute(
            """INSERT INTO agent_reliability (agent_name, correct_count, total_count, accuracy, trust_score)
               VALUES (?, ?, ?, ?, ?)
               ON CONFLICT(agent_name) DO UPDATE SET
                   correct_count = excluded.correct_count,
                   total_count = excluded.total_count,
                   accuracy = excluded.accuracy,
                   trust_score = excluded.trust_score""",
            (agent_name, correct_count, total_count, accuracy, trust_score),
        )


def fetch_session_report_data(db_path: str, session_id: int) -> dict:
    with connect(db_path) as conn:
        session = dict(conn.execute("SELECT * FROM sessions WHERE id = ?", (session_id,)).fetchone())
        trades = [dict(r) for r in conn.execute(
            "SELECT * FROM trades WHERE session_id = ? ORDER BY ts", (session_id,)).fetchall()]
        snapshots = [dict(r) for r in conn.execute(
            "SELECT * FROM portfolio_snapshots WHERE session_id = ? ORDER BY ts", (session_id,)).fetchall()]
        decisions = [dict(r) for r in conn.execute(
            "SELECT * FROM consensus_decisions WHERE session_id = ? ORDER BY ts", (session_id,)).fetchall()]
        agent_calls = [dict(r) for r in conn.execute(
            "SELECT * FROM agent_calls WHERE session_id = ? ORDER BY ts", (session_id,)).fetchall()]
        critic_notes = [dict(r) for r in conn.execute(
            "SELECT * FROM critic_notes WHERE session_id = ? ORDER BY ts", (session_id,)).fetchall()]
        reliability = [dict(r) for r in conn.execute("SELECT * FROM agent_reliability").fetchall()]
    return {
        "session": session, "trades": trades, "snapshots": snapshots,
        "decisions": decisions, "agent_calls": agent_calls,
        "critic_notes": critic_notes, "reliability": reliability,
    }
