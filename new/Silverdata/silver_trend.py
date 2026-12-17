"""
Silver Trend Tracker
---------------------
Run: python3 silver_trend.py

Kya karta hai:
1. Yahoo Finance se Silver futures (SI=F, OHLCV, USD/troy-oz) fetch karta hai.
2. SQLite database (silver_data.db) me daily OHLCV save karta hai (history build hoti jaati hai).
3. 2, 5, 7, 10, 15 din ke trend (% change + Tezi/Mandi/Sideways) terminal me dikhata hai.
4. Volume + Buy/Sell pressure estimate SLV (iShares Silver Trust ETF) ke real traded volume se
   nikalta hai (up-day volume = buying, down-day volume = selling) aur OBV (On-Balance Volume)
   indicator dikhata hai.
   NOTE: Yeh ek liquid ETF ka volume-based estimate hai, real broker order-book (bid/ask depth)
   nahi hai — woh free me available nahi hota. SI=F futures ka apna Yahoo volume feed bahut kam/
   unreliable nikla (kai din sirf 2-9 contracts), isliye SLV ka volume use kiya gaya hai jo
   genuinely liquid hai (10-20 million shares/day) aur silver price ko closely track karta hai.
5. Pivot Points (classic floor-trader formula) + pichle 30 din ke swing High/Low se
   Support & Resistance levels nikalta hai.
6. Ek do-panel chart (price+S/R levels, aur buy/sell colored volume bars) PNG me save karta hai.

Sab prices USD me hain (SI=F ka native unit: US Dollar per troy ounce).
"""

import sqlite3
import subprocess
import sys
from datetime import timedelta
from pathlib import Path

import pandas as pd
import yfinance as yf
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "silver_data.db"
CHART_DIR = BASE_DIR / "charts"
CHART_DIR.mkdir(exist_ok=True)

PERIODS_DAYS = [2, 5, 7, 10, 15]  # jitne din pehle se compare karna hai
SR_LOOKBACK_DAYS = 30             # swing support/resistance ke liye lookback


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS silver_prices (
            date TEXT PRIMARY KEY,
            usd_open REAL, usd_high REAL, usd_low REAL, usd_close REAL,
            volume REAL,
            slv_open REAL, slv_close REAL, slv_volume REAL
        )
        """
    )
    return conn


def fetch_and_store():
    print("Fetching latest silver prices (Yahoo Finance)...")
    silver = yf.download("SI=F", period="6mo", interval="1d", progress=False, auto_adjust=False)
    slv = yf.download("SLV", period="6mo", interval="1d", progress=False, auto_adjust=False)

    if silver.empty:
        print("Silver data fetch nahi ho payi. Internet connection check karein.")
        sys.exit(1)

    if isinstance(silver.columns, pd.MultiIndex):
        silver.columns = silver.columns.get_level_values(0)
    if isinstance(slv.columns, pd.MultiIndex):
        slv.columns = slv.columns.get_level_values(0)

    silver = silver[["Open", "High", "Low", "Close", "Volume"]].rename(columns={
        "Open": "usd_open", "High": "usd_high", "Low": "usd_low",
        "Close": "usd_close", "Volume": "volume",
    })
    slv = slv[["Open", "Close", "Volume"]].rename(columns={
        "Open": "slv_open", "Close": "slv_close", "Volume": "slv_volume",
    })

    df = silver.join(slv, how="left")
    df = df.dropna(subset=["usd_close"])

    conn = get_conn()
    rows = [
        (
            idx.strftime("%Y-%m-%d"), float(r.usd_open), float(r.usd_high), float(r.usd_low),
            float(r.usd_close), float(r.volume) if pd.notna(r.volume) else 0.0,
            float(r.slv_open) if pd.notna(r.slv_open) else None,
            float(r.slv_close) if pd.notna(r.slv_close) else None,
            float(r.slv_volume) if pd.notna(r.slv_volume) else None,
        )
        for idx, r in df.iterrows()
    ]
    conn.executemany(
        """INSERT OR REPLACE INTO silver_prices
           (date, usd_open, usd_high, usd_low, usd_close, volume, slv_open, slv_close, slv_volume)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        rows,
    )
    conn.commit()
    conn.close()
    print(f"{len(rows)} din ka data database me save ho gaya.\n")


