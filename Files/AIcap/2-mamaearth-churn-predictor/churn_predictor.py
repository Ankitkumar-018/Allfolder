"""
Mamaearth — D2C Churn Predictor

Skeleton only. Fill in each TODO after completing APPROACH.md Part B.
Bring your own transaction-history source before running.
"""

import sqlite3
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, classification_report

DB_PATH = "churn.db"
SNAPSHOT_DATE = None  # TODO: set the "as of" date recency is measured against


def load_data() -> None:
    """Load raw transactions into a local SQLite DB."""
    # TODO
    raise NotImplementedError


def build_rfm(conn: sqlite3.Connection) -> pd.DataFrame:
    """Run sql/rfm.sql to get one row per customer: recency, frequency, monetary."""
    # TODO
    raise NotImplementedError


def clean_transactions(transactions: pd.DataFrame) -> pd.DataFrame:
    """Drop duplicate orders; decide how to treat returns and one-time buyers."""
    # TODO
    raise NotImplementedError


def find_churn_threshold(rfm: pd.DataFrame) -> int:
    """Explore inter-purchase gaps and return the defended churn-threshold (days)."""
    # TODO
    raise NotImplementedError


def label_churn(rfm: pd.DataFrame, threshold_days: int) -> pd.DataFrame:
    """churn = 1 if recency > threshold_days else 0."""
    # TODO
    raise NotImplementedError


def train_and_evaluate(rfm: pd.DataFrame) -> None:
    """Train/test split, LogisticRegression, confusion matrix, coefficient interpretation."""
    # TODO
    raise NotImplementedError


def main() -> None:
    load_data()
    conn = sqlite3.connect(DB_PATH)
    rfm = build_rfm(conn)
    threshold = find_churn_threshold(rfm)
    labelled = label_churn(rfm, threshold)
    train_and_evaluate(labelled)


if __name__ == "__main__":
    main()
