import pandas as pd

# -----------------------------
# STEP 1: LOAD DATA
# -----------------------------
users = pd.read_csv('Datasets/users.csv')
plans = pd.read_csv('Datasets/plans.csv')
subscriptions = pd.read_csv('Datasets/subscriptions.csv')
payments = pd.read_csv('Datasets/payments.csv')
usage = pd.read_csv('Datasets/usage_daily.csv')
campaign = pd.read_csv('Datasets/campaign_touchpoints.csv')


# -----------------------------
# STEP 2: REMOVE DUPLICATES
# -----------------------------
users = users.drop_duplicates()
subscriptions = subscriptions.drop_duplicates()
payments = payments.drop_duplicates()
usage = usage.drop_duplicates()
campaign = campaign.drop_duplicates()


# -----------------------------
# STEP 3: HANDLE MISSING VALUES
# -----------------------------
users['preferred_device'] = users['preferred_device'].fillna('unknown')

payments['failure_reason'] = payments['failure_reason'].fillna('no_failure')

campaign['campaign_type'] = campaign['campaign_type'].fillna('unknown')


# -----------------------------
# STEP 4: STANDARDIZE TEXT
# -----------------------------

# Users
users['segment'] = users['segment'].str.lower().str.strip()
users['preferred_device'] = users['preferred_device'].str.lower().str.strip()

# Payments
payments['payment_method'] = payments['payment_method'].str.lower().str.strip()
payments['payment_status'] = payments['payment_status'].str.lower().str.strip()

# Campaign
campaign['channel'] = campaign['channel'].str.lower().str.strip()
campaign['campaign_type'] = campaign['campaign_type'].str.lower().str.strip()


# -----------------------------
# STEP 5: DATE CONVERSION
# -----------------------------
users['signup_date'] = pd.to_datetime(users['signup_date'])

subscriptions['start_date'] = pd.to_datetime(subscriptions['start_date'])
subscriptions['end_date'] = pd.to_datetime(subscriptions['end_date'])
subscriptions['cancel_date'] = pd.to_datetime(subscriptions['cancel_date'])

payments['payment_date'] = pd.to_datetime(payments['payment_date'])

usage['date'] = pd.to_datetime(usage['date'])

campaign['touch_date'] = pd.to_datetime(campaign['touch_date'])


print("ETL Step 1 Completed ✅")

# -----------------------------
# STEP 6: DERIVED FEATURES - USER LEVEL
# -----------------------------

# 1. Tenure (today - signup_date)
today = pd.to_datetime("2026-02-01")  # fixed date for consistency
users['tenure_days'] = (today - users['signup_date']).dt.days


# 2. Lifetime paid months (count successful payments)
successful_payments = payments[payments['payment_status'] == 'success']

lifetime_paid = successful_payments.groupby('user_id').size().reset_index(name='lifetime_paid_months')

users = users.merge(lifetime_paid, on='user_id', how='left')

users['lifetime_paid_months'] = users['lifetime_paid_months'].fillna(0)


# 3. Last active date (from usage)
last_active = usage.groupby('user_id')['date'].max().reset_index(name='last_active_date')

users = users.merge(last_active, on='user_id', how='left')


# 4. Engagement band (based on avg minutes per user)
avg_usage = usage.groupby('user_id')['minutes_used'].mean().reset_index()

def assign_band(x):
    if x < 10:
        return 'low'
    elif x < 30:
        return 'medium'
    else:
        return 'high'

avg_usage['engagement_band'] = avg_usage['minutes_used'].apply(assign_band)

users = users.merge(avg_usage[['user_id', 'engagement_band']], on='user_id', how='left')


# -----------------------------
# STEP 7: SAVE OUTPUT
# -----------------------------
users.to_csv('Vishal Mishra_Capstone_SubscriptionChurn/1_data/dim_users_enriched.csv', index=False)

print("dim_users_enriched.csv created ✅")

# -----------------------------
# STEP 8: CREATE WEEKLY DATA
# -----------------------------

# Create week_start column
usage['week_start'] = usage['date'] - pd.to_timedelta(usage['date'].dt.weekday, unit='d')


# -----------------------------
# Weekly usage aggregation
# -----------------------------
weekly_usage = usage.groupby(['user_id', 'week_start']).agg(
    active_days_week=('date', 'nunique'),
    total_minutes_week=('minutes_used', 'sum'),
    sessions_week=('sessions_count', 'sum'),
    feature_usage_count_week=('feature_events', 'sum')
).reset_index()


