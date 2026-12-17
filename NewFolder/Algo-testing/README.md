# Nifty 50 Algorithmic Trading System

एक complete Python algorithmic trading system है यह Nifty 50 equities के लिए (cash delivery only, कोई F&O nahi).

## What is this?

Yeh system do strategies implement करता है:

1. **Swing Strategy (3-30 days)** - Short-term technical analysis signals
2. **Long-Term Delivery Strategy (3-12 months)** - Quality-momentum based stock selection with monthly rebalancing

Features:
- Free data via yfinance
- Full backtester with realistic transaction costs (0.15%)
- Daily signal generation
- Beautiful HTML reports with charts
- Risk management (position sizing, drawdown limits)
- No live trading yet (manual signals only)

## Installation

### 1. Python Install करना

Ensure Python 3.8+ installed है. Check करो:
```bash
python3 --version
```

### 2. Dependencies Install करना

```bash
cd /Users/inno/Desktop/Algo-testing
pip install -r requirements.txt --break-system-packages
```

Or using pip3:
```bash
pip3 install -r requirements.txt
```

## Quick Start

### Run Your First Backtest

```bash
python scripts/run_backtest.py --strategy both --start 2018-01-01 --end 2025-12-31
```

यह:
- 2018 से 2025 तक का data download करेगा
- Both strategies backtest करेगा
- Performance metrics print करेगा
- HTML report save करेगा (`output/backtest_report.html`)

### Generate Today's Trading Signals

```bash
python scripts/generate_signals.py
```

यह:
- Latest price data fetch करेगा
- Swing trading BUY signals generate करेगा
- Long-term portfolio candidates rank करेगा
- CSV files save करेगा (`output/swing_signals_YYYYMMDD.csv`)

## How to Use

### 1. Backtest करो (पिछले data पर test करना)

```bash
# Simple backtest (default dates)
python scripts/run_backtest.py

# Custom date range
python scripts/run_backtest.py --start 2015-01-01 --end 2024-12-31

# Custom capital
python scripts/run_backtest.py --capital 500000  # ₹5L starting capital

# Specific strategy
python scripts/run_backtest.py --strategy swing    # Only swing
python scripts/run_backtest.py --strategy longterm # Only long-term
```

### 2. Daily Signals लो

```bash
python scripts/generate_signals.py
```

Output files:
- `output/swing_signals_20260502.csv` - Today's swing trading opportunities
- `output/longterm_rankings_20260502.csv` - Long-term portfolio candidates

### 3. Signals को Broker App में Use करो

Manually enter करो अपने broker app में (Angel One, Zerodha, etc.):
- **Entry Price**: signals CSV से
- **Stop Loss**: Auto-calculated (₹ में)
- **Target**: Risk:Reward ratio = 1.5:1 minimum

Example: अगर RELIANCE दे रहा है:
```
Entry: ₹2850
Stop Loss: ₹2750
Target: ₹2980
```

तो ₹2850 पर buy करो, ₹2750 पर stop रखो, ₹2980 target लो.

## Project Structure

```
Algo-testing/
├── config.py                 # सभी settings (Nifty 50 list, capital, costs, etc)
├── requirements.txt          # Python dependencies
├── README.md                 # यह file
├── SETUP_GUIDE.md           # Detailed installation guide
│
├── src/
│   ├── __init__.py
│   ├── data_loader.py       # yfinance से data fetch करना
│   ├── indicators.py        # Technical indicators (SMA, EMA, RSI, ATR, etc)
│   ├── risk_manager.py      # Position sizing और risk limits
│   ├── backtester.py        # Core backtest engine
│   ├── signal_generator.py  # Daily signals generate करना
│   ├── reporter.py          # HTML reports बनाना
│   │
│   └── strategies/
│       ├── __init__.py
│       ├── swing_strategy.py      # 3-30 day swing trades
│       └── longterm_strategy.py   # 3-12 month delivery holdings
│
├── scripts/
│   ├── run_backtest.py      # Backtest script (main entry point)
│   └── generate_signals.py  # Daily signals script
│
├── tests/
│   └── test_strategies.py   # Unit tests
│
├── data/                    # (Auto-created) yfinance cache
├── output/                  # (Auto-created) Reports और signals
└── README.md
```

## Strategy Details

### Swing Strategy (Short-term)

**BUY जब सब conditions true हों:**
1. 20 EMA > 50 EMA (uptrend में है)
2. RSI(14) = 50-70 range (momentum, overbought नहीं)
3. Close > 200 SMA (long-term filter)
4. Volume > 1.2x average (volume confirm)

**Stop Loss**: Close - 2×ATR
**Target**: Close + 3×ATR (कम से कम 1.5:1 risk:reward)

**EXIT जब:**
- Close < 20 EMA AND RSI < 50 (downtrend)
- Stop loss hit
- Target hit
- 30 days pass गया (time exit)

### Long-Term Delivery Strategy

**Portfolio Rules:**
- हर महीने last trading day को rebalance करो
- Top 8 stocks रखो best quality-momentum score से
- Filter: Close > 200 SMA AND 50 SMA > 200 SMA

**Stock Scoring:**
- 60%: 12-month momentum (recent month को exclude करो)
- 20%: Inverse volatility (low-vol को preference)
- 20%: 6-month vs Nifty (relative strength)

**Risk-Off Rule:**
अगर Nifty 50 < 200 DMA है तो hold cash (कोई positions नहीं)

## Important Config Settings

Edit `config.py` अपनी capital के अनुसार:

```python
INITIAL_CAPITAL = 100000  # ₹1L (beginner के लिए)
RISK_PER_TRADE = 0.02    # 2% per trade
MAX_POSITIONS_SHORT = 5   # Max 5 swing trades simultaneously
MAX_POSITIONS_LONG = 8    # Max 8 delivery holdings
TRANSACTION_COST_PCT = 0.0015  # 0.15% (realistic for India)
```

## Performance Metrics Explained

Backtest report में ये metrics मिलेंगे:

| Metric | Meaning | Good Value |
|--------|---------|-----------|
| **CAGR** | Annual return (compound) | >15% |
| **Sharpe Ratio** | Risk-adjusted return | >1.0 |
| **Sortino Ratio** | Downside-adjusted return | >1.5 |
| **Max Drawdown** | Worst peak-to-trough loss | <-20% |
| **Win Rate** | % profitable trades | >50% |
| **Profit Factor** | Avg win / Avg loss | >1.5 |

## Common Issues

**Q: "yfinance data not available"**
A: यदि sandbox में हो तो synthetic data auto-generate होगा testing के लिए.

**Q: "No signals generated"**
A: Market conditions के अनुसार कभी कभी signals नहीं आते. यह normal है.

**Q: "Too many positions open"**
A: Risk manager उनको block करेगा. `MAX_POSITIONS_SHORT` या `MAX_POSITIONS_LONG` बढ़ाओ.

## Future Enhancements

- Live broker integration (Angel One, Zerodha APIs)
- Real-time alerts via Telegram/Email
- Machine learning for parameter optimization
- More strategies (mean reversion, arbitrage)
- Portfolio optimization
- Sector rotation

## Disclaimer

यह educational purpose के लिए है. Past performance guarantee नहीं करता future results.
हमेशा अपना research करो और risk समझो before trading.

## Getting Help

1. Backtest results देखो (`output/backtest_report.html`)
2. Logs check करो console में
3. Check करो `SETUP_GUIDE.md` for troubleshooting

## License

Open source - तुम इसे modify और use कर सकते हो अपने learning के लिए.

---

Happy Trading! शुभकामनाएँ!
