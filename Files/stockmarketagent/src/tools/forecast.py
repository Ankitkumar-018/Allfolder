"""Lightweight time-series forecaster: a rolling linear-regression trend
extrapolation with R² as a confidence proxy. Deliberately not an LSTM/Prophet
— this is a local, single-user tool and a heavy DL dependency buys nothing
here; the fit quality (R²) is what the analyst agent should trust or
distrust, not the model's sophistication."""

from __future__ import annotations

import numpy as np
import pandas as pd


def simple_forecast(df: pd.DataFrame, lookback: int = 20) -> dict:
    closes = df["Close"].iloc[-lookback:].to_numpy(dtype=float)
    if len(closes) < 3:
        return {"predicted_pct_change": 0.0, "r_squared": 0.0, "direction": 0.0, "confidence": 0.0}

    x = np.arange(len(closes))
    slope, intercept = np.polyfit(x, closes, 1)
    fitted = slope * x + intercept
    ss_res = float(np.sum((closes - fitted) ** 2))
    ss_tot = float(np.sum((closes - closes.mean()) ** 2))
    r_squared = 1 - ss_res / ss_tot if ss_tot > 0 else 0.0
    r_squared = max(0.0, min(1.0, r_squared))

    predicted_next = float(slope * len(closes) + intercept)
    last_close = float(closes[-1])
    predicted_pct_change = (predicted_next - last_close) / last_close if last_close else 0.0
    direction = float(max(-1.0, min(1.0, predicted_pct_change * 50)))  # scale small % moves into [-1,1]

    return {
        "predicted_next_close": predicted_next,
        "predicted_pct_change": predicted_pct_change,
        "r_squared": r_squared,
        "direction": direction,
        "confidence": r_squared,  # low-R² trend = low confidence, by construction
    }
