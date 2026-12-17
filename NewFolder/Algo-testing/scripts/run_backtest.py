#!/usr/bin/env python3
"""
Main backtest runner script
Loads data, runs backtester, generates report
"""

import sys
import argparse
import pandas as pd
from datetime import datetime
import os

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from config import (
    NIFTY_50_TICKERS, BENCHMARK_TICKER, INITIAL_CAPITAL, TRANSACTION_COST_PCT,
    BACKTEST_START, BACKTEST_END, DATA_CACHE_DIR, OUTPUT_DIR
)
from src.data_loader import fetch_universe, fetch_data, generate_synthetic_ohlcv
from src.backtester import Backtester
from src.reporter import generate_html_report


def run_backtest(args):
    """
    Run the backtest with specified parameters.

    Args:
        args: Parsed command-line arguments
    """

    print("="*80)
    print("ALGORITHMIC TRADING SYSTEM - BACKTEST ENGINE")
    print("="*80)

    # Parse date arguments
    start_date = args.start if args.start else BACKTEST_START
    end_date = args.end if args.end else BACKTEST_END
    capital = args.capital if args.capital else INITIAL_CAPITAL

    print(f"\nBacktest Configuration:")
    print(f"  Period: {start_date} to {end_date}")
    print(f"  Initial Capital: ₹{capital:,.0f}")
    print(f"  Strategy: {args.strategy}")
    print(f"  Transaction Cost: {TRANSACTION_COST_PCT*100:.2f}%")
    print()

    # Fetch data
    print("Fetching price data...")
    price_data = fetch_universe(NIFTY_50_TICKERS, start_date, end_date, DATA_CACHE_DIR)

    if len(price_data) == 0:
        print("\nWARNING: No real data available. Generating synthetic data...")
        # Fallback to synthetic data
        for i, ticker in enumerate(NIFTY_50_TICKERS[:15], 1):  # Generate synthetic for 15 tickers as demo
            print(f"  Generating {ticker}...", end=' ')
            try:
                df = generate_synthetic_ohlcv(
                    ticker,
                    pd.to_datetime(start_date),
                    pd.to_datetime(end_date),
                    initial_price=100 + i*10,
                    annual_return=0.12,
                    annual_volatility=0.22,
                    seed=42 + i
                )
                price_data[ticker] = df
                print("OK")
            except Exception as e:
                print(f"FAILED ({e})")

    if len(price_data) == 0:
        print("ERROR: Could not load any data. Exiting.")
        return

    print(f"\nLoaded data for {len(price_data)} tickers")

    # Fetch benchmark
    print("\nFetching benchmark data...")
    benchmark_data = fetch_data(BENCHMARK_TICKER, start_date, end_date, DATA_CACHE_DIR)

    if benchmark_data is None:
        print("WARNING: Could not fetch benchmark. Generating synthetic Nifty 50...")
        benchmark_data = generate_synthetic_ohlcv(
            BENCHMARK_TICKER,
            pd.to_datetime(start_date),
            pd.to_datetime(end_date),
            initial_price=5000,
            annual_return=0.14,
            annual_volatility=0.18,
            seed=100
        )

    # Create backtester
    print("\nInitializing backtester...")
    backtester = Backtester(
        price_data,
        strategy_config={'type': args.strategy},
        initial_capital=capital,
        transaction_cost_pct=TRANSACTION_COST_PCT,
        benchmark_data=benchmark_data,
    )

    # Run backtest
    print(f"Running {args.strategy} backtest...")
    results = backtester.run()

    # Print results
    print("\n" + "="*80)
    print("BACKTEST RESULTS")
    print("="*80)

    metrics = results['metrics']

    print(f"\nPerformance Metrics:")
    print(f"  Total Return:          {metrics['total_return_pct']:>10.2f}%")
    print(f"  CAGR:                  {metrics['cagr']:>10.2f}%")
    print(f"  Annual Volatility:     {metrics['annual_volatility']:>10.2f}%")
    print(f"  Sharpe Ratio:          {metrics['sharpe_ratio']:>10.2f}")
    print(f"  Sortino Ratio:         {metrics['sortino_ratio']:>10.2f}")
    print(f"  Max Drawdown:          {metrics['max_drawdown']:>10.2f}%")
    print(f"  Final Equity:          ₹{metrics['final_equity']:>12,.0f}")

    print(f"\nTrading Statistics:")
    print(f"  Total Trades:          {int(metrics['total_trades']):>10}")
    print(f"  Winning Trades:        {int(metrics['winning_trades']):>10}")
    print(f"  Win Rate:              {metrics['win_rate']:>10.2f}%")
    print(f"  Average Win:           ₹{metrics['avg_win']:>12,.2f}")
    print(f"  Average Loss:          ₹{metrics['avg_loss']:>12,.2f}")
    print(f"  Profit Factor:         {metrics['profit_factor']:>10.2f}")

    # Generate report
    print(f"\nGenerating HTML report...")
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    report_path = generate_html_report(results, benchmark_data, f"{OUTPUT_DIR}/backtest_report.html")
    print(f"Report saved to: {report_path}")

    print("\n" + "="*80)
    print("Backtest completed successfully!")
    print("="*80)

    return results


def main():
    """Parse arguments and run backtest."""

    parser = argparse.ArgumentParser(
        description='Run algorithmic trading backtest on Nifty 50 stocks'
    )

    parser.add_argument(
        '--strategy',
        choices=['swing', 'longterm', 'both'],
        default='both',
        help='Strategy to backtest (default: both)'
    )

    parser.add_argument(
        '--start',
        default=None,
        help=f'Start date (YYYY-MM-DD, default: {BACKTEST_START})'
    )

    parser.add_argument(
        '--end',
        default=None,
        help=f'End date (YYYY-MM-DD, default: {BACKTEST_END})'
    )

    parser.add_argument(
        '--capital',
        type=float,
        default=None,
        help=f'Initial capital in ₹ (default: {INITIAL_CAPITAL})'
    )

    args = parser.parse_args()

    # Run backtest
    results = run_backtest(args)

    return 0 if results else 1


if __name__ == '__main__':
    sys.exit(main())