# -----------------------------
# Weekly payment signals
# -----------------------------
payments['week_start'] = payments['payment_date'] - pd.to_timedelta(payments['payment_date'].dt.weekday, unit='d')

weekly_payments = payments.groupby(['user_id', 'week_start']).agg(
    payment_attempts_week=('payment_id', 'count'),
    payment_failures_week=('payment_status', lambda x: (x == 'failed').sum())
).reset_index()


# -----------------------------
# Merge usage + payments
# -----------------------------
fact_weekly = weekly_usage.merge(
    weekly_payments,
    on=['user_id', 'week_start'],
    how='left'
)

fact_weekly['payment_attempts_week'] = fact_weekly['payment_attempts_week'].fillna(0)
fact_weekly['payment_failures_week'] = fact_weekly['payment_failures_week'].fillna(0)


# -----------------------------
# Renewal due flag
# -----------------------------
subscriptions['week_start'] = subscriptions['end_date'] - pd.to_timedelta(subscriptions['end_date'].dt.weekday, unit='d')

renewals = subscriptions[['user_id', 'week_start']].copy()
renewals['renewal_due_flag'] = 1

fact_weekly = fact_weekly.merge(
    renewals,
    on=['user_id', 'week_start'],
    how='left'
)

fact_weekly['renewal_due_flag'] = fact_weekly['renewal_due_flag'].fillna(0)


# -----------------------------
# SAVE OUTPUT
# -----------------------------
fact_weekly.to_csv('Vishal Mishra_Capstone_SubscriptionChurn/1_data/fact_user_weekly.csv', index=False)

print("fact_user_weekly.csv created ✅")

# -----------------------------
# STEP 9: MODEL DATASET
# -----------------------------

# Define as_of_date
as_of_date = pd.to_datetime("2026-02-01")

# Filter last 4 weeks of data
last_4_weeks = fact_weekly[
    (fact_weekly['week_start'] >= as_of_date - pd.Timedelta(weeks=4)) &
    (fact_weekly['week_start'] < as_of_date)
]


# -----------------------------
# Aggregate features
# -----------------------------
model_features = last_4_weeks.groupby('user_id').agg(
    avg_active_days=('active_days_week', 'mean'),
    avg_minutes=('total_minutes_week', 'mean'),
    avg_sessions=('sessions_week', 'mean'),
    total_payment_failures=('payment_failures_week', 'sum'),
    total_payment_attempts=('payment_attempts_week', 'sum')
).reset_index()


# -----------------------------
# Trend feature (last week vs previous)
# -----------------------------
last_week = last_4_weeks.sort_values('week_start').groupby('user_id').tail(1)

prev_weeks = last_4_weeks.groupby('user_id').agg(
    prev_avg_minutes=('total_minutes_week', 'mean')
).reset_index()

trend = last_week[['user_id', 'total_minutes_week']].merge(prev_weeks, on='user_id')

trend['usage_trend'] = trend['total_minutes_week'] - trend['prev_avg_minutes']

model_features = model_features.merge(trend[['user_id', 'usage_trend']], on='user_id', how='left')


# -----------------------------
# Days since last activity
# -----------------------------
last_active = usage.groupby('user_id')['date'].max().reset_index()

last_active['days_since_last_activity'] = (as_of_date - last_active['date']).dt.days

model_features = model_features.merge(
    last_active[['user_id', 'days_since_last_activity']],
    on='user_id',
    how='left'
)


# -----------------------------
# Plan info
# -----------------------------
latest_plan = subscriptions.sort_values('end_date').groupby('user_id').tail(1)

model_features = model_features.merge(
    latest_plan[['user_id', 'plan_id', 'plan_price']],
    on='user_id',
    how='left'
)


# -----------------------------
# CHURN LABEL (CRITICAL)
# -----------------------------
subscriptions['churn_flag'] = (
    (subscriptions['status'] == 'cancelled') |
    (subscriptions['end_date'] < as_of_date - pd.Timedelta(days=14))
).astype(int)

churn = subscriptions.groupby('user_id')['churn_flag'].max().reset_index()

model_df = model_features.merge(churn, on='user_id', how='left')

model_df.rename(columns={'churn_flag': 'will_churn_14d'}, inplace=True)


# -----------------------------
# SAVE OUTPUT
# -----------------------------
model_df.to_csv('Vishal Mishra_Capstone_SubscriptionChurn/1_data/model_churn_dataset.csv', index=False)

print("model_churn_dataset.csv created ✅")