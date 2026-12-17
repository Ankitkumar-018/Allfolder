## Project 1: Blinkit — The Quick-Commerce SLA Diagnostic

### What Is This?

An investigation into why Blinkit's 10-minute delivery SLA is slipping in Mumbai and Bengaluru — which hours, which dark stores, which categories are dragging the on-time rate down — followed by a model that flags orders at risk of running late before they do.

### What Skills You Will Learn

- Modelling `orders`, `stores`, `delivery_partners` as related tables in a database
- SQL `GROUP BY` for on-time rate by city/hour, window functions for store rankings, CTEs for the hourly compliance trend
- Cleaning timestamp data and handling impossible values (e.g. negative delivery minutes)
- Seaborn distributions to see how delivery time shifts by hour, store cluster, category
- Feature engineering (order hour, store, category, distance band) for a logistic regression
- Evaluating a classifier honestly on imbalanced classes: confusion matrix over accuracy, overfitting check

### How the Analysis Works

The workflow loads the orders/stores/delivery-partners tables, runs the SQL diagnostics to locate bottlenecks, explores the shape of delivery-time distributions in pandas, engineers features, trains a logistic regression to classify at-risk vs on-time orders, and evaluates it with a confusion matrix rather than accuracy alone.

### Folder Structure

```
1-blinkit-sla-diagnostic/
├── sla_diagnostic.py
├── requirements.txt
├── sql/
│   └── diagnostics.sql
├── charts/
├── APPROACH.md
└── README.md
```

### Requirements

- Python 3.9+
- pip
- A SQL engine (SQLite is enough — no server needed)

### Setup Steps

1. Navigate to project folder
2. Run `pip install -r requirements.txt`
3. Point `sla_diagnostic.py` at your own `orders` / `stores` / `delivery_partners` source (see APPROACH.md)
4. Execute `python sla_diagnostic.py`

### The 3 Questions This Project Answers

| Question | What To Check |
|---|---|
| Is it certain hours? | On-time rate by hour of day, per city |
| Is it certain dark stores? | Store-level on-time ranking (window function) |
| Is it certain categories? | On-time rate by product category, distance band |

### Scope Bounds

Two cities, one month of data, one model. A sharp answer about one city's evening collapse beats a shallow tour of everything.

### Extension Ideas

- Add delivery-partner-level performance to the bottleneck ranking
- Break the at-risk model out by city and compare feature importance
- Turn the hourly compliance trend into a live-monitoring style chart
