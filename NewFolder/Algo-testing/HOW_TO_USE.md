# Algo Trading System — How To Use (Hinglish Guide)

Yeh complete algo trading system hai Indian Nifty 50 stocks ke liye. **Sirf cash delivery — F&O nahi, options nahi, intraday nahi.**

---

## Real Backtest Results (Jan 2020 – Dec 2024, ₹1,00,000 capital)

Yeh actual numbers hain jo system se nikle:

| Strategy | Total Return | CAGR | Sharpe | Max DD | Win Rate | Profit Factor | Trades |
|---|---|---|---|---|---|---|---|
| **Long-Term Delivery** | +88.48% | **13.78%** | 0.51 | -23.42% | 55.05% | 2.17 | 109 |
| Swing (3-30 days) | +37.05% | 6.63% | 0.11 | -26.68% | 36.32% | 1.12 | 457 |
| Hybrid (50-50 split) | +58.19% | 9.79% | 0.30 | -24.86% | 40.25% | 1.28 | 564 |

**Key takeaway**: Long-term sleeve clearly winner hai (Nifty 50 ko match karta hai 2020-24 mein), swing thoda underperform kar raha hai. Aap chaaho to longterm-only chala sakte ho.

> Note: Past performance ≠ future results. 2020-24 mein bull market tha. Always paper-trade pehle.

---

## Setup (One Time)

```bash
cd /Users/inno/Desktop/Algo-testing
pip3 install -r requirements.txt
```

Bas. `yfinance, pandas, numpy, matplotlib, scipy, tabulate` install ho jayenge.

---

## 3 Main Commands

### 1. Backtest chalao (kisi bhi strategy ka)
```bash
# Long-term sirf (recommended)
python3 scripts/run_backtest.py --strategy longterm --start 2020-01-01 --end 2024-12-31

# Hybrid (long + swing dono)
python3 scripts/run_backtest.py --strategy both --start 2020-01-01 --end 2024-12-31

# Swing sirf
python3 scripts/run_backtest.py --strategy swing --start 2020-01-01 --end 2024-12-31
```

Result:
- Console pe metrics print honge (CAGR, Sharpe, etc.)
- `output/backtest_report.html` — beautiful chart wala report banega (browser mein open karo)

### 2. Daily signals lo (rozaana subah chalao)
```bash
python3 scripts/generate_signals.py
```

Yeh dega:
- **Swing signals** — aaj kaunse stocks BUY karne hain, kis price pe entry, stop-loss, target, kitne shares
- **Long-term portfolio** — top 8 stocks for delivery (monthly rebalance ke liye)

Output `output/swing_signals_YYYYMMDD.csv` aur `longterm_rankings_YYYYMMDD.csv` mein save hoga.

### 3. System health check
```bash
python3 scripts/test_system.py
```

---

## Daily Routine (Real Workflow)

**Subah 9 baje (market open ke pehle):**

1. `python3 scripts/generate_signals.py` chalao
2. CSV file kholo `output/swing_signals_YYYYMMDD.csv`
3. Top BUY signal dekhke apne broker app mein (Zerodha/Groww/Angel One) **manually order place karo**:
   - Order type: **Delivery / CNC** (NOT intraday/MIS)
   - Entry price use karo as limit
   - Stop-loss alert set karo broker app mein
4. Long-term portfolio: month ke last din rebalance — CSV ke top 8 ke saath compare karo, jo nikla hai bech do, jo naya aaya hai khareedo

**Important rules:**
- **Risk per trade max 2% of capital** (system khud calculate karta hai position size)
- **Max 5 swing positions + 8 long-term positions** at a time
- Agar Nifty 50 apne 200 DMA ke neeche jaaye → long-term sleeve apne aap **cash mein chala jaayega** (risk-off)

---

## Strategies kya kar rahi hain (Simple Words mein)

