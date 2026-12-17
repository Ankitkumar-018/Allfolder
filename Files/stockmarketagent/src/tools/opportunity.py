"""Opportunity discovery: relative-strength of a stock vs the Nifty index,
used by the Opportunity Analyst agent and to rank "alternative stocks
considered" for the per-trade report output."""

from __future__ import annotations

import pandas as pd


def relative_strength(stock_df: pd.DataFrame, index_df: pd.DataFrame, lookback: int = 20) -> dict:
    stock_ret = _lookback_return(stock_df, lookback)
    index_ret = _lookback_return(index_df, lookback)
    spread = stock_ret - index_ret
    direction = max(-1.0, min(1.0, spread * 20))
    return {
        "stock_return_pct": stock_ret,
        "index_return_pct": index_ret,
        "relative_strength_pct": spread,
        "direction": direction,
        "label": "outperforming" if spread > 0.005 else ("underperforming" if spread < -0.005 else "in-line"),
    }


def _lookback_return(df: pd.DataFrame, lookback: int) -> float:
    closes = df["Close"].iloc[-lookback:]
    if len(closes) < 2 or closes.iloc[0] == 0:
        return 0.0
    return float((closes.iloc[-1] - closes.iloc[0]) / closes.iloc[0])


def rank_watchlist(scores: dict[str, float], top_n: int = 3) -> list[str]:
    """scores: ticker -> composite momentum score. Returns top_n tickers,
    used as the 'alternative stocks considered' evidence in the report."""
    return [t for t, _ in sorted(scores.items(), key=lambda kv: kv[1], reverse=True)[:top_n]]
