"""
NoBroker — The Rent Radar

Skeleton only. Fill in each TODO after completing APPROACH.md Part B.
Bring your own listings source and hand-built locality-attributes table before running.
"""

import sqlite3
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score

DB_PATH = "rent.db"


def load_data() -> None:
    """Load listings and locality_attributes into a local SQLite DB."""
    # TODO
    raise NotImplementedError


def run_sql_first_questions(conn: sqlite3.Connection) -> dict[str, pd.DataFrame]:
    """Median rent by locality (ranked) and price-per-sqft (window function)."""
    # TODO: execute the queries from sql/rent_queries.sql
    raise NotImplementedError


def clean_listings(listings: pd.DataFrame) -> pd.DataFrame:
    """Normalise rent strings, handle missing sqft, flag typo outliers. Document each call."""
    # TODO
    raise NotImplementedError


def explore(listings: pd.DataFrame) -> None:
    """Rent distribution, rent vs size, rent vs locality tier. Save to charts/."""
    # TODO
    raise NotImplementedError


def engineer_features(listings: pd.DataFrame) -> pd.DataFrame:
    """rent_per_sqft, furnishing_encoded, locality_tier, floor_band."""
    # TODO
    raise NotImplementedError


def train_and_evaluate(features: pd.DataFrame) -> None:
    """LinearRegression, coefficients in ₹, error in ₹, residuals by locality/flat-type."""
    # TODO
    raise NotImplementedError


def main() -> None:
    load_data()
    conn = sqlite3.connect(DB_PATH)
    run_sql_first_questions(conn)
    # listings = ...
    # cleaned = clean_listings(listings)
    # explore(cleaned)
    # features = engineer_features(cleaned)
    # train_and_evaluate(features)


if __name__ == "__main__":
    main()
