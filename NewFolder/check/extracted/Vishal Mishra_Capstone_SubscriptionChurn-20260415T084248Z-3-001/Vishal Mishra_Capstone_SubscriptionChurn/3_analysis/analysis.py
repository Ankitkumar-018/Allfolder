import pandas as pd

# Load curated datasets
users = pd.read_csv('Vishal Mishra_Capstone_SubscriptionChurn/1_data/dim_users_enriched.csv')
fact_weekly = pd.read_csv('Vishal Mishra_Capstone_SubscriptionChurn/1_data/fact_user_weekly.csv')
model_df = pd.read_csv('Vishal Mishra_Capstone_SubscriptionChurn/1_data/model_churn_dataset.csv')
subscriptions = pd.read_csv('Datasets/subscriptions.csv')
payments = pd.read_csv('Datasets/payments.csv')


# -----------------------------
# KPI 1: Churn Rate
# -----------------------------
total_users = model_df.shape[0]
churned_users = model_df['will_churn_14d'].sum()

churn_rate = churned_users / total_users

print("Churn Rate:", churn_rate)


# -----------------------------
# KPI 2: Retention Rate
# -----------------------------
retention_rate = 1 - churn_rate

print("Retention Rate:", retention_rate)


# -----------------------------
# KPI 3: Payment Failure Rate
# -----------------------------
payment_failure_rate = (
    (payments['payment_status'] == 'failed').sum()
    / payments.shape[0]
)

print("Payment Failure Rate:", payment_failure_rate)


# -----------------------------
# KPI 4: Avg Weekly Usage
# -----------------------------
avg_usage = fact_weekly['total_minutes_week'].mean()

print("Avg Weekly Usage:", avg_usage)


# -----------------------------
# KPI 5: Revenue Proxy
# -----------------------------
total_revenue = payments[payments['payment_status'] == 'success']['amount'].sum()

print("Total Revenue (Proxy):", total_revenue)


# -----------------------------
# KPI 6: Renewal Success Rate
# -----------------------------
renewals = subscriptions[subscriptions['auto_renew'] == 1]

renewal_success_rate = len(renewals) / len(subscriptions)

print("Renewal Success Rate:", renewal_success_rate)

# -----------------------------
# CHURN BY ENGAGEMENT BAND
# -----------------------------
engagement_churn = users.merge(model_df, on='user_id')

engagement_summary = engagement_churn.groupby('engagement_band')['will_churn_14d'].mean()

print("\nChurn by Engagement Band:")
print(engagement_summary)


# -----------------------------
# CHURN BY PLAN
# -----------------------------
plan_churn = model_df.groupby('plan_id')['will_churn_14d'].mean()

print("\nChurn by Plan:")
print(plan_churn)


# -----------------------------
# CHURN BY TENURE
# -----------------------------
users['tenure_bucket'] = pd.cut(
    users['tenure_days'],
    bins=[0, 30, 90, 180, 365, 1000],
    labels=['0-1M', '1-3M', '3-6M', '6-12M', '12M+']
)

tenure_churn = users.merge(model_df, on='user_id')

tenure_summary = tenure_churn.groupby('tenure_bucket')['will_churn_14d'].mean()

print("\nChurn by Tenure:")
print(tenure_summary)

# -----------------------------
# TOP CHURN SEGMENTS
# -----------------------------

# Engagement
engagement_summary = engagement_summary.sort_values(ascending=False)

# Plan
plan_churn_sorted = plan_churn.sort_values(ascending=False)

print("\nTop Engagement Churn:")
print(engagement_summary)

print("\nTop Plan Churn:")
print(plan_churn_sorted)

# -----------------------------
# USAGE DROP ANALYSIS
# -----------------------------

# Merge trend from model dataset
usage_drop = model_df[['user_id', 'usage_trend', 'will_churn_14d']]

# Average trend for churned vs non-churned
trend_summary = usage_drop.groupby('will_churn_14d')['usage_trend'].median()

print("\nMedian Usage Trend:")
print(trend_summary)

# -----------------------------
# PAYMENT FAILURE IMPACT
# -----------------------------

payment_impact = model_df.groupby('will_churn_14d')['total_payment_failures'].mean()

print("\nPayment Failures vs Churn:")
print(payment_impact)