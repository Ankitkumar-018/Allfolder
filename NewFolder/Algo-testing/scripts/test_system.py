#!/usr/bin/env python3
"""
System validation script - tests with synthetic data
Runs without requiring internet/yfinance
"""

import sys
import os
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.data_loader import generate_synthetic_ohlcv
from src.indicators import sma, ema, rsi, atr
from src.strategies.swing_strategy import SwingStrategy
from src.strategies.longterm_strategy import LongTermStrategy
from src.backtester import Backtester
from config import NIFTY_50_TICKERS, INITIAL_CAPITAL, TRANSACTION_COST_PCT


def test_indicators():
    """Test indicator calculations."""
    print("\n" + "="*60)
    print("TEST 1: Technical Indicators")
    print("="*60)

    # Generate synthetic price data
    np.random.seed(42)
    dates = pd.date_range('2023-01-01', periods=252)
    prices = 100 + np.cumsum(np.random.randn(252) * 0.5)

    df = pd.DataFrame({
        'Open': prices + np.random.randn(252) * 0.5,
        'High': prices + abs(np.random.randn(252) * 0.7),
        'Low': prices - abs(np.random.randn(252) * 0.7),
        'Close': prices,
        'Volume': np.random.randint(1000000, 5000000, 252)
    }, index=dates)

    # Test indicators
    sma_20 = sma(df['Close'], 20)
    ema_20 = ema(df['Close'], 20)
    rsi_14 = rsi(df['Close'], 14)
    atr_14 = atr(df, 14)

    print(f"✓ SMA(20) calculated: {sma_20.iloc[-1]:.2f}")
    print(f"✓ EMA(20) calculated: {ema_20.iloc[-1]:.2f}")
    print(f"✓ RSI(14) calculated: {rsi_14.iloc[-1]:.2f}")
    print(f"✓ ATR(14) calculated: {atr_14.iloc[-1]:.2f}")

    return df


def test_swing_strategy(df):
    """Test swing trading strategy."""
    print("\n" + "="*60)
    print("TEST 2: Swing Trading Strategy")
    print("="*60)

    strategy = SwingStrategy()
    signals = strategy.generate_signals(df)

    buy_signals = (signals['signal'] == 1).sum()
    sell_signals = (signals['signal'] == -1).sum()

    print(f"✓ Signals generated: {len(signals)} rows")
    print(f"✓ BUY signals found: {buy_signals}")
    print(f"✓ SELL signals found: {sell_signals}")

    latest = strategy.get_latest_signal(df)
    if latest:
        print(f"✓ Latest signal: {latest['signal']} @ {latest['entry']:.2f}")

    return signals


def test_longterm_strategy():
    """Test long-term delivery strategy."""
    print("\n" + "="*60)
    print("TEST 3: Long-Term Delivery Strategy")
    print("="*60)

    # Generate synthetic data for 10 stocks (3 years)
    np.random.seed(42)
    dates = pd.date_range('2021-01-01', periods=756)

    price_data = {}
    for i in range(10):
        prices = 100 + i*10 + np.cumsum(np.random.randn(756) * 0.3)
        price_data[f'STOCK{i}.NS'] = pd.DataFrame({
            'Open': prices + np.random.randn(756) * 0.5,
            'High': prices + abs(np.random.randn(756) * 0.7),
            'Low': prices - abs(np.random.randn(756) * 0.7),
            'Close': prices,
            'Volume': np.random.randint(1000000, 5000000, 756)
        }, index=dates)

    strategy = LongTermStrategy()
    df_ranked = strategy.rank_universe(price_data)

    print(f"✓ Universe ranked: {len(df_ranked)} stocks")
    print(f"✓ Top 3 stocks by score:")
    for idx, row in df_ranked.head(3).iterrows():
        print(f"   {row['ticker']:15} | Score: {row['composite_score']:7.3f}")

    portfolio = strategy.get_portfolio(price_data, max_positions=5)
    print(f"✓ Portfolio selected: {len(portfolio)} stocks")
    for ticker in portfolio:
        print(f"   - {ticker}")

    return price_data


def test_backtester(price_data):
    """Test backtester."""
    print("\n" + "="*60)
    print("TEST 4: Backtester Engine")
    print("="*60)

    # Use first 5 stocks for quick test
    test_data = dict(list(price_data.items())[:5])

    backtester = Backtester(
        test_data,
        strategy_config={'type': 'swing'},
        initial_capital=INITIAL_CAPITAL,
        transaction_cost_pct=TRANSACTION_COST_PCT
    )

    print("Running backtest (5 stocks, 3 years)...")
    results = backtester.run()

    metrics = results['metrics']
    equity_curve = results['equity_curve']

    print(f"✓ Backtest completed")
    print(f"✓ Daily bars processed: {len(equity_curve)}")
    print(f"✓ Total trades: {int(metrics['total_trades'])}")
    print(f"\nPerformance Summary:")
    print(f"  Total Return: {metrics['total_return_pct']:.2f}%")
    print(f"  CAGR: {metrics['cagr']:.2f}%")
    print(f"  Sharpe Ratio: {metrics['sharpe_ratio']:.2f}")
    print(f"  Max Drawdown: {metrics['max_drawdown']:.2f}%")
    print(f"  Final Equity: ₹{metrics['final_equity']:,.0f}")

    return results


def test_config():
    """Test configuration loading."""
    print("\n" + "="*60)
    print("TEST 0: Configuration")
    print("="*60)

    from config import (
        NIFTY_50_TICKERS, INITIAL_CAPITAL, RISK_PER_TRADE,
        MAX_POSITIONS_SHORT, MAX_POSITIONS_LONG, TRANSACTION_COST_PCT
    )

    print(f"✓ Nifty 50 stocks loaded: {len(NIFTY_50_TICKERS)}")
    print(f"  Tickers: {', '.join(NIFTY_50_TICKERS[:5])}...")
    print(f"✓ Initial Capital: ₹{INITIAL_CAPITAL:,.0f}")
    print(f"✓ Risk per Trade: {RISK_PER_TRADE*100:.1f}%")
    print(f"✓ Max Positions (Short): {MAX_POSITIONS_SHORT}")
    print(f"✓ Max Positions (Long): {MAX_POSITIONS_LONG}")
    print(f"✓ Transaction Cost: {TRANSACTION_COST_PCT*100:.2f}%")


def main():
    """Run all validation tests."""

    print("\n")
    print("╔" + "="*58 + "╗")
    print("║" + " "*10 + "SYSTEM VALIDATION TEST SUITE" + " "*20 + "║")
    print("║" + " "*58 + "║")
    print("║" + " Syntactic & Functional Validation (No Internet Required)" + " "*3 + "║")
    print("╚" + "="*58 + "╝")

    try:
        # Run tests
        test_config()
        df = test_indicators()
        test_swing_strategy(df)
        price_data = test_longterm_strategy()
        test_backtester(price_data)

        # Final report
        print("\n" + "="*60)
        print("ALL TESTS PASSED ✓")
        print("="*60)
        print("\nSystem is ready! Next steps:")
        print("  1. Run: python scripts/run_backtest.py")
        print("  2. Run: python scripts/generate_signals.py")
        print("  3. Check: output/backtest_report.html")
        print("\n")

        return 0

    except Exception as e:
        print(f"\n✗ TEST FAILED: {e}")
        import traceback
        traceback.print_exc()
        return 1


if __name__ == '__main__':
    sys.exit(main())
