"""
Long-term Delivery Strategy
Buy-and-hold (3-12 months) quality-momentum based stock selection
Monthly rebalancing with risk-off rules
"""

import pandas as pd
import numpy as np
from src.indicators import sma, momentum_12_1, volatility
from typing import Dict, List, Optional

class LongTermStrategy:
    """
    Long-term delivery strategy using quality-momentum factor approach.

    Portfolio Rules:
    - Hold top 8 stocks by composite score (monthly rebalance)
    - Stocks must pass trend filter: Close > 200 SMA AND 50 SMA > 200 SMA
    - Risk-off: if Nifty 50 < 200 DMA, hold cash (zero positions)

    Scoring (monthly):
    - 60% weight: 12-month momentum (excluding recent month)
    - 20% weight: inverse volatility (low-vol bonus)
    - 20% weight: 6-month relative strength vs Nifty 50
    """

    def __init__(self):
        self.name = "Long-Term Delivery Strategy"
        self.top_n = 8

    def rank_universe(
        self,
        price_data: Dict[str, pd.DataFrame],
        benchmark_data: Optional[pd.DataFrame] = None
    ) -> pd.DataFrame:
        """
        Rank universe of stocks by composite score.

        Args:
            price_data: Dict mapping ticker -> DataFrame with OHLCV
            benchmark_data: Optional Nifty 50 data for relative strength calculation

        Returns:
            DataFrame with columns:
            - ticker
            - composite_score
            - momentum_12_1
            - volatility_inv
            - relative_strength
            - date (as of)
        """

        scores = []

        for ticker, df in price_data.items():
            if len(df) < 252:
                # Need at least 1 year of data
                continue

            close = df['Close']
            high = df['High']
            low = df['Low']

            # Trend filter: must be above 200 SMA
            sma200 = sma(close, 200)
            sma50 = sma(close, 50)

            if len(df) > 200 and (close.iloc[-1] < sma200.iloc[-1] or sma50.iloc[-1] < sma200.iloc[-1]):
                # Downtrend, skip this stock
                continue

            # 1. 12-month momentum (excluding last month)
            mom = momentum_12_1(close)
            momentum_score = mom.iloc[-1] if not np.isnan(mom.iloc[-1]) else 0

            # 2. Inverse volatility (low volatility bonus)
            vol = volatility(close, 20)
            vol_current = vol.iloc[-1] if not np.isnan(vol.iloc[-1]) else 1.0

            # Normalize: lower volatility = higher score
            # Use 0.5 as baseline (50% annual volatility)
            if vol_current > 0:
                volatility_score = 0.5 / vol_current  # Invert: higher vol = lower score
                volatility_score = min(volatility_score, 2.0)  # Cap at 2x
            else:
                volatility_score = 1.0

            # 3. 6-month relative strength vs Nifty
            relative_strength = 0  # Default
            if benchmark_data is not None and len(benchmark_data) > 126:
                stock_return_6m = (close.iloc[-1] / close.iloc[-126]) - 1
                bench_return_6m = (benchmark_data['Close'].iloc[-1] / benchmark_data['Close'].iloc[-126]) - 1

                if bench_return_6m != 0:
                    relative_strength = stock_return_6m / bench_return_6m

            # Composite score
            composite = (
                0.60 * momentum_score +
                0.20 * (volatility_score - 1.0) +  # Normalize around 0
                0.20 * relative_strength
            )

            scores.append({
                'ticker': ticker,
                'composite_score': composite,
                'momentum_12_1': momentum_score,
                'volatility_inv': volatility_score,
                'relative_strength': relative_strength,
                'date': df.index[-1]
            })

        if len(scores) == 0:
            return pd.DataFrame()

        df_scores = pd.DataFrame(scores)
        df_scores = df_scores.sort_values('composite_score', ascending=False)

        return df_scores

    def get_portfolio(
        self,
        price_data: Dict[str, pd.DataFrame],
        benchmark_data: Optional[pd.DataFrame] = None,
        max_positions: int = 8
    ) -> List[str]:
        """
        Get list of tickers for current month's portfolio.

        Args:
            price_data: Dict of price DataFrames
            benchmark_data: Nifty 50 benchmark
            max_positions: Maximum holdings

        Returns:
            List of top N tickers by score
        """

        # Check risk-off condition: if Nifty < 200 DMA, return empty (hold cash)
        if benchmark_data is not None and len(benchmark_data) > 200:
            nifty_close = benchmark_data['Close']
            nifty_sma200 = sma(nifty_close, 200)

            if nifty_close.iloc[-1] < nifty_sma200.iloc[-1]:
                # Risk-off mode: hold cash
                return []

        # Rank and return top N
        df_scores = self.rank_universe(price_data, benchmark_data)

        if len(df_scores) == 0:
            return []

        return df_scores.head(max_positions)['ticker'].tolist()

    def should_rebalance(self, current_date: pd.Timestamp) -> bool:
        """
        Check if today is a rebalance day (last trading day of month).

        Args:
            current_date: Current date

        Returns:
            True if should rebalance
        """

        # Simplified: check if it's the last few trading days of month
        # In production, would check actual trading calendar
        if current_date.day >= 25:
            # Check if next day is new month
            next_day = current_date + pd.Timedelta(days=1)
            if next_day.month != current_date.month:
                return True

        return False