def load_data() -> pd.DataFrame:
    conn = get_conn()
    df = pd.read_sql_query("SELECT * FROM silver_prices ORDER BY date", conn, parse_dates=["date"])
    conn.close()
    df = df.set_index("date")
    df = df.dropna(subset=["slv_close", "slv_open", "slv_volume"])
    # buy/sell volume estimate (SLV ETF, real traded volume): up-day = buying, down-day = selling
    df["buy_vol"] = df["slv_volume"].where(df["slv_close"] > df["slv_open"], 0.0)
    df["sell_vol"] = df["slv_volume"].where(df["slv_close"] < df["slv_open"], 0.0)
    flat = df["slv_close"] == df["slv_open"]
    df.loc[flat, "buy_vol"] = df.loc[flat, "slv_volume"] / 2
    df.loc[flat, "sell_vol"] = df.loc[flat, "slv_volume"] / 2
    # OBV (On-Balance Volume), based on SLV close direction + SLV volume
    direction = df["slv_close"].diff().apply(lambda x: 1 if x > 0 else (-1 if x < 0 else 0))
    df["obv"] = (df["slv_volume"] * direction).fillna(0).cumsum()
    return df


def classify(pct: float) -> str:
    if pct >= 1.0:
        return "Tezi (Strong Up)   ▲▲"
    elif pct >= 0.2:
        return "Halki Tezi (Up)    ▲"
    elif pct <= -1.0:
        return "Mandi (Strong Down) ▼▼"
    elif pct <= -0.2:
        return "Halki Mandi (Down)  ▼"
    else:
        return "Sideways/Flat       ➖"


def compute_trends(df: pd.DataFrame):
    latest_date = df.index[-1]
    latest_price = df["usd_close"].iloc[-1]
    results = []
    for days in PERIODS_DAYS:
        target_date = latest_date - timedelta(days=days)
        past = df[df.index <= target_date]
        if past.empty:
            results.append((days, None, None, "Data kam hai"))
            continue
        past_price = past["usd_close"].iloc[-1]
        pct = (latest_price - past_price) / past_price * 100
        results.append((days, past_price, pct, classify(pct)))
    return latest_date, latest_price, results


def compute_volume_pressure(df: pd.DataFrame):
    latest_date = df.index[-1]
    rows = []
    for days in PERIODS_DAYS:
        target_date = latest_date - timedelta(days=days)
        window = df[df.index > target_date]
        if window.empty:
            rows.append((days, None, None, None))
            continue
        buy = window["buy_vol"].sum()
        sell = window["sell_vol"].sum()
        total = buy + sell
        bias = "Neutral"
        if total > 0:
            buy_share = buy / total
            if buy_share >= 0.6:
                bias = "Buying pressure zyada"
            elif buy_share <= 0.4:
                bias = "Selling pressure zyada"
        rows.append((days, buy, sell, bias))
    return rows


def compute_obv_trend(df: pd.DataFrame, days=10):
    latest_date = df.index[-1]
    latest_obv = df["obv"].iloc[-1]
    target_date = latest_date - timedelta(days=days)
    past = df[df.index <= target_date]
    if past.empty:
        return latest_obv, None, "Data kam hai"
    past_obv = past["obv"].iloc[-1]
    if latest_obv > past_obv:
        trend = "Rising -> Accumulation (Buying build-up)"
    elif latest_obv < past_obv:
        trend = "Falling -> Distribution (Selling build-up)"
    else:
        trend = "Flat"
    return latest_obv, past_obv, trend


def compute_pivot_points(df: pd.DataFrame):
    last = df.iloc[-1]
    h, l, c = last["usd_high"], last["usd_low"], last["usd_close"]
    pivot = (h + l + c) / 3
    r1 = 2 * pivot - l
    s1 = 2 * pivot - h
    r2 = pivot + (h - l)
    s2 = pivot - (h - l)
    r3 = h + 2 * (pivot - l)
    s3 = l - 2 * (h - pivot)
    return {"S3": s3, "S2": s2, "S1": s1, "Pivot": pivot, "R1": r1, "R2": r2, "R3": r3}


def compute_swing_levels(df: pd.DataFrame, lookback=SR_LOOKBACK_DAYS):
    window = df.tail(lookback)
    resistance = window["usd_high"].max()
    support = window["usd_low"].min()
    return support, resistance


