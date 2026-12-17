"""
Data loader module for fetching Nifty 50 price data via yfinance
Handles caching, error handling, and data validation
"""

import os
import pandas as pd
import numpy as np
import yfinance as yf
from typing import Dict, Optional, Tuple
from datetime import datetime, timedelta
import sys

def fetch_data(
    ticker: str,
    start: str,
    end: str,
    cache_dir: str = 'data',
    use_cache: bool = True
) -> Optional[pd.DataFrame]:
    """
    Fetch OHLCV data for a single ticker from yfinance with caching.

    Args:
        ticker: Stock ticker (e.g., 'RELIANCE.NS')
        start: Start date (YYYY-MM-DD format)
        end: End date (YYYY-MM-DD format)
        cache_dir: Directory to cache CSV files
        use_cache: Whether to use cached data if available

    Returns:
        DataFrame with OHLCV data, or None if fetch fails after retry
    """

    os.makedirs(cache_dir, exist_ok=True)
    cache_file = os.path.join(cache_dir, f"{ticker.replace('.', '_')}.csv")

    # Try to use cached data if available and fresh enough
    if use_cache and os.path.exists(cache_file):
        try:
            df = pd.read_csv(cache_file, index_col=0, parse_dates=True)
            # Extend cache if end date is beyond cached data
            if pd.to_datetime(end) > df.index[-1]:
                # Fetch new data and append
                new_data = _fetch_from_yfinance(ticker, df.index[-1], pd.to_datetime(end))
                if new_data is not None and len(new_data) > 0:
                    df = pd.concat([df, new_data])
                    df.to_csv(cache_file)
            # Dedupe and sort index defensively
            df = df[~df.index.duplicated(keep='last')].sort_index()
            # Trim to requested window
            df = df.loc[(df.index >= pd.to_datetime(start)) & (df.index <= pd.to_datetime(end))]
            return df
        except Exception as e:
            print(f"Cache read failed for {ticker}: {e}, fetching fresh...")

    # Fetch fresh data
    df = _fetch_from_yfinance(ticker, pd.to_datetime(start), pd.to_datetime(end))

    if df is not None and len(df) > 0:
        # Dedupe and sort index defensively
        df = df[~df.index.duplicated(keep='last')].sort_index()
        # Save to cache
        df.to_csv(cache_file)
        return df
    else:
        print(f"Failed to fetch data for {ticker}")
        return None


def _fetch_from_yfinance(
    ticker: str,
    start: datetime,
    end: datetime
) -> Optional[pd.DataFrame]:
    """
    Internal function to fetch data from yfinance with retry logic.

    Args:
        ticker: Stock ticker
        start: Start datetime
        end: End datetime

    Returns:
        DataFrame or None
    """

    for attempt in range(2):  # Retry once on failure
        try:
            df = yf.download(
                ticker,
                start=start,
                end=end,
                progress=False,
                timeout=15,
                auto_adjust=True,
            )

            if df is None or len(df) == 0:
                if attempt == 0:
                    continue  # Retry
                return None

            # Modern yfinance returns MultiIndex columns like ('Open', 'TICKER').
            # Flatten by dropping the ticker level.
            if isinstance(df.columns, pd.MultiIndex):
                # If only one ticker, drop the second level
                df.columns = df.columns.get_level_values(0)

            # With auto_adjust=True, columns are: Open, High, Low, Close, Volume.
            required_cols = ['Open', 'High', 'Low', 'Close', 'Volume']
            if not all(col in df.columns for col in required_cols):
                if attempt == 0:
                    continue  # Retry
                return None

            # Drop NaNs
            df = df.dropna(subset=required_cols)
            if len(df) == 0:
                return None

            # Keep only the canonical columns and add Adj Close = Close
            df = df[required_cols].copy()
            df['Adj Close'] = df['Close']
            df = df[['Open', 'High', 'Low', 'Close', 'Adj Close', 'Volume']]

            return df

        except Exception as e:
            if attempt == 0:
                continue  # Retry
            print(f"Error fetching {ticker} (attempt {attempt + 1}): {e}")
            return None

    return None


def fetch_universe(
    tickers: list,
    start: str,
    end: str,
    cache_dir: str = 'data'
) -> Dict[str, pd.DataFrame]:
    """
    Fetch data for multiple tickers and return dict of DataFrames.

    Args:
        tickers: List of stock tickers
        start: Start date
        end: End date
        cache_dir: Cache directory

    Returns:
        Dictionary mapping ticker -> DataFrame
    """

    price_data = {}
    failed_tickers = []

    print(f"Fetching data for {len(tickers)} tickers from {start} to {end}...")

    for i, ticker in enumerate(tickers):
        print(f"  [{i+1}/{len(tickers)}] {ticker}...", end=' ')
        df = fetch_data(ticker, start, end, cache_dir)

        if df is not None and len(df) > 0:
            price_data[ticker] = df
            print("OK")
        else:
            failed_tickers.append(ticker)
            print("FAILED")

    if failed_tickers:
        print(f"\nWarning: Failed to fetch {len(failed_tickers)}/{len(tickers)} tickers:")
        print(f"  {', '.join(failed_tickers)}")

    print(f"Successfully loaded {len(price_data)} tickers\n")

    return price_data


def generate_synthetic_ohlcv(
    ticker: str,
    start_date: datetime,
    end_date: datetime,
    initial_price: float = 100,
    annual_return: float = 0.10,
    annual_volatility: float = 0.25,
    seed: Optional[int] = None
) -> pd.DataFrame:
    """
    Generate synthetic OHLCV data using Geometric Brownian Motion.
    Used as fallback when yfinance is unavailable (sandbox environment).

    Args:
        ticker: Stock ticker (for naming)
        start_date: Start date
        end_date: End date
        initial_price: Starting price
        annual_return: Expected annual return (drift)
        annual_volatility: Annual volatility
        seed: Random seed for reproducibility

    Returns:
        DataFrame with synthetic OHLCV data
    """

    if seed is not None:
        np.random.seed(seed)

    dates = pd.bdate_range(start=start_date, end=end_date)
    num_days = len(dates)

    # GBM parameters (daily)
    dt = 1/252  # Daily steps (trading days per year)
    mu = annual_return * dt
    sigma = annual_volatility * np.sqrt(dt)

    # Generate log returns
    Z = np.random.normal(0, 1, num_days)
    log_returns = mu + sigma * Z

    # Generate prices
    prices = initial_price * np.exp(np.cumsum(log_returns))

    # Generate OHLC from close prices
    data = []
    for i, date in enumerate(dates):
        close = prices[i]
        # Random intraday moves
        high_move = np.random.uniform(0, 0.02)
        low_move = np.random.uniform(0, 0.02)
        open_move = np.random.uniform(-0.015, 0.015)

        open_price = close * (1 + open_move)
        high = max(open_price, close) * (1 + high_move)
        low = min(open_price, close) * (1 - low_move)
        volume = np.random.randint(1000000, 10000000)

        data.append({
            'Date': date,
            'Open': open_price,
            'High': high,
            'Low': low,
            'Close': close,
            'Adj Close': close,
            'Volume': volume
        })

    df = pd.DataFrame(data)
    df.set_index('Date', inplace=True)

    return df
