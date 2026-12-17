"""Market data + news plumbing. yfinance gives delayed (~15min) NSE OHLCV via
the .NS suffix, which is fine for practice paper-trading. News comes from
public RSS feeds — no API key required for either source."""

from __future__ import annotations

import logging
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timedelta, timezone

import feedparser
import pandas as pd
import requests
import yfinance as yf

logger = logging.getLogger(__name__)

# Rough keyword hints so we can tell whether a headline is about a given
# stock. Extend this if you add tickers to the watchlist in config.py.
COMPANY_HINTS: dict[str, list[str]] = {
    "RELIANCE.NS": ["reliance", "ril", "jio"],
    "TCS.NS": ["tcs", "tata consultancy"],
    "HDFCBANK.NS": ["hdfc bank", "hdfc"],
    "INFY.NS": ["infosys"],
    "ICICIBANK.NS": ["icici bank", "icici"],
    "TMPV.NS": ["tata motors", "tata motors passenger", "jlr", "jaguar land rover"],
    "TMCV.NS": ["tata motors", "tata motors commercial", "tata commercial vehicles"],
    "SBIN.NS": ["sbi", "state bank"],
    "ADANIENT.NS": ["adani enterprises", "adani"],
}


def get_intraday_history(ticker: str, period: str = "5d", interval: str = "15m") -> pd.DataFrame:
    """Recent OHLCV bars, used as the raw input for all the local tools."""
    df = yf.Ticker(ticker).history(period=period, interval=interval)
    if df.empty:
        raise ValueError(f"No price data returned for {ticker}")
    df.index = pd.to_datetime(df.index)
    return df


def get_latest_bar(ticker: str, history: pd.DataFrame | None = None) -> tuple[float, datetime]:
    df = history if history is not None else get_intraday_history(ticker, period="1d", interval="1m")
    last = df.iloc[-1]
    ts = df.index[-1].to_pydatetime()
    return float(last["Close"]), ts


def get_fundamental_snapshot(ticker: str) -> dict:
    """Static-ish per-session lookup — fundamentals barely move intraday, so
    call this once per ticker per session rather than every cycle."""
    try:
        info = yf.Ticker(ticker).info
    except Exception as exc:  # yfinance's .info is notoriously flaky
        logger.warning("fundamentals fetch failed for %s: %s", ticker, exc)
        return {}
    return {
        "pe_ratio": info.get("trailingPE"),
        "eps": info.get("trailingEps"),
        "debt_to_equity": info.get("debtToEquity"),
        "profit_margin": info.get("profitMargins"),
        "sector": info.get("sector"),
        "market_cap": info.get("marketCap"),
        "beta": info.get("beta"),
        "52w_high": info.get("fiftyTwoWeekHigh"),
        "52w_low": info.get("fiftyTwoWeekLow"),
    }


def fetch_news(feeds: list[str], lookback_minutes: int = 180) -> list[dict]:
    cutoff = datetime.now(timezone.utc) - timedelta(minutes=lookback_minutes)
    items: list[dict] = []
    for url in feeds:
        try:
            # feedparser.parse(url) has no timeout and can hang indefinitely on
            # a slow/unresponsive feed — fetch with requests (hard timeout) first.
            resp = requests.get(url, timeout=8, headers={"User-Agent": "Mozilla/5.0"})
            resp.raise_for_status()
            parsed = feedparser.parse(resp.content)
        except Exception as exc:
            logger.warning("failed to parse feed %s: %s", url, exc)
            continue
        for entry in parsed.entries:
            published = _parse_entry_time(entry)
            if published is not None and published < cutoff:
                continue
            items.append({
                "title": entry.get("title", ""),
                "summary": entry.get("summary", ""),
                "published": published.isoformat() if published else None,
                "source": parsed.feed.get("title", url),
            })
    return items


def _parse_entry_time(entry) -> datetime | None:
    for key in ("published_parsed", "updated_parsed"):
        val = entry.get(key)
        if val:
            return datetime(*val[:6], tzinfo=timezone.utc)
    return None


def filter_news_for_ticker(news_items: list[dict], ticker: str) -> list[dict]:
    hints = COMPANY_HINTS.get(ticker, [ticker.split(".")[0].lower()])
    matches = []
    for item in news_items:
        text = f"{item['title']} {item['summary']}".lower()
        if any(hint in text for hint in hints):
            matches.append(item)
    return matches
