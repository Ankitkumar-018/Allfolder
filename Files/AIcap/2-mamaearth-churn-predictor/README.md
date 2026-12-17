## Project 2: Mamaearth — The D2C Churn Predictor

### What Is This?

A search for the signals that a customer is about to quietly stop buying — built entirely from raw transaction history, with a churn definition you define and defend yourself, then a model that flags at-risk customers while there's still time to win them back.

### What Skills You Will Learn

- Turning a raw transaction log into an RFM (Recency, Frequency, Monetary) profile with SQL aggregations and window functions
- Defending a non-obvious threshold: at what gap does "dormant" become "gone"?
- Cleaning duplicate orders, returns, and one-time buyers in pandas
- Logistic regression on imbalanced classes (churners are usually a minority)
- Interpreting coefficients in plain language: which behaviours predict leaving?
- Writing about the ethics of retention targeting, not just the model

### How the Analysis Works

The workflow loads a customer transaction table, computes RFM per customer in SQL, explores purchase-cycle statistics in pandas to pick a defensible churn threshold, engineers RFM-based features, trains a logistic regression to classify likely-to-churn customers, and evaluates it with a confusion matrix built for an imbalanced target.

### Folder Structure

```
2-mamaearth-churn-predictor/
├── churn_predictor.py
├── requirements.txt
├── sql/
│   └── rfm.sql
├── charts/
├── APPROACH.md
└── README.md
```

### Requirements

- Python 3.9+
- pip
- A SQL engine (SQLite is enough)

### Setup Steps

1. Navigate to project folder
2. Run `pip install -r requirements.txt`
3. Point `churn_predictor.py` at your own transaction-history source (see APPROACH.md)
4. Execute `python churn_predictor.py`

### The Core Question This Project Answers

| Question | What To Check |
|---|---|
| How often do repeat customers actually buy? | Distribution of inter-purchase gaps |
| Where does dormant become gone? | Your defended churn threshold |
| Which behaviours predict leaving? | Logistic regression coefficients |

### Scope Bounds

One brand's dataset, one churn definition, one model. Resist adding models — add care to the churn definition instead, since everything downstream depends on it.

### Extension Ideas

- Segment the churn-risk dashboard by acquisition channel or first-purchase category
- Compare a 30-day vs 60-day churn definition and show how the model's precision/recall shifts
- Add a monetary-value-weighted view: which at-risk customers are worth saving first?
