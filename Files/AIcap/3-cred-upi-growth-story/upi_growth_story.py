"""
CRED — The UPI Growth Story

Skeleton only. Fill in each TODO after completing APPROACH.md Part B.
Bring your own assembled monthly UPI source before running.
"""

import sqlite3
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_percentage_error

DB_PATH = "upi.db"


def assemble_monthly_files() -> pd.DataFrame:
    """Read and reconcile the monthly app-wise/bank-wise files into one long table."""
    # TODO: pd.read_csv/read_excel each month, normalise columns, pd.concat
    raise NotImplementedError


def load_data(monthly: pd.DataFrame) -> None:
    """Write the assembled monthly table into a local SQLite DB."""
    # TODO
    raise NotImplementedError


def run_sql_market_share(conn: sqlite3.Connection) -> dict[str, pd.DataFrame]:
    """Run market-share, month-on-month growth, and concentration queries."""
    # TODO: execute the queries from sql/market_share.sql
    raise NotImplementedError


def explore(monthly: pd.DataFrame) -> None:
    """Trend, seasonality, concentration curve. Save to charts/."""
    # TODO
    raise NotImplementedError


def project_next_quarter(monthly: pd.DataFrame) -> None:
    """LinearRegression on volume ~ time_index; report MAPE; note projection risks."""
    # TODO
    raise NotImplementedError


def main() -> None:
    monthly = assemble_monthly_files()
    load_data(monthly)
    conn = sqlite3.connect(DB_PATH)
    run_sql_market_share(conn)
    explore(monthly)
    project_next_quarter(monthly)


if __name__ == "__main__":
    main()
