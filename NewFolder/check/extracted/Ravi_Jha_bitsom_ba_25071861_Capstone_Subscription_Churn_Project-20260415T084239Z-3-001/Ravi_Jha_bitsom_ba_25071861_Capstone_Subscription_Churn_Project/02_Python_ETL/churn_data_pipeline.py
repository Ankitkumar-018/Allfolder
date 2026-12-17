
import pandas as pd

def load_data(path):
    return pd.read_csv(path, parse_dates=['join_date','last_activity'])

def clean_data(df):
    df = df.drop_duplicates()
    df['payment_status'] = df['payment_status'].str.lower()
    df['engagement_band'] = pd.cut(df['engagement_score'],
                                  bins=[0,30,70,100],
                                  labels=['low','medium','high'])
    return df

def feature_engineering(df):
    df['days_since_last_activity'] = (pd.Timestamp.today() - df['last_activity']).dt.days
    df['tenure_months'] = df['tenure_days']/30
    return df

def run_pipeline():
    df = load_data("../01_Data/subscription_dataset.csv")
    df = clean_data(df)
    df = feature_engineering(df)
    df.to_csv("../01_Data/model_ready_dataset.csv", index=False)
    print("ETL pipeline completed")

if __name__ == "__main__":
    run_pipeline()
