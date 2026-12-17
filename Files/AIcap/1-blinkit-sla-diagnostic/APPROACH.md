# Approach: Blinkit SLA Diagnostic

## Part A — Worked Pseudocode (read this first)

```
1. LOAD
   - read orders, stores, delivery_partners into a local SQL database
   - orders: order_id, store_id, city, category, order_time, delivered_time,
             promised_minutes, distance_km
   - stores: store_id, city, dark_store_cluster
   - delivery_partners: partner_id, store_id, vehicle_type

2. SQL DIAGNOSTICS (sql/diagnostics.sql)
   - on_time_rate_by_city_hour  -> GROUP BY city, hour
   - store_ranking              -> RANK() OVER (PARTITION BY city ORDER BY on_time_rate)
   - hourly_compliance_trend    -> WITH cte AS (...) SELECT ... trend over the month

3. CLEAN (pandas)
   - compute delivery_minutes = delivered_time - order_time
   - drop / flag impossible values (delivery_minutes < 0, > some sane cap)
   - handle missing timestamps (drop vs impute — document the call either way)

4. EXPLORE (seaborn)
   - distribution of delivery_minutes overall
   - delivery_minutes by hour, by store cluster, by category
   - one chart per question, each making a single point

5. ENGINEER FEATURES
   - order_hour, store_id, category, distance_band (bin distance_km)
   - target: at_risk = delivery_minutes > promised_minutes

6. MODEL
   - train/test split (stratify on at_risk — it's likely imbalanced)
   - LogisticRegression on engineered features
   - report confusion matrix, precision/recall, not just accuracy
   - compare train vs test score to check overfitting

7. DECISION LAYER
   - rank the top 3 bottlenecks (hour, store, category) with evidence
   - export the tables the dashboard needs
```

## Part B — Your Turn (fill this in before you code)

**1. What are your two cities and what does "one month of data" mean for your source?**


**2. What counts as an "impossible" delivery time in your data, and how will you handle it — drop, cap, or flag?**


**3. Write the three SQL queries in plain English before you write SQL:**
- On-time rate by city and hour:
- Store-level ranking:
- Hourly compliance trend (CTE):

**4. What features will your logistic regression use, and why might each one predict lateness?**


**5. Since most orders are probably on-time, which metric will you lead with instead of accuracy, and why?**


**6. What are your top 3 candidate bottlenecks going in — and what evidence would prove or disprove each?**

