"""Central configuration for the paper-trading committee. Single source of
truth for capital, watchlist, timing, consensus thresholds and cost model —
edit this file (or pass CLI flags in main.py) to tune a session."""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class Config:
    # --- capital & risk ---
    starting_capital: float = 10_000.0
    leverage: float = 2.0
    max_positions: int = 2
    position_size_pct: float = 0.5  # fraction of buying power per new position

    # --- universe ---
    watchlist: list[str] = field(default_factory=lambda: [
        "RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "INFY.NS",
        "ICICIBANK.NS", "TMPV.NS", "SBIN.NS", "ADANIENT.NS",
    ])
    index_ticker: str = "^NSEI"  # Nifty 50, used for macro/relative-strength context

    # --- timing ---
    session_hours: float = 5.0
    cycle_minutes: int = 15
    market_close_cutoff: str = "15:20"  # IST, "HH:MM" — forces close-out before NSE's 15:30 close

    # --- news sources (RSS, no API key needed) ---
    news_feeds: list[str] = field(default_factory=lambda: [
        "https://www.moneycontrol.com/rss/marketreports.xml",
        "https://www.moneycontrol.com/rss/business.xml",
        "https://economictimes.indiatimes.com/markets/stocks/rssfeeds/2146842.cms",
    ])

    # --- Gemini ---
    gemini_model: str = "gemini-2.5-flash"

    # --- consensus engine ---
    analyst_names: list[str] = field(default_factory=lambda: [
        "technical", "fundamental", "sentiment", "macro_policy", "risk", "opportunity",
    ])
    # base context relevance per agent, 1.0 = neutral; consensus engine nudges
    # these dynamically based on regime flags (e.g. high volatility -> risk boost)
    base_relevance: dict = field(default_factory=lambda: {
        "technical": 1.1,
        "fundamental": 0.8,
        "sentiment": 0.9,
        "macro_policy": 0.9,
        "risk": 1.0,
        "opportunity": 1.0,
    })
    buy_threshold: float = 0.35
    sell_threshold: float = -0.35
    switch_margin: float = 0.25  # candidate must beat held position's score by this much
    default_trust: float = 0.5
    trust_floor: float = 0.1
    trust_ceiling: float = 0.95
    trust_learning_rate: float = 0.2  # EMA weight for reliability updates

    # --- realistic trading costs (approx. Indian discount-broker intraday equity) ---
    brokerage_pct: float = 0.0003   # 0.03% per side
    stt_pct: float = 0.00025        # 0.025% on sell side (intraday)
    slippage_pct: float = 0.0005    # 0.05% assumed slippage per fill

    # --- storage ---
    db_path: str = "data/committee.db"
    reports_dir: str = "reports"


DEFAULT_CONFIG = Config()
