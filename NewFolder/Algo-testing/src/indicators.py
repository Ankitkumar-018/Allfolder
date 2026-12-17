"""
Technical indicators module for trading strategies
All functions take pandas Series or DataFrame and return computed indicators
"""

import pandas as pd
import numpy as np
from typing import Tuple, Union

# ============================================================================
# MOVING AVERAGES
# ============================================================================

def sma(series: pd.Series, period: int) -> pd.Series:
    """
    Simple Moving Average

    Args:
        series: Price series (typically Close)
        period: SMA period

    Returns:
        SMA values as pandas Series
    """
    return series.rolling(window=period).mean()


def ema(series: pd.Series, period: int) -> pd.Series:
    """
    Exponential Moving Average

    Args:
        series: Price series
        period: EMA period

    Returns:
        EMA values as pandas Series
    """
    return series.ewm(span=period, adjust=False).mean()


# ============================================================================
# MOMENTUM INDICATORS
# ============================================================================

def rsi(series: pd.Series, period: int = 14) -> pd.Series:
    """
    Relative Strength Index using Wilder's smoothing method

    Args:
        series: Price series (typically Close)
        period: RSI period (default 14)

    Returns:
        RSI values (0-100) as pandas Series
    """

    # Calculate price changes
    deltas = series.diff()

    # Separate gains and losses
    gains = deltas.copy()
    losses = deltas.copy()

    gains[gains < 0] = 0
    losses[losses > 0] = 0
    losses = losses.abs()

    # Wilder's smoothing
    avg_gain = gains.rolling(window=period).mean()
    avg_loss = losses.rolling(window=period).mean()

    # Replace initial NaN with simple average (Wilder's setup)
    avg_gain.iloc[period] = gains[:period].mean()
    avg_loss.iloc[period] = losses[:period].mean()

    # Wilder's smoothing for subsequent values
    for i in range(period + 1, len(series)):
        avg_gain.iloc[i] = (avg_gain.iloc[i - 1] * (period - 1) + gains.iloc[i]) / period
        avg_loss.iloc[i] = (avg_loss.iloc[i - 1] * (period - 1) + losses.iloc[i]) / period

    # Calculate RS and RSI
    rs = avg_gain / avg_loss.replace(0, 0.0001)  # Avoid division by zero
    rsi_values = 100 - (100 / (1 + rs))

    return rsi_values


def macd(
    series: pd.Series,
    fast: int = 12,
    slow: int = 26,
    signal: int = 9
) -> Tuple[pd.Series, pd.Series, pd.Series]:
    """
    MACD (Moving Average Convergence Divergence)

    Args:
        series: Price series
        fast: Fast EMA period
        slow: Slow EMA period
        signal: Signal line EMA period

    Returns:
        Tuple of (MACD line, Signal line, Histogram)
    """

    ema_fast = ema(series, fast)
    ema_slow = ema(series, slow)

    macd_line = ema_fast - ema_slow
    signal_line = macd_line.ewm(span=signal, adjust=False).mean()
    histogram = macd_line - signal_line

    return macd_line, signal_line, histogram


def momentum_12_1(series: pd.Series) -> pd.Series:
    """
    12-month return excluding the most recent month.
    Used as a long-term momentum factor (value investing edge).
    Formula: (Price[t-1m] / Price[t-13m]) - 1

    Args:
        series: Close price series (should have at least 252 trading days)

    Returns:
        Momentum factor as pandas Series
    """

    # 252 trading days ≈ 12 months
    # Shift by 21 to exclude the most recent month (~21 trading days)
    price_13m_ago = series.shift(252)
    price_1m_ago = series.shift(21)

    momentum = (price_1m_ago / price_13m_ago) - 1

    return momentum


# ============================================================================
# VOLATILITY INDICATORS
# ============================================================================

def atr(df: pd.DataFrame, period: int = 14) -> pd.Series:
    """
    Average True Range - volatility measure using High/Low/Close

    Args:
        df: DataFrame with 'High', 'Low', 'Close' columns
        period: ATR period

    Returns:
        ATR values as pandas Series
    """

    # True Range calculation
    hl = df['High'] - df['Low']
    hc = (df['High'] - df['Close'].shift()).abs()
    lc = (df['Low'] - df['Close'].shift()).abs()

    tr = pd.concat([hl, hc, lc], axis=1).max(axis=1)

    # ATR is EMA of True Range
    atr_values = tr.ewm(span=period, adjust=False).mean()

    return atr_values


def volatility(series: pd.Series, period: int = 20) -> pd.Series:
    """
    Annualized volatility of returns

    Args:
        series: Price series (typically Close)
        period: Lookback period for rolling volatility

    Returns:
        Annualized volatility as pandas Series
    """

    # Calculate daily returns
    returns = series.pct_change()

    # Rolling standard deviation
    rolling_std = returns.rolling(window=period).std()

    # Annualize (252 trading days per year)
    annualized_vol = rolling_std * np.sqrt(252)

    return annualized_vol


# ============================================================================
# TREND INDICATORS
# ============================================================================

def bollinger_bands(
    series: pd.Series,
    period: int = 20,
    std_dev: float = 2
) -> Tuple[pd.Series, pd.Series, pd.Series]:
    """
    Bollinger Bands

    Args:
        series: Price series
        period: MA period
        std_dev: Number of standard deviations

    Returns:
        Tuple of (Upper Band, Middle Band, Lower Band)
    """

    middle = sma(series, period)
    std = series.rolling(window=period).std()

    upper = middle + (std * std_dev)
    lower = middle - (std * std_dev)

    return upper, middle, lower


def golden_cross(sma_short: pd.Series, sma_long: pd.Series) -> pd.Series:
    """
    Golden Cross signal: short MA crosses above long MA

    Args:
        sma_short: Shorter SMA (e.g., 50-day)
        sma_long: Longer SMA (e.g., 200-day)

    Returns:
        Boolean series (True when in uptrend, short MA > long MA)
    """

    return sma_short > sma_long


def death_cross(sma_short: pd.Series, sma_long: pd.Series) -> pd.Series:
    """
    Death Cross signal: short MA crosses below long MA

    Args:
        sma_short: Shorter SMA
        sma_long: Longer SMA

    Returns:
        Boolean series (True when in downtrend, short MA < long MA)
    """

    return sma_short < sma_long


# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def crossover(line1: pd.Series, line2: pd.Series) -> pd.Series:
    """
    Detect crossover: line1 crosses above line2

    Args:
        line1: First indicator series
        line2: Second indicator series

    Returns:
        Boolean series (True when crossover detected)
    """

    return (line1.shift(1) <= line2.shift(1)) & (line1 > line2)


def crossunder(line1: pd.Series, line2: pd.Series) -> pd.Series:
    """
    Detect crossunder: line1 crosses below line2

    Args:
        line1: First indicator series
        line2: Second indicator series

    Returns:
        Boolean series (True when crossunder detected)
    """

    return (line1.shift(1) >= line2.shift(1)) & (line1 < line2)
