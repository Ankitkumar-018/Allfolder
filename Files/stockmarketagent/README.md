# Autonomous Multi-Agent Investment Committee (local, personal use)

Local paper-trading tool for NSE intraday: ₹10,000 virtual capital, 1:2 leverage,
6 Gemini-backed analyst agents (technical, fundamental, sentiment, macro/policy,
risk, opportunity) + a critic, combined through a directional confidence-aware
consensus engine (not majority vote / not plain confidence averaging).

## Setup

```
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # already done — GEMINI_API_KEY is filled in
```

## Run

```
# quick smoke test — no sleeping between cycles, stops after N cycles
python main.py run --fast --cycles 3 --watchlist "RELIANCE.NS,TCS.NS,INFY.NS"

# a real session: sleeps cycle_minutes between cycles, runs session_hours,
# and force-closes everything by config.market_close_cutoff (default 15:20 IST)
python main.py run --session-hours 5 --cycle-minutes 15

# regenerate the HTML report for a past session without re-running it
python main.py report --session-id 1
```

Each run prints the path to `reports/session_<id>.html` — open it directly in
a browser. It has the final portfolio value/profit/win-rate, a portfolio-value
chart, the trade history, agent trust/reliability learned during the session,
and the full explainable decision log (every agent's verdict + the critic's
notes + the consensus reasoning, per stock per cycle).

All state lives in `data/committee.db` (SQLite) — safe to delete between runs
if you want a clean slate.

## Tuning

Edit `src/config.py`:
- `watchlist` — which NSE tickers to follow (`.NS` suffix)
- `buy_threshold` / `sell_threshold` / `switch_margin` — how strong consensus
  must be before it acts (raise to trade less often, lower to trade more)
- `max_positions`, `position_size_pct` — sizing/risk caps
- `base_relevance` — how much weight each analyst type gets by default before
  the consensus engine's regime adjustment (volatility, etc.) kicks in

## Notes / known simplifications

- yfinance intraday data is ~15min delayed — fine for practice, not real-time.
  Scraping nseindia.com's own JSON endpoints for true real-time data was tried
  and doesn't work: Akamai blocks even the plain homepage request (403 before
  it reaches NSE's app). Getting past it needs TLS-fingerprint spoofing or a
  headless browser solving Akamai's JS challenge — deliberately not built (see
  git history / ask before retrying). Real-time data requires a broker API
  (Upstox/Angel One/Fyers) instead.
- Long-only: SELL only closes an existing position, there's no short-selling.
- One Gemini call plays all 6 analysts + critic per stock per cycle (not 7
  separate calls) to keep API usage low — still logs distinct per-agent
  verdicts for the report.
- Agent reliability/trust is learned within a single session (resets are
  per-agent-name in the DB, so it actually persists and compounds *across*
  runs unless you delete `data/committee.db`).
