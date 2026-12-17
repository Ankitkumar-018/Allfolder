"""
Unit tests for trading strategies and indicators
"""

import unittest
import pandas as pd
import numpy as np
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.indicators import sma, ema, rsi, atr, macd, bollinger_bands
from src.strategies.swing_strategy import SwingStrategy
from src.strategies.longterm_strategy import LongTermStrategy


class TestIndicators(unittest.TestCase):
    """Test technical indicators."""

    def setUp(self):
        """Create synthetic price data."""
        np.random.seed(42)
        prices = 100 + np.cumsum(np.random.randn(252))
        self.prices = pd.Series(prices)

    def test_sma(self):
        """Test Simple Moving Average."""
        sma_20 = sma(self.prices, 20)
        self.assertEqual(len(sma_20), len(self.prices))
        self.assertTrue(pd.isna(sma_20.iloc[0]))
        self.assertFalse(pd.isna(sma_20.iloc[25]))

    def test_ema(self):
        """Test Exponential Moving Average."""
        ema_20 = ema(self.prices, 20)
        self.assertEqual(len(ema_20), len(self.prices))
        self.assertFalse(pd.isna(ema_20.iloc[20]))

    def test_rsi(self):
        """Test RSI calculation."""
        rsi_values = rsi(self.prices, 14)
        self.assertEqual(len(rsi_values), len(self.prices))
        # RSI should be between 0 and 100 (excluding NaN)
        valid_rsi = rsi_values.dropna()
        self.assertTrue((valid_rsi >= 0).all() and (valid_rsi <= 100).all())

    def test_macd(self):
        """Test MACD calculation."""
        macd_line, signal_line, histogram = macd(self.prices)
        self.assertEqual(len(macd_line), len(self.prices))
        self.assertEqual(len(signal_line), len(self.prices))
        self.assertEqual(len(histogram), len(self.prices))

    def test_bollinger_bands(self):
        """Test Bollinger Bands."""
        upper, middle, lower = bollinger_bands(self.prices, 20, 2)
        self.assertEqual(len(upper), len(self.prices))
        # Upper should be > middle > lower
        valid_idx = ~upper.isna()
        self.assertTrue((upper[valid_idx] > middle[valid_idx]).all())
        self.assertTrue((middle[valid_idx] > lower[valid_idx]).all())

    def test_atr(self):
        """Test ATR calculation."""
        df = pd.DataFrame({
            'High': self.prices * 1.02,
            'Low': self.prices * 0.98,
            'Close': self.prices
        })
        atr_values = atr(df, 14)
        self.assertEqual(len(atr_values), len(df))
        # ATR should be positive
        self.assertTrue((atr_values.dropna() > 0).all())


class TestSwingStrategy(unittest.TestCase):
    """Test swing trading strategy."""

    def setUp(self):
        """Create synthetic OHLCV data."""
        np.random.seed(42)
        dates = pd.date_range('2020-01-01', periods=300)

        # Generate realistic OHLCV
        closes = 100 + np.cumsum(np.random.randn(300) * 0.5)
        self.df = pd.DataFrame({
            'Open': closes + np.random.randn(300) * 0.5,
            'High': closes + abs(np.random.randn(300) * 0.7),
            'Low': closes - abs(np.random.randn(300) * 0.7),
            'Close': closes,
            'Volume': np.random.randint(1000000, 5000000, 300)
        }, index=dates)

    def test_signal_generation(self):
        """Test that strategy generates signals."""
        strategy = SwingStrategy()
        signals = strategy.generate_signals(self.df)

        # Should return DataFrame with required columns
        self.assertIn('signal', signals.columns)
        self.assertIn('entry', signals.columns)
        self.assertIn('stop_loss', signals.columns)
        self.assertIn('target', signals.columns)

        # Signals should be 0, 1, or -1
        valid_signals = signals['signal'].dropna()
        self.assertTrue(valid_signals.isin([0, 1, -1]).all())

    def test_latest_signal(self):
        """Test getting the latest signal."""
        strategy = SwingStrategy()
        signals_df = self.df.copy()
        latest = strategy.get_latest_signal(signals_df)

        # Should return None or dict
        if latest is not None:
            self.assertIn('signal', latest)
            self.assertIn('entry', latest)
            self.assertIn('stop_loss', latest)
            self.assertIn('target', latest)


class TestLongTermStrategy(unittest.TestCase):
    """Test long-term delivery strategy."""

    def setUp(self):
        """Create synthetic price data for multiple tickers."""
        np.random.seed(42)
        dates = pd.date_range('2018-01-01', periods=756)  # 3 years

        self.price_data = {}
        for i in range(5):
            closes = 100 + i*10 + np.cumsum(np.random.randn(756) * 0.3)
            self.price_data[f'STOCK{i}.NS'] = pd.DataFrame({
                'Open': closes + np.random.randn(756) * 0.5,
                'High': closes + abs(np.random.randn(756) * 0.7),
                'Low': closes - abs(np.random.randn(756) * 0.7),
                'Close': closes,
                'Volume': np.random.randint(1000000, 5000000, 756)
            }, index=dates)

    def test_ranking(self):
        """Test stock ranking."""
        strategy = LongTermStrategy()
        df_ranked = strategy.rank_universe(self.price_data)

        # Should return DataFrame with required columns
        self.assertIn('ticker', df_ranked.columns)
        self.assertIn('composite_score', df_ranked.columns)

    def test_portfolio_selection(self):
        """Test portfolio selection."""
        strategy = LongTermStrategy()
        portfolio = strategy.get_portfolio(self.price_data, max_positions=3)

        # Should return list of tickers
        self.assertIsInstance(portfolio, list)
        # Should not exceed max_positions
        self.assertLessEqual(len(portfolio), 3)


class TestDataIntegrity(unittest.TestCase):
    """Test data handling and edge cases."""

    def test_empty_dataframe(self):
        """Test handling of empty data."""
        empty_df = pd.DataFrame()
        strategy = SwingStrategy()
        signals = strategy.generate_signals(empty_df)
        self.assertEqual(len(signals), 0)

    def test_insufficient_history(self):
        """Test handling of insufficient historical data."""
        short_df = pd.DataFrame({
            'Open': [100, 101, 102],
            'High': [101, 102, 103],
            'Low': [99, 100, 101],
            'Close': [100.5, 101.5, 102.5],
            'Volume': [1000000, 1000000, 1000000]
        })

        strategy = SwingStrategy()
        signals = strategy.generate_signals(short_df)
        # Should handle gracefully without crashing
        self.assertIsNotNone(signals)

    def test_nan_handling(self):
        """Test handling of NaN values."""
        df = pd.DataFrame({
            'Open': [100, np.nan, 102],
            'High': [101, 102, 103],
            'Low': [99, 100, 101],
            'Close': [100.5, 101.5, 102.5],
            'Volume': [1000000, 1000000, 1000000]
        })

        strategy = SwingStrategy()
        signals = strategy.generate_signals(df)
        # Should not crash
        self.assertIsNotNone(signals)


def run_tests():
    """Run all tests."""
    unittest.main(argv=[''], exit=False, verbosity=2)


if __name__ == '__main__':
    run_tests()
