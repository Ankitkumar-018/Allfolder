"""
Swing Trading Strategy
Short-term (3-30 days) technical analysis based trading signals
"""

import pandas as pd
import numpy as np
from src.indicators import sma, ema, rsi, atr
from typing import Dict, Optional

class SwingStrategy:
    """
    Swing trading strategy using technical analysis signals.

    Buy Conditions (ALL must be true):
    1. 20 EMA > 50 EMA (uptrend)
    2. RSI(14) between 50-70 (momentum, not overbought)
    3. Close > 200 SMA (long-term filter)
    4. Volume > 1.2 × 20-day avg volume

    Exit Conditions:
    - Close < 20 EMA AND RSI < 50 (downtrend reversal)
    - Hit stop loss (2× ATR below entry)
    - Hit target (3× ATR above entry) = 1.5:1 RR
    - 30 days elapsed without action
    """

    def __init__(self):
        self.name = "Swing Strategy"

    def generate_signals(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Generate buy/sell signals for a given stock's OHLCV data.

        Args:
            df: DataFrame with columns ['Open', 'High', 'Low', 'Close', 'Volume']

        Returns:
            DataFrame with columns:
            - signal: 1 for BUY, -1 for SELL, 0 for HOLD
            - entry: Suggested entry price
            - stop_loss: Suggested stop loss price
            - target: Suggested target price (1.5:1 R:R minimum)
            - signal_reason: Text explanation of signal
        """

        if len(df) < 200:
            # Need at least 200 days for 200 SMA
            return pd.DataFrame(index=df.index, columns=['signal', 'entry', 'stop_loss', 'target', 'signal_reason'])

        # Make a copy to avoid modifying original
        data = df.copy()

        # Compute indicators
        data['ema_20'] = ema(data['Close'], 20)
        data['ema_50'] = ema(data['Close'], 50)
        data['sma_200'] = sma(data['Close'], 200)
        data['rsi_14'] = rsi(data['Close'], 14)
        data['atr_14'] = atr(data, 14)
        data['volume_avg_20'] = data['Volume'].rolling(window=20).mean()

        # Initialize signal columns
        data['signal'] = 0
        data['entry'] = np.nan
        data['stop_loss'] = np.nan
        data['target'] = np.nan
        data['signal_reason'] = ""

        # Generate signals
        for i in range(200, len(data)):
            close = data['Close'].iloc[i]
            ema20 = data['ema_20'].iloc[i]
            ema50 = data['ema_50'].iloc[i]
            sma200 = data['sma_200'].iloc[i]
            rsi14 = data['rsi_14'].iloc[i]
            atr14 = data['atr_14'].iloc[i]
            volume = data['Volume'].iloc[i]
            volume_avg = data['volume_avg_20'].iloc[i]

            # BUY signal conditions
            cond1 = ema20 > ema50  # Uptrend
            cond2 = 50 <= rsi14 <= 70  # Momentum, not overbought
            cond3 = close > sma200  # Long-term uptrend filter
            cond4 = volume > 1.2 * volume_avg  # Volume confirmation

            if cond1 and cond2 and cond3 and cond4:
                stop_loss = close - (2 * atr14)
                target = close + (3 * atr14)

                data.at[data.index[i], 'signal'] = 1
                data.at[data.index[i], 'entry'] = close
                data.at[data.index[i], 'stop_loss'] = max(stop_loss, close * 0.95)  # Minimum 5% below
                data.at[data.index[i], 'target'] = target
                data.at[data.index[i], 'signal_reason'] = (
                    f"BUY: EMA20>{ema20:.0f} > EMA50>{ema50:.0f}, RSI={rsi14:.1f}, Vol={volume/volume_avg:.1f}x"
                )

            # SELL signal conditions (exit existing swing positions)
            elif (close < ema20) and (rsi14 < 50):
                data.at[data.index[i], 'signal'] = -1
                data.at[data.index[i], 'entry'] = close
                data.at[data.index[i], 'signal_reason'] = (
                    f"SELL: Close<EMA20, RSI={rsi14:.1f} (downtrend reversal)"
                )

        return data[['signal', 'entry', 'stop_loss', 'target', 'signal_reason']]

    def get_latest_signal(self, df: pd.DataFrame) -> Optional[Dict]:
        """
        Get the most recent signal from a DataFrame.

        Args:
            df: DataFrame output from generate_signals()

        Returns:
            Dict with signal info or None if no valid signal
        """

        signals_df = self.generate_signals(df)

        if signals_df is None or len(signals_df) == 0:
            return None

        # Get last row with signal
        for i in range(len(signals_df) - 1, -1, -1):
            row = signals_df.iloc[i]
            if row['signal'] != 0:
                return {
                    'date': signals_df.index[i],
                    'signal': row['signal'],
                    'entry': row['entry'],
                    'stop_loss': row['stop_loss'],
                    'target': row['target'],
                    'reason': row['signal_reason']
                }

        return None
