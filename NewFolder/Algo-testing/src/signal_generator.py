"""
Daily signal generation for both swing and long-term strategies
"""

import pandas as pd
import numpy as np
from datetime import datetime
import os
from typing import Dict
from src.data_loader import fetch_data, fetch_universe
from src.strategies.swing_strategy import SwingStrategy
from src.strategies.longterm_strategy import LongTermStrategy
from src.risk_manager import position_size
from config import NIFTY_50_TICKERS, INITIAL_CAPITAL, RISK_PER_TRADE

def generate_daily_signals(
    date: pd.Timestamp = None,
    output_dir: str = 'output'
) -> Dict:
    """
    Generate trading signals for current date.

    Args:
        date: Date to generate signals for (default: today)
        output_dir: Output directory for signal CSVs

    Returns:
        Dict with swing_signals and longterm_signals DataFrames
    """

    if date is None:
        date = pd.Timestamp.now()

    os.makedirs(output_dir, exist_ok=True)

    # Fetch latest data
    print(f"Fetching latest data for {len(NIFTY_50_TICKERS)} tickers...")
    price_data = fetch_universe(
        NIFTY_50_TICKERS,
        start='2022-01-01',  # 4 years of history
        end=date.strftime('%Y-%m-%d')
    )

    if len(price_data) == 0:
        print("ERROR: Could not fetch any data")
        return {'swing_signals': pd.DataFrame(), 'longterm_signals': pd.DataFrame()}

    # Generate swing signals
    print("\nGenerating SWING TRADING signals...")
    swing_strategy = SwingStrategy()
    swing_signals = []

    for ticker, df in price_data.items():
        try:
            signals = swing_strategy.generate_signals(df)
            latest_signal = swing_strategy.get_latest_signal(df)

            if latest_signal and latest_signal['signal'] == 1:  # BUY signal
                # Calculate position size
                entry = latest_signal['entry']
                stop = latest_signal['stop_loss']
                shares = position_size(INITIAL_CAPITAL, entry, stop, RISK_PER_TRADE)
                notional = shares * entry

                swing_signals.append({
                    'ticker': ticker,
                    'signal': 'BUY',
                    'date': latest_signal['date'],
                    'entry_price': entry,
                    'stop_loss': stop,
                    'target': latest_signal['target'],
                    'position_size_shares': shares,
                    'notional_rupees': notional,
                    'risk_reward_ratio': (latest_signal['target'] - entry) / (entry - stop) if entry > stop else 0,
                    'reason': latest_signal['reason']
                })
        except Exception as e:
            print(f"  Error processing {ticker}: {e}")

    df_swing = pd.DataFrame(swing_signals)
    if len(df_swing) > 0:
        df_swing = df_swing.sort_values('risk_reward_ratio', ascending=False)
        df_swing.to_csv(f"{output_dir}/swing_signals_{date.strftime('%Y%m%d')}.csv", index=False)
        print(f"Found {len(df_swing)} SWING BUY signals")
    else:
        print("No SWING BUY signals found")

    # Generate long-term signals
    print("\nGenerating LONG-TERM DELIVERY signals...")
    longterm_strategy = LongTermStrategy()

    try:
        portfolio = longterm_strategy.get_portfolio(price_data)

        if len(portfolio) > 0:
            # Get rankings for context
            df_rankings = longterm_strategy.rank_universe(price_data)
            df_rankings = df_rankings.head(20)  # Top 20 for reference

            df_rankings.to_csv(f"{output_dir}/longterm_rankings_{date.strftime('%Y%m%d')}.csv", index=False)

            print(f"Current portfolio (top {len(portfolio)} stocks):")
            for i, ticker in enumerate(portfolio, 1):
                row = df_rankings[df_rankings['ticker'] == ticker]
                if len(row) > 0:
                    print(f"  {i}. {ticker:15} | Score: {row['composite_score'].values[0]:7.3f}")
        else:
            print("LONG-TERM: RISK-OFF MODE (Nifty < 200 DMA) - Hold cash")

    except Exception as e:
        print(f"Error generating long-term signals: {e}")
        df_rankings = pd.DataFrame()

    return {
        'swing_signals': df_swing if len(df_swing) > 0 else pd.DataFrame(),
        'longterm_signals': df_rankings if len(df_rankings) > 0 else pd.DataFrame(),
        'date': date
    }


def print_signal_summary(signals: Dict):
    """
    Print a pretty summary of generated signals.

    Args:
        signals: Dict from generate_daily_signals()
    """

    print("\n" + "="*80)
    print(f"TRADING SIGNALS SUMMARY | {signals['date'].strftime('%Y-%m-%d')}")
    print("="*80)

    # Swing signals
    df_swing = signals['swing_signals']
    if len(df_swing) > 0:
        print(f"\nSWING TRADING SIGNALS ({len(df_swing)} BUY opportunities):")
        print("-" * 80)
        for idx, row in df_swing.iterrows():
            print(f"\nTicker: {row['ticker']}")
            print(f"  Entry: ₹{row['entry_price']:.2f}")
            print(f"  Stop Loss: ₹{row['stop_loss']:.2f}")
            print(f"  Target: ₹{row['target']:.2f}")
            print(f"  Position Size: {row['position_size_shares']} shares (₹{row['notional_rupees']:.0f})")
            print(f"  Risk:Reward: 1:{row['risk_reward_ratio']:.2f}")
    else:
        print("\nSWING TRADING: No BUY signals today")

    # Long-term portfolio
    df_longterm = signals['longterm_signals']
    if len(df_longterm) > 0:
        print(f"\nLONG-TERM DELIVERY PORTFOLIO (Top candidates):")
        print("-" * 80)
        for idx, row in df_longterm.head(8).iterrows():
            print(f"{row['ticker']:15} | Score: {row['composite_score']:7.3f} | Momentum: {row['momentum_12_1']:6.2%} | Vol: {row['volatility_inv']:5.2f}")
    else:
        print("\nLONG-TERM: RISK-OFF MODE - Hold cash")

    print("\n" + "="*80)
