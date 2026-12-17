"""Custom technical indicator engine (no pandas-ta dependency — just pandas/
numpy so it has zero exotic-package risk). Produces the numeric evidence the
Technical Analyst agent reasons over; it does not make trade decisions
itself."""

from __future__ import annotations

import numpy as np
import pandas as pd


def _rsi(close: pd.Series, n: int = 14) -> pd.Series:
    delta = close.diff()
    gain = delta.clip(lower=0)
    loss = -delta.clip(upper=0)
    avg_gain = gain.ewm(alpha=1 / n, adjust=False).mean()
    avg_loss = loss.ewm(alpha=1 / n, adjust=False).mean()
    rs = avg_gain / avg_loss.replace(0, np.nan)
    return 100 - (100 / (1 + rs))


def _atr(df: pd.DataFrame, n: int = 14) -> pd.Series:
    high, low, close = df["High"], df["Low"], df["Close"]
    prev_close = close.shift(1)
    tr = pd.concat([
        high - low,
        (high - prev_close).abs(),
        (low - prev_close).abs(),
    ], axis=1).max(axis=1)
    return tr.ewm(alpha=1 / n, adjust=False).mean()


def compute_technical_signals(df: pd.DataFrame) -> dict:
    close = df["Close"]
    ema9 = close.ewm(span=9, adjust=False).mean()
    ema21 = close.ewm(span=21, adjust=False).mean()
    sma20 = close.rolling(20, min_periods=1).mean()
    macd_line = close.ewm(span=12, adjust=False).mean() - close.ewm(span=26, adjust=False).mean()
    macd_signal = macd_line.ewm(span=9, adjust=False).mean()
    rsi14 = _rsi(close)
    atr14 = _atr(df)
    vol_avg = df["Volume"].rolling(20, min_periods=1).mean()

    last_close = float(close.iloc[-1])
    last_rsi = float(rsi14.iloc[-1]) if not np.isnan(rsi14.iloc[-1]) else 50.0
    last_macd = float(macd_line.iloc[-1])
    last_macd_signal = float(macd_signal.iloc[-1])
    last_ema9, last_ema21 = float(ema9.iloc[-1]), float(ema21.iloc[-1])
    last_atr = float(atr14.iloc[-1]) if not np.isnan(atr14.iloc[-1]) else 0.0
    volume_ratio = float(df["Volume"].iloc[-1] / vol_avg.iloc[-1]) if vol_avg.iloc[-1] else 1.0

    trend_score = 0.0
    trend_score += 1 if last_ema9 > last_ema21 else -1
    trend_score += 1 if last_macd > last_macd_signal else -1
    trend_score += 1 if last_rsi > 55 else (-1 if last_rsi < 45 else 0)
    direction = max(-1.0, min(1.0, trend_score / 3))

    return {
        "last_close": last_close,
        "sma_20": float(sma20.iloc[-1]),
        "ema_9": last_ema9,
        "ema_21": last_ema21,
        "rsi_14": last_rsi,
        "macd": last_macd,
        "macd_signal": last_macd_signal,
        "atr_14": last_atr,
        "atr_pct": (last_atr / last_close) if last_close else 0.0,
        "volume_ratio": volume_ratio,
        "signal_direction": direction,
        "trend_label": "bullish" if direction > 0.2 else ("bearish" if direction < -0.2 else "neutral"),
    }