### Long-Term Delivery Strategy
Mahine ke akhri din yeh strategy:
1. **Trend filter**: Stock ka close > 200 DMA hona chahiye (uptrend mein)
2. **Score nikalti hai** har stock ka:
   - 60% weight: Pichle 12 mahine ka return (last month skip — momentum)
   - 20% weight: Low volatility bonus
   - 20% weight: Nifty 50 se kitna outperform kar raha (relative strength)
3. **Top 8 stocks** equal-weight portfolio mein daalti hai
4. **Risk-off**: Agar Nifty 50 < 200 DMA → sab bech do, cash mein baitho

Yeh "Quality-Momentum" factor strategy hai — research papers ne 14-18% CAGR dikhaya hai 18 saal ke NSE data pe.

### Swing Strategy (3-30 days)
Roz check karti hai har stock ke liye 4 conditions:
1. 20 EMA > 50 EMA (uptrend)
2. RSI(14) between 50-70 (momentum but not overbought)
3. Close > 200 SMA (long-term filter)
4. Volume > 1.2× of 20-day avg (volume confirmation)

Sab true → BUY signal. Stop-loss = Entry - 2×ATR. Target = Entry + 3×ATR (1.5:1 R:R).
Exit: stop hit, target hit, 30 din complete, ya trend reverse.

---

## File Structure

```
/Users/inno/Desktop/Algo-testing/
├── HOW_TO_USE.md              ← Yeh file (start here)
├── README.md                   Original detailed README
├── SETUP_GUIDE.md              Step-by-step setup
├── config.py                   Settings (capital, tickers, costs)
├── requirements.txt            Python deps
│
├── src/
│   ├── data_loader.py          yfinance fetcher + cache
│   ├── indicators.py           SMA, EMA, RSI, ATR, MACD, etc.
│   ├── backtester.py           Main backtest engine
│   ├── risk_manager.py         Position sizing, limits
│   ├── signal_generator.py     Daily signal logic
│   ├── reporter.py             HTML report generator
│   └── strategies/
│       ├── swing_strategy.py
│       └── longterm_strategy.py
│
├── scripts/
│   ├── run_backtest.py         CLI: backtest runner
│   ├── generate_signals.py     CLI: daily signals
│   └── test_system.py          System validation
│
├── data/                       Cached price CSVs
└── output/                     Backtest reports + daily signals
```

---

## Customize karna ho to

`config.py` mein change karo:

```python
INITIAL_CAPITAL = 100000        # apna capital daal do (₹50K-₹2L recommended)
RISK_PER_TRADE = 0.02           # 2% per trade — kam karne ke liye 0.01 karo
MAX_POSITIONS_SHORT = 5         # swing positions
MAX_POSITIONS_LONG = 8          # long-term positions
TRANSACTION_COST_PCT = 0.0015   # 0.15% — Zerodha/AngelOne delivery free hai, but STT+GST hota hai
```

---

## Future Upgrades (Jab confident ho jao)

1. **Auto-execution**: Angel One SmartAPI ya Zerodha Kite integrate karo `src/broker/` folder banake. Free brokerage hai delivery pe.
2. **Telegram alerts**: Daily signals Telegram pe bhejne ke liye `python-telegram-bot` add kar sakte ho.
3. **More strategies**: `src/strategies/` mein naya file add karo — momentum_value.py, mean_reversion.py, etc.
4. **Walk-forward optimization**: Strategies ko alag time periods pe test karo to avoid overfitting.

---

## Disclaimer

Yeh educational/research tool hai. Live trading se pehle:
- 3 mahine **paper trade** karo (signals follow karo without real money)
- Apna risk tolerance samjho — max drawdown -25% normal hai
- Tax implications samjho — short-term (< 1 yr): 15% STCG, long-term (> 1 yr): 10% LTCG above ₹1L
- SEBI compliance dekho agar large capital hai

**Past returns future returns ki guarantee nahi hain.** Strategies bull markets mein achchi chalti hain, bear mein drawdown badh sakta hai.
