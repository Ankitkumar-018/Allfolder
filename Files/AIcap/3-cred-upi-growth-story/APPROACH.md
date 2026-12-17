# Approach: CRED UPI Growth Story

## Part A — Worked Pseudocode (read this first)

```
1. ASSEMBLE
   - collect monthly files: app-wise volumes/values, bank-wise volumes/values
   - normalise column names/formats across months (they will differ) — log every fix
   - load into a database as upi_monthly(app_or_bank, month, volume, value)

2. SQL — market share & trend (sql/market_share.sql)
   - market_share  -> volume / SUM(volume) OVER (PARTITION BY month)
   - mom_growth    -> volume / LAG(volume) OVER (PARTITION BY app ORDER BY month) - 1
   - ranking       -> RANK() OVER (PARTITION BY month ORDER BY volume DESC)
   - concentration -> WITH cte AS (market shares) SELECT month, SUM(share*share) AS hhi FROM cte GROUP BY month

3. CLEAN (pandas)
   - reconcile the month-to-month schema drift, note every fix in the notebook

4. EXPLORE (seaborn)
   - overall growth trend
   - festive-month seasonality
   - HHI/concentration curve over time — is it rising or falling?

5. MODEL
   - LinearRegression: transaction_volume ~ time_index (+ seasonality dummy if useful)
   - project next quarter
   - report error (e.g. MAPE) honestly
   - list events that could break the projection: pricing changes, new entrants, regulation

6. DECISION LAYER
   - answer directly: broadening or concentrating?
   - what does it mean for a challenger like CRED?
```

## Part B — Your Turn (fill this in before you code)

**1. Which months and which source files are you assembling (list them)?**


**2. What schema/naming inconsistencies did you find across files, and how did you reconcile them?**


**3. Write your three SQL queries in plain English before you write SQL:**
- Market share by month:
- Month-on-month growth:
- Concentration measure (HHI or similar):

**4. Looking at your concentration curve, is the market broadening or concentrating — and what's your evidence?**


**5. What does your linear regression assume that might not hold for the next quarter?**


**6. Name three real-world events that could break your projection, and roughly how each would move it.**

