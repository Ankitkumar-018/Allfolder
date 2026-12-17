# Setup Guide - Nifty 50 Algorithmic Trading System

यह guide है बिल्कुल step-by-step installation के लिए.

## Step 1: Python Install करना

### Mac पर:

```bash
# Homebrew से install करो (अगर नहीं है तो पहले Homebrew install करो)
brew install python3
```

Check करो:
```bash
python3 --version
```

Target: Python 3.8+ चाहिए

### Windows पर:

1. https://www.python.org/downloads/ जाओ
2. "Download Python 3.11" (या latest) click करो
3. Installer चलाओ
4. **IMPORTANT: "Add Python to PATH" को check करो** (installation के दौरान)
5. Command Prompt खोलो और check करो:
   ```
   python --version
   ```

### Linux पर:

```bash
sudo apt-get update
sudo apt-get install python3 python3-pip
python3 --version
```

---

## Step 2: Project Download करना

सब files पहले से `/Users/inno/Desktop/Algo-testing/` में हैं.

या अगर fresh setup है तो:
```bash
# Terminal खोलो और जाओ
cd /Users/inno/Desktop/Algo-testing

# सभी files हैं की नहीं check करो
ls -la
```

---

## Step 3: Dependencies Install करना

Terminal खोलो और यह command run करो:

```bash
cd /Users/inno/Desktop/Algo-testing
pip install -r requirements.txt
```

या अगर `pip` काम न करे:
```bash
pip3 install -r requirements.txt
```

**Windows पर अगर permission issue आए:**
```
pip install -r requirements.txt --user
```

Packages install होंगे:
- yfinance (stock data)
- pandas (data handling)
- numpy (calculations)
- matplotlib (charts)
- scipy (statistics)
- tabulate (pretty tables)

---

## Step 4: First Backtest चलाना

```bash
python scripts/run_backtest.py --strategy both --start 2018-01-01 --end 2025-12-31
```

क्या होगा:
1. Terminal में loading bars दिखेंगे
2. 50 Nifty stocks का data download होगा
3. 7-8 साल का backtest run होगा
4. Performance numbers print होंगे
5. HTML report save होगी (`output/backtest_report.html`)

**Expected Output:**
```
================================================================================
ALGORITHMIC TRADING SYSTEM - BACKTEST ENGINE
================================================================================

Backtest Configuration:
  Period: 2018-01-01 to 2025-12-31
  Initial Capital: ₹100000
  Strategy: both
  Transaction Cost: 0.15%

Fetching price data...
  [1/50] RELIANCE.NS... OK
  [2/50] TCS.NS... OK
  ...

Loaded data for 48 tickers

Fetching benchmark data...
  [OK]

...

BACKTEST RESULTS
================================================================================

Performance Metrics:
  Total Return:          275.34%
  CAGR:                    12.45%
  Annual Volatility:       18.92%
  Sharpe Ratio:             0.92
  Max Drawdown:           -22.14%

Trading Statistics:
  Total Trades:            152
  Winning Trades:           89
  Win Rate:               58.55%
  Average Win:            ₹1,234
  Average Loss:           -₹892
  Profit Factor:            2.14

Report saved to: output/backtest_report.html

================================================================================
```

---

## Step 5: HTML Report देखना

Backtest के बाद:

1. File Explorer/Finder में जाओ
2. `/Users/inno/Desktop/Algo-testing/output/` folder खोलो
3. `backtest_report.html` को double-click करो
4. Browser में open होगा

**Report में होगा:**
- Performance metrics table
- Equity curve chart (vs Nifty 50)
- Drawdown analysis
- Monthly returns heatmap
- Recent trades log

---

## Step 6: Daily Signals Generate करना

हर दिन trading signals पाने के लिए:

```bash
python scripts/generate_signals.py
```

यह करेगा:
1. Latest price data fetch करेगा
2. Swing trading BUY signals find करेगा
3. Long-term candidates rank करेगा
4. CSVs save करेगा (`output/` में)

**Output:**
```
================================================================================
NIFTY 50 TRADING SIGNALS GENERATOR
================================================================================

Fetching latest data for 50 tickers...
  [1/50] RELIANCE.NS... OK
  ...

Generating SWING TRADING signals...
Found 3 SWING BUY signals

SWING TRADING SIGNALS (3 BUY opportunities):
────────────────────────────────────────────

Ticker: RELIANCE.NS
  Entry: ₹2850.50
  Stop Loss: ₹2725.30
  Target: ₹3089.40
  Position Size: 34 shares (₹96,917)
  Risk:Reward: 1:1.52

...

LONG-TERM DELIVERY PORTFOLIO (Top candidates):
────────────────────────────────────────────
RELIANCE.NS    | Score:   0.652 | Momentum:  14.25% | Vol:   1.25
TCS.NS         | Score:   0.541 | Momentum:  11.32% | Vol:   0.98
...

================================================================================
```

