"""Risk & volatility metrics used by the Risk Analyst agent and by the
consensus engine's dynamic context-relevance weighting (high-volatility
regimes lean more on this tool's read)."""

from __future__ import annotations

import numpy as np
import pandas as pd


def compute_risk_metrics(df: pd.DataFrame, leverage: float = 1.0) -> dict:
    close = df["Close"]
    returns = close.pct_change().dropna()
    if returns.empty:
        return {
            "volatility": 0.0, "var_95_pct": 0.0, "max_drawdown_pct": 0.0,
            "leveraged_var_95_pct": 0.0, "risk_label": "unknown",
        }

    volatility = float(returns.std())
    var_95_pct = float(-1.65 * volatility)  # parametric 95% VaR, single-bar
    running_max = close.cummax()
    drawdown = (close - running_max) / running_max
    max_drawdown_pct = float(drawdown.min())

    leveraged_var_95_pct = var_95_pct * leverage

    risk_label = "high" if volatility > 0.012 else ("low" if volatility < 0.004 else "moderate")

    return {
        "volatility": volatility,
        "var_95_pct": var_95_pct,
        "max_drawdown_pct": max_drawdown_pct,
        "leveraged_var_95_pct": leveraged_var_95_pct,
        "risk_label": risk_label,
    }
