#!/usr/bin/env python3
"""
Daily signal generation script
Run this daily to get trading signals for Nifty 50 stocks
"""

import sys
import os
from datetime import datetime
import pandas as pd

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.signal_generator import generate_daily_signals, print_signal_summary


def main():
    """Generate and print daily trading signals."""

    print("\n" + "="*80)
    print("NIFTY 50 TRADING SIGNALS GENERATOR")
    print("="*80 + "\n")

    try:
        # Generate signals for today
        signals = generate_daily_signals(date=pd.Timestamp.now(), output_dir='output')

        # Print summary
        print_signal_summary(signals)

        print(f"\nSignals saved to output/ directory:")
        print(f"  - swing_signals_{datetime.now().strftime('%Y%m%d')}.csv")
        print(f"  - longterm_rankings_{datetime.now().strftime('%Y%m%d')}.csv")

    except Exception as e:
        print(f"ERROR: {e}")
        import traceback
        traceback.print_exc()
        return 1

    return 0


if __name__ == '__main__':
    sys.exit(main())
