import pandas as pd

def run_pipeline():

    print("Starting ETL pipeline...")

    # -----------------------------
    # 1 Load Raw Data
    # -----------------------------

    users = pd.read_csv("../raw_data/users.csv")
    usage = pd.read_csv("../raw_data/usage_daily.csv")
    payments = pd.read_csv("../raw_data/payments.csv")

    print("Data loaded successfully")

    # -----------------------------
    # 2 Data Cleaning
    # -----------------------------

    users = users.drop_duplicates()
    usage = usage.drop_duplicates()
    payments = payments.drop_duplicates()

    usage['date'] = pd.to_datetime(usage['date'])
    users['signup_date'] = pd.to_datetime(users['signup_date'])

    print("Data cleaning completed")

    # -----------------------------
    # 3 Feature Engineering
    # -----------------------------

    # Last active date
    last_active = usage.groupby('user_id')['date'].max().reset_index()
    last_active.columns = ['user_id','last_active_date']

    # Total usage days
    usage_days = usage.groupby('user_id').size().reset_index(name='usage_days')

    # Total revenue
    revenue = payments.groupby('user_id')['amount'].sum().reset_index()
    revenue.columns = ['user_id','total_revenue']

    # Merge features
    users = users.merge(last_active, on='user_id', how='left')
    users = users.merge(usage_days, on='user_id', how='left')
    users = users.merge(revenue, on='user_id', how='left')

    # Tenure
    users['tenure_days'] = (pd.Timestamp.today() - users['signup_date']).dt.days

    # Fill missing values
    users['usage_days'] = users['usage_days'].fillna(0)
    users['total_revenue'] = users['total_revenue'].fillna(0)

    print("Feature engineering completed")

    # -----------------------------
    # 4 Save Curated Dataset
    # -----------------------------

    users.to_csv("../data/dim_users_enriched.csv", index=False)

    print("Curated dataset saved to data/dim_users_enriched.csv")


if __name__ == "__main__":
    run_pipeline()