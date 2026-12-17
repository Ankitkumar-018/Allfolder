# The Analytics Capstone — 5 Projects

Five standalone capstone options. Each is self-contained with its own `README.md`, `APPROACH.md`, `requirements.txt`, and script skeleton. Pick one and build it end to end: SQL → clean/explore in Python → statistics → one model, evaluated honestly → dashboard → one-page memo.

---

## Projects Overview

| # | Project | Industry | Core Technique | Time Estimate |
|---|---------|----------|-----------------|----------------|
| 1 | [Blinkit — The Quick-Commerce SLA Diagnostic](1-blinkit-sla-diagnostic/) | Operations / Quick-commerce | SQL window functions + Logistic Regression | 8–10 hrs |
| 2 | [Mamaearth — The D2C Churn Predictor](2-mamaearth-churn-predictor/) | Consumer / D2C / Growth | RFM analysis + Logistic Regression | 8–10 hrs |
| 3 | [CRED — The UPI Growth Story](3-cred-upi-growth-story/) | Fintech / Payments / Strategy | Time-series SQL + Linear Regression | 8–10 hrs |
| 4 | [NoBroker — The Rent Radar](4-nobroker-rent-radar/) | Marketplace / Real Estate | Feature engineering + Linear Regression | 8–10 hrs |
| 5 | [DeHaat — The Mandi Price Watch](5-dehaat-mandi-price-watch/) | Agri-tech / Supply Chain | Seasonal analysis + Linear Regression | 8–10 hrs |

Total effort per project: ~40 hours across the full pipeline (data assembly, SQL, cleaning, EDA, modelling, dashboard, memo).

---

## Project 1: Blinkit — The Quick-Commerce SLA Diagnostic

**What it does:** Diagnoses why the 10-minute delivery SLA is slipping in two cities and flags orders at risk of running late before they do.

**What you learn:** SQL window functions & CTEs, pandas cleaning of timestamp data, logistic regression, confusion-matrix evaluation

```bash
cd 1-blinkit-sla-diagnostic
pip install -r requirements.txt
python sla_diagnostic.py
```

> Full details: [1-blinkit-sla-diagnostic/README.md](1-blinkit-sla-diagnostic/README.md)

---

## Project 2: Mamaearth — The D2C Churn Predictor

**What it does:** Builds an RFM profile from raw transactions, defines and defends a churn threshold, and flags customers likely to leave.

**What you learn:** SQL aggregation for RFM, churn-threshold reasoning, logistic regression, coefficient interpretation

```bash
cd 2-mamaearth-churn-predictor
pip install -r requirements.txt
python churn_predictor.py
```

> Full details: [2-mamaearth-churn-predictor/README.md](2-mamaearth-churn-predictor/README.md)

---

## Project 3: CRED — The UPI Growth Story

**What it does:** Assembles 24+ months of UPI market data and answers whether the market is broadening or concentrating, then projects next quarter.

**What you learn:** Multi-file assembly & reconciliation, window functions for market share, concentration metrics, linear regression forecasting

```bash
cd 3-cred-upi-growth-story
pip install -r requirements.txt
python upi_growth_story.py
```

> Full details: [3-cred-upi-growth-story/README.md](3-cred-upi-growth-story/README.md)

---

## Project 4: NoBroker — The Rent Radar

**What it does:** Builds a fair-rent model for one city from noisy listings joined with a locality-attributes table you assemble yourself.

**What you learn:** Table joins, messy string/number cleaning, feature engineering, linear regression with interpretable coefficients

```bash
cd 4-nobroker-rent-radar
pip install -r requirements.txt
python rent_radar.py
```

> Full details: [4-nobroker-rent-radar/README.md](4-nobroker-rent-radar/README.md)

---

## Project 5: DeHaat — The Mandi Price Watch

**What it does:** Turns daily mandi arrivals/prices into a sell-timing recommendation for one crop across 5–10 markets.

**What you learn:** Rolling averages & seasonal CTEs, arrivals-vs-price relationship, linear regression coefficient interpretation

```bash
cd 5-dehaat-mandi-price-watch
pip install -r requirements.txt
python mandi_price_watch.py
```

> Full details: [5-dehaat-mandi-price-watch/README.md](5-dehaat-mandi-price-watch/README.md)

---

## Folder Structure

```
AIcap/
├── README.md                          ← You are here
├── 1-blinkit-sla-diagnostic/
├── 2-mamaearth-churn-predictor/
├── 3-cred-upi-growth-story/
├── 4-nobroker-rent-radar/
└── 5-dehaat-mandi-price-watch/
```

Each project folder contains:

```
project-name/
├── README.md         ← Situation, pipeline, skills, setup
├── APPROACH.md        ← Part A (worked pseudocode) + Part B (blank template to fill)
├── requirements.txt   ← pip dependencies
└── <script>.py         ← Main script skeleton (fill in as you build)
```

No datasets are bundled — pick and load your own source for each project's `orders`/`transactions`/`listings` table before running the script.

---

## Tips

1. **Read `APPROACH.md` first** — fill in Part B before writing code.
2. **Build Solid first, end to end** — a rough complete pipeline beats a polished partial one.
3. **Document cleaning decisions as you make them** — this becomes your data-quality note.
4. **Report error/confusion matrix honestly** — accuracy alone misleads on imbalanced data.
5. **Keep an AI prompt log** — including at least one moment the AI was confidently wrong and how you caught it.