def print_report(latest_date, latest_price, results, vol_rows, obv_info, pivots, swing):
    print("=" * 62)
    print(" SILVER TREND REPORT")
    print("=" * 62)
    print(f" Date        : {latest_date.strftime('%d-%b-%Y')}")
    print(f" Price (USD) : ${latest_price:,.2f} / troy oz")
    print("-" * 62)
    print(f" {'Period':<10} {'% Change':>10}   Trend")
    print("-" * 62)
    up_count, down_count = 0, 0
    for days, past_price, pct, label in results:
        if pct is None:
            print(f" {str(days)+' din':<10} {'N/A':>10}   {label}")
            continue
        if pct > 0.2:
            up_count += 1
        elif pct < -0.2:
            down_count += 1
        sign = "+" if pct >= 0 else ""
        print(f" {str(days)+' din':<10} {sign}{pct:>8.2f}%   {label}")
    print("-" * 62)
    if up_count > down_count:
        overall = "Overall trend: TEZI (upward momentum zyada periods me)"
    elif down_count > up_count:
        overall = "Overall trend: MANDI (downward momentum zyada periods me)"
    else:
        overall = "Overall trend: MIXED / SIDEWAYS"
    print(f" {overall}")

    print("=" * 62)
    print(" VOLUME & BUY/SELL PRESSURE (estimate, based on SLV ETF real volume)")
    print("=" * 62)
    print(f" {'Period':<10} {'Buy Vol':>12} {'Sell Vol':>12}   Bias")
    print("-" * 62)
    for days, buy, sell, bias in vol_rows:
        if buy is None:
            print(f" {str(days)+' din':<10} {'N/A':>12} {'N/A':>12}   Data kam hai")
            continue
        print(f" {str(days)+' din':<10} {buy:>12,.0f} {sell:>12,.0f}   {bias}")
    print("-" * 62)
    latest_obv, past_obv, obv_trend = obv_info
    print(f" OBV (10 din trend): {obv_trend}")

    print("=" * 62)
    print(" SUPPORT & RESISTANCE (USD / troy oz)")
    print("=" * 62)
    print(" Pivot Points (aaj ke H/L/C par based, kal ke liye guide):")
    print(f"   R3: ${pivots['R3']:,.2f}   R2: ${pivots['R2']:,.2f}   R1: ${pivots['R1']:,.2f}")
    print(f"   Pivot: ${pivots['Pivot']:,.2f}")
    print(f"   S1: ${pivots['S1']:,.2f}   S2: ${pivots['S2']:,.2f}   S3: ${pivots['S3']:,.2f}")
    support, resistance = swing
    print(f"\n Swing Levels (pichle {SR_LOOKBACK_DAYS} din ka High/Low):")
    print(f"   Resistance (swing high): ${resistance:,.2f}")
    print(f"   Support    (swing low) : ${support:,.2f}")
    if latest_price >= resistance * 0.99:
        print("   -> Price resistance ke paas/upar hai, breakout ya reversal dono possible.")
    elif latest_price <= support * 1.01:
        print("   -> Price support ke paas/neeche hai, bounce ya breakdown dono possible.")
    print("=" * 62)


def plot_chart(df: pd.DataFrame, pivots, swing):
    recent = df.tail(20)
    support, resistance = swing

    fig, (ax1, ax2) = plt.subplots(
        2, 1, figsize=(10, 7.5), sharex=True, gridspec_kw={"height_ratios": [2.5, 1]}
    )

    ax1.plot(recent.index, recent["usd_close"], marker="o", color="#4C72B0", linewidth=2, label="Silver ($/oz)")
    ax1.axhline(resistance, color="#C44E52", linestyle="--", linewidth=1, label=f"Resistance (30d): ${resistance:,.2f}")
    ax1.axhline(support, color="#55A868", linestyle="--", linewidth=1, label=f"Support (30d): ${support:,.2f}")
    ax1.axhline(pivots["Pivot"], color="#888888", linestyle=":", linewidth=1, label=f"Pivot: ${pivots['Pivot']:,.2f}")
    ax1.set_ylabel("USD per troy oz")
    ax1.set_title(f"Silver Price + Support/Resistance — as of {df.index[-1].strftime('%d-%b-%Y')}")
    ax1.grid(alpha=0.3)
    ax1.legend(fontsize=8, loc="upper left")

    colors = ["#55A868" if c >= o else "#C44E52" for c, o in zip(recent["slv_close"], recent["slv_open"])]
    ax2.bar(recent.index, recent["slv_volume"], color=colors, width=0.7)
    ax2.set_ylabel("SLV Volume (shares)")
    ax2.set_title("Daily Volume — SLV ETF (green=up-day/buying, red=down-day/selling)", fontsize=9)
    ax2.grid(alpha=0.3)

    fig.autofmt_xdate()
    out_path = CHART_DIR / f"silver_trend_{df.index[-1].strftime('%Y%m%d')}.png"
    fig.tight_layout()
    fig.savefig(out_path, dpi=150)
    plt.close(fig)
    print(f"\nChart save ho gaya: {out_path}")
    return out_path


def main():
    fetch_and_store()
    df = load_data()
    latest_date, latest_price, results = compute_trends(df)
    vol_rows = compute_volume_pressure(df)
    obv_info = compute_obv_trend(df)
    pivots = compute_pivot_points(df)
    swing = compute_swing_levels(df)

    print_report(latest_date, latest_price, results, vol_rows, obv_info, pivots, swing)
    chart_path = plot_chart(df, pivots, swing)

    if sys.platform == "darwin":
        subprocess.run(["open", str(chart_path)])


if __name__ == "__main__":
    main()
