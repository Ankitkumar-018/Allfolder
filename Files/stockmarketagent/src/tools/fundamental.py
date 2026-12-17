"""Turns the raw yfinance fundamentals snapshot (fetched once per session in
data_feed.get_fundamental_snapshot) into a simple valuation/quality read the
Fundamental Analyst agent can reason over."""

from __future__ import annotations


def score_fundamentals(snapshot: dict) -> dict:
    if not snapshot or snapshot.get("pe_ratio") is None:
        return {"quality_label": "unknown", "direction": 0.0, "notes": ["fundamental data unavailable"]}

    notes = []
    direction = 0.0

    pe = snapshot.get("pe_ratio")
    if pe is not None:
        if pe < 20:
            direction += 0.4
            notes.append(f"PE {pe:.1f} is reasonable/cheap")
        elif pe > 45:
            direction -= 0.3
            notes.append(f"PE {pe:.1f} looks stretched")

    margin = snapshot.get("profit_margin")
    if margin is not None:
        if margin > 0.15:
            direction += 0.3
            notes.append(f"healthy profit margin {margin:.1%}")
        elif margin < 0:
            direction -= 0.4
            notes.append("negative profit margin")

    d2e = snapshot.get("debt_to_equity")
    if d2e is not None and d2e > 150:
        direction -= 0.2
        notes.append(f"high debt/equity {d2e:.0f}")

    high52 = snapshot.get("52w_high")
    low52 = snapshot.get("52w_low")
    last = snapshot.get("last_close")
    if high52 and low52 and last:
        band = (last - low52) / (high52 - low52) if high52 != low52 else 0.5
        if band > 0.9:
            notes.append("trading near 52-week high")
        elif band < 0.1:
            notes.append("trading near 52-week low")
            direction -= 0.1

    direction = max(-1.0, min(1.0, direction))
    quality_label = "strong" if direction > 0.3 else ("weak" if direction < -0.3 else "mixed")
    return {"quality_label": quality_label, "direction": direction, "notes": notes}
