# Subscription Churn Early-Warning & Retention Strategy

## Project Overview
This project analyzes user behavior, subscription lifecycle, and payment patterns to identify drivers of churn and build an early-warning system to predict churn within a 14-day horizon. The project also proposes targeted retention strategies and estimates business impact.

---

## Churn Definition
A user is considered churned if:
- The subscription is cancelled, OR
- The subscription is not renewed within 14 days after expiry

---

## Prediction Horizon
- Prediction Window: 14 days
- Observation Window: Last 4 weeks of user behavior
- As-of Date: 1st Feb 2026

---

## Data Pipeline (ETL)
The ETL pipeline performs:
- Data loading from raw CSV files
- Duplicate removal
- Missing value handling based on business logic
- Text normalization (lowercase, trimmed)
- Date standardization
- Feature engineering

---

## Curated Outputs
The following datasets are generated:

### 1. dim_users_enriched.csv
User-level features:
- tenure_days
- lifetime_paid_months
- last_active_date
- engagement_band

### 2. fact_user_weekly.csv
Weekly user behavior:
- usage metrics
- payment activity
- renewal signals

### 3. model_churn_dataset.csv
Model-ready dataset:
- behavioral features (last 4 weeks)
- payment signals
- usage trends
- churn label (will_churn_14d)

---

## Model
Two models were trained:
- Logistic Regression (selected)
- Random Forest

Evaluation Metrics:
- ROC-AUC
- Confusion Matrix

The final model achieves high predictive performance and enables early churn detection.

---

## Retention Strategy
Target high-risk users identified by the model using:
- Engagement nudges
- Discount offers
- Payment retry interventions

---

## Impact Estimation
Scenario-based projections show:
- Positive net revenue impact across all scenarios
- Significant churn reduction potential

---

## Dashboard
A Power BI dashboard includes:
- Executive summary
- Cohort & segment analysis
- Churn drivers
- Model targeting insights

---

## How to Run
1. Run `etl_pipeline.py` to generate datasets
2. Run `analysis.py` for KPI and insights
3. Run `model.py` for churn prediction and evaluation
4. Open Power BI dashboard file in `/dashboard`

---

## Tools Used
- Python (Pandas, Scikit-learn)
- Power BI