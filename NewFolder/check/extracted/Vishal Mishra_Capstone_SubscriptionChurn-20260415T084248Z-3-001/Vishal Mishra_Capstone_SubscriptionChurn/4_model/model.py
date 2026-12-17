# =============================
# PART D — CHURN PREDICTION MODEL
# =============================

import pandas as pd

# -----------------------------
# STEP 1: LOAD DATA
# -----------------------------
df = pd.read_csv('Vishal Mishra_Capstone_SubscriptionChurn/1_data/model_churn_dataset.csv')

# -----------------------------
# STEP 2: FEATURE SELECTION
# -----------------------------
features = [
    'avg_active_days',
    'avg_minutes',
    'avg_sessions',
    'total_payment_failures',
    'total_payment_attempts',
    'usage_trend',
    'days_since_last_activity',
    'plan_price'
]

X = df[features].fillna(0)
y = df['will_churn_14d']


# -----------------------------
# STEP 3: TRAIN-TEST SPLIT
# -----------------------------
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)


# -----------------------------
# STEP 4: MODEL 1 — LOGISTIC REGRESSION
# -----------------------------
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

log_model = LogisticRegression(max_iter=1000)
log_model.fit(X_train, y_train)

y_pred_prob = log_model.predict_proba(X_test)[:, 1]
roc_log = roc_auc_score(y_test, y_pred_prob)

print("Logistic Regression ROC-AUC:", roc_log)


# -----------------------------
# STEP 5: MODEL 2 — RANDOM FOREST
# -----------------------------
from sklearn.ensemble import RandomForestClassifier

rf_model = RandomForestClassifier(n_estimators=100, random_state=42)
rf_model.fit(X_train, y_train)

y_pred_rf = rf_model.predict_proba(X_test)[:, 1]
roc_rf = roc_auc_score(y_test, y_pred_rf)

print("Random Forest ROC-AUC:", roc_rf)

# -----------------------------
# STEP 6: THRESHOLD + CONFUSION MATRIX
# -----------------------------
from sklearn.metrics import confusion_matrix

# Set threshold
threshold = 0.3  # business-friendly (catch more churn)

y_pred = (y_pred_prob >= threshold).astype(int)

cm = confusion_matrix(y_test, y_pred)

print("\nConfusion Matrix:")
print(cm)
# -----------------------------
# STEP 7: FEATURE IMPORTANCE (LOGISTIC)
# -----------------------------

import pandas as pd

feature_importance = pd.DataFrame({
    'feature': features,
    'coefficient': log_model.coef_[0]
})

feature_importance['abs_coeff'] = feature_importance['coefficient'].abs()

feature_importance = feature_importance.sort_values(by='abs_coeff', ascending=False)

print("\nFeature Importance:")
print(feature_importance)

# -----------------------------
# STEP 8: CREATE RISK SEGMENTS
# -----------------------------

# Predict probability for ALL users
df['churn_probability'] = log_model.predict_proba(X)[:, 1]

# Create risk bands
def risk_band(p):
    if p > 0.7:
        return 'high'
    elif p > 0.4:
        return 'medium'
    else:
        return 'low'

df['risk_band'] = df['churn_probability'].apply(risk_band)

print("\nRisk Band Distribution:")
print(df['risk_band'].value_counts())

# -----------------------------
# STEP 9: TARGET USERS
# -----------------------------

high_risk_users = df[df['risk_band'] == 'high']

print("\nHigh Risk Users Count:", high_risk_users.shape[0])

# =============================
# PART F — IMPACT ESTIMATION
# =============================

# -----------------------------
# BASELINE NUMBERS
# -----------------------------
total_users = df.shape[0]
churn_rate = df['will_churn_14d'].mean()

high_risk_users = df[df['risk_band'] == 'high']
num_high_risk = high_risk_users.shape[0]

avg_revenue_per_user = df['plan_price'].mean()


# -----------------------------
# ASSUMPTIONS (SCENARIOS)
# -----------------------------
# Conservative / Base / Best

reduction_rates = {
    'base': 0.15,   # 15% churn reduction
    'best': 0.25,   # 25% reduction
    'worst': 0.10   # 10% reduction
}

discount_rate = 0.10  # 10% discount


# -----------------------------
# CALCULATIONS
# -----------------------------
results = []

for scenario, reduction in reduction_rates.items():
    
    users_saved = num_high_risk * reduction
    
    revenue_saved = users_saved * avg_revenue_per_user
    
    discount_cost = revenue_saved * discount_rate
    
    net_impact = revenue_saved - discount_cost
    
    results.append({
        'scenario': scenario,
        'users_saved': users_saved,
        'revenue_saved': revenue_saved,
        'discount_cost': discount_cost,
        'net_impact': net_impact
    })

impact_df = pd.DataFrame(results)

print("\nImpact Estimation:")
print(impact_df)