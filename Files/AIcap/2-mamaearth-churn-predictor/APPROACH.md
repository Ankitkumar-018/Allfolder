# Approach: Mamaearth Churn Predictor

## Part A — Worked Pseudocode (read this first)

```
1. LOAD
   - read raw transactions into a local SQL database
   - transactions: customer_id, order_id, order_date, order_value, is_return

2. SQL — RFM (sql/rfm.sql)
   - recency   -> days since MAX(order_date) per customer, relative to a snapshot date
   - frequency -> COUNT(order_id) per customer over the window
   - monetary  -> SUM(order_value) per customer
   - build one rfm table keyed on customer_id

3. CLEAN (pandas)
   - drop/flag duplicate orders (same customer, same order_id twice)
   - decide how to treat returns (subtract from monetary? drop the order?)
   - decide how to treat one-time buyers (no repeat purchase at all — are they "churned" by definition or excluded?)

4. EXPLORE (pandas + seaborn)
   - distribution of inter-purchase gaps for repeat customers
   - pick the percentile/gap where "still active" clearly tips into "gone"
   - write down WHY you picked that number — this is the churn definition you'll defend

5. LABEL
   - churn = 1 if recency > your_threshold_days else 0

6. ENGINEER FEATURES
   - recency, frequency, monetary (+ maybe avg order value, category diversity)

7. MODEL
   - train/test split, stratify on churn (likely imbalanced)
   - LogisticRegression
   - confusion matrix, precision/recall — explain what the model catches and misses
   - overfitting check: train score vs test score
   - pull out coefficients, translate each into a plain-English behaviour

8. DECISION LAYER
   - segment customers by churn risk for the dashboard
   - draft the retention memo + the ethics paragraph
```

## Part B — Your Turn (fill this in before you code)

**1. What transaction-level source are you using, and what's your snapshot date for computing recency?**


**2. How will you treat returns and one-time buyers in your RFM calculation? Justify each call.**


**3. Plot the inter-purchase gap distribution — where's the elbow, and what threshold (in days) does it suggest?**


**4. Write your churn definition in one sentence, as if defending it to the growth team:**


**5. Which RFM-derived features will you feed the model, and what do you expect each coefficient's sign to be?**


**6. Since churners are probably a minority class, which metric will you lead with, and why?**


**7. Draft one honest paragraph: where does personalised retention targeting stop helping customers and start taking advantage of them?**

