"""
DeHaat — The Mandi Price Watch

Skeleton only. Fill in each TODO after completing APPROACH.md Part B.
Bring your own daily arrivals/prices source before running.
"""

import sqlite3
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error

DB_PATH = "mandi.db"


def load_data() -> None:
    """Load daily arrivals/prices for one commodity across several mandis into SQLite."""
    # TODO
    raise NotImplementedError


def run_sql_seasonal_pattern(conn: sqlite3.Connection) -> dict[str, pd.DataFrame]:
    """Rolling average price, YoY comparison, seasonal pattern per market."""
    # TODO: execute the queries from sql/seasonal_pattern.sql
    raise NotImplementedError


def clean_prices(daily_prices: pd.DataFrame) -> pd.DataFrame:
    """Reconcile gaps, unit inconsistencies, duplicate reporting days. Keep a log."""
    # TODO
    raise NotImplementedError


def explore(daily_prices: pd.DataFrame) -> None:
    """Seasonal curve, arrivals-vs-price, market comparison. Save to charts/."""
    # TODO
    raise NotImplementedError


def train_and_evaluate(daily_prices: pd.DataFrame) -> None:
    """LinearRegression: price ~ arrivals + season + mandi. Report MAE and coefficients."""
    # TODO
    raise NotImplementedError


def main() -> None:
    load_data()
    conn = sqlite3.connect(DB_PATH)
    run_sql_seasonal_pattern(conn)
    # daily_prices = ...
    # cleaned = clean_prices(daily_prices)
    # explore(cleaned)
    # train_and_evaluate(cleaned)


if __name__ == "__main__":
    main()
