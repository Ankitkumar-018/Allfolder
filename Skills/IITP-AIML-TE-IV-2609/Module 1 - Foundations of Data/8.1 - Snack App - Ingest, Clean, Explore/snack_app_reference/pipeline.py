"""Snack app pipeline: ingest -> clean -> explore.

Run:  python pipeline.py
"""
import os
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import requests
from dotenv import load_dotenv

load_dotenv()

OUTPUT = Path("output")
WEATHER_URL = os.getenv("WEATHER_BASE_URL", "https://archive-api.open-meteo.com/v1/archive")
WEATHER_KEY = os.getenv("WEATHER_API_KEY")


def ingest_orders(path="orders.csv"):
    return pd.read_csv(path)


def ingest_restaurants(path="restaurants.csv"):
    return pd.read_csv(path)


def ingest_weather(start, end, cache="weather_cache.csv"):
    """Pull daily weather; on any failure, fall back to the cached copy."""
    params = {
        "latitude": 18.52, "longitude": 73.86,
        "start_date": start, "end_date": end,
        "daily": "temperature_2m_max,precipitation_sum",
        "timezone": "Asia/Kolkata",
    }
    headers = {"X-Api-Key": WEATHER_KEY} if WEATHER_KEY else {}
    try:
        r = requests.get(WEATHER_URL, params=params, headers=headers, timeout=15)
        r.raise_for_status()
        weather = pd.DataFrame(r.json()["daily"])
        weather.to_csv(cache, index=False)
        print(f"weather: pulled {len(weather)} days from the API")
        return weather
    except (requests.exceptions.RequestException, KeyError, ValueError) as e:
        print(f"weather: API pull failed ({type(e).__name__}); using the cache")
        if Path(cache).exists():
            return pd.read_csv(cache)
        return pd.DataFrame(columns=["time", "temperature_2m_max", "precipitation_sum"])


def clean(orders, restaurants, weather):
    d = orders.copy()
    d["delivery_min"] = d["delivery_min"].replace(999, np.nan)
    d["order_date"] = pd.to_datetime(d["order_date"])
    d = d.drop_duplicates()
    d = d.merge(restaurants, on="restaurant_id", how="left")
    d["name"] = d["name"].fillna("Unknown")
    if len(weather):
        w = weather.rename(columns={"time": "order_date"})
        w["order_date"] = pd.to_datetime(w["order_date"])
        d = d.merge(w, on="order_date", how="left")
    return d


def explore(d):
    report = {
        "rows": len(d),
        "unique_orders": d["order_id"].nunique(),
        "missing": {k: int(v) for k, v in d.isna().sum().items() if v > 0},
        "revenue": int(d["amount"].sum()),
        "median_amount": float(d["amount"].median()),
    }
    top = d.groupby("name")["amount"].sum().sort_values(ascending=False)
    report["top_restaurant"] = f"{top.index[0]} ({int(top.iloc[0])})"
    return report


def run():
    OUTPUT.mkdir(exist_ok=True)
    print("key loaded:", bool(WEATHER_KEY))
    orders = ingest_orders()
    restaurants = ingest_restaurants()
    weather = ingest_weather(orders["order_date"].min(), orders["order_date"].max())
    d = clean(orders, restaurants, weather)
    d.to_csv(OUTPUT / "clean_orders.csv", index=False)
    report = explore(d)
    for k, v in report.items():
        print(f"{k}: {v}")
    return d


if __name__ == "__main__":
    sys.exit(0 if run() is not None else 1)