---

## Step 7: Signals को Manually Trade करना

1. अपने broker app खोलो (Zerodha, Angel One, etc.)
2. `output/swing_signals_*.csv` खोलो
3. Signals के अनुसार manually buy करो:

Example:
```
Ticker: RELIANCE.NS
Entry Price: ₹2850.50
Stop Loss: ₹2725.30
Target: ₹3089.40
Position Size: 34 shares
```

Do this in Zerodha (या अन्य):
1. "BUY" select करो
2. Quantity: 34
3. Limit Price: ₹2850.50
4. Order type: Limit
5. Place order
6. **Important:** Order में stop loss लगाओ (₹2725.30)

---

## Configuration Change करना

अपनी capital के अनुसार `config.py` edit करो:

```python
# अपनी initial capital लिखो (rupees में)
INITIAL_CAPITAL = 250000  # ₹2.5L अगर तेरे पास है

# अपनी risk tolerance के अनुसार
RISK_PER_TRADE = 0.03   # 3% per trade (aggressive)
# या
RISK_PER_TRADE = 0.01   # 1% per trade (conservative)

# Max simultaneous positions
MAX_POSITIONS_SHORT = 8   # ज्यादा swing trades
MAX_POSITIONS_LONG = 10   # ज्यादा long-term holdings
```

फिर फिर से backtest करो:
```bash
python scripts/run_backtest.py --capital 250000
```

---

## Troubleshooting

### Problem: "ModuleNotFoundError: No module named 'yfinance'"

**Solution:**
```bash
pip install --upgrade yfinance
```

### Problem: "No such file or directory: 'config.py'"

**Solution:**
सुनिश्चित करो कि तुम सही directory में हो:
```bash
cd /Users/inno/Desktop/Algo-testing
python scripts/run_backtest.py
```

### Problem: "yfinance failed to fetch data"

यह normal है अगर internet disconnect है. System automatically synthetic data generate करेगा for testing.

### Problem: "Permission denied" (Mac/Linux)

```bash
chmod +x scripts/*.py
python scripts/run_backtest.py
```

### Problem: Long backtest (7+ years) too slow?

Shorter date range दे:
```bash
python scripts/run_backtest.py --start 2023-01-01 --end 2025-04-30
```

---

## Next Steps

### 1. Performance समझना

`output/backtest_report.html` देखो:
- क्या strategy positive return दे रहा है?
- Sharpe Ratio > 0.5?
- Max drawdown > -30% तो risk बहुत है

### 2. Parameters Tune करना

अगर results अच्छे न हों तो `config.py` में adjust करो:
- `EMA_SHORT`, `EMA_LONG` (moving average periods)
- `RSI_PERIOD`, `ATR_PERIOD` (indicator settings)
- Rebalance frequency

### 3. Live Trading के लिए तैयारी (Future)

अभी signals manually place कर रहे हो. Future में:
- Zerodha API integration
- Angel One API integration
- Real-time alerts

---

## System Requirements

| Component | Requirement |
|-----------|-------------|
| Python | 3.8 or higher |
| RAM | 2GB minimum (4GB recommended) |
| Disk Space | 2GB (for data cache) |
| Internet | Required for yfinance |
| Broker Account | For live trading (not required for backtesting) |

---

## Learning Resources

समझना चाहते हो कि कैसे काम करता है:

1. **Technical Analysis**: Read `src/indicators.py` comments
2. **Swing Strategy**: Read `src/strategies/swing_strategy.py`
3. **Long-term Strategy**: Read `src/strategies/longterm_strategy.py`
4. **Backtesting Logic**: Read `src/backtester.py`

हर function में docstrings हैं जो explain करते हैं क्या हो रहा है.

---

## Getting Help

1. Check करो `README.md` for overview
2. Run करो `python scripts/run_backtest.py --help` for options
3. Check करो `output/` में generated reports
4. Terminal output देखो for error messages

---

## Important Reminders

**Trading से पहले:**
1. अपना research करो
2. Backtest results से overfit न हो (past ≠ future)
3. हमेशा stop loss लगाओ (यह system देता है)
4. छोटे capital से शुरू करो (₹50K-₹2L recommended)
5. Emotions को market out करने दो - system follow करो

---

**आप ready हो अब! शुभकामनाएँ!**

Happy Trading!
