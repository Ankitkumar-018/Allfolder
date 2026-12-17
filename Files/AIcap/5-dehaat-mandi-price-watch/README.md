## Project 5: DeHaat — The Mandi Price Watch

### What Is This?

A sell-timing recommendation, built from the public Agmarknet record, that answers the two questions every farmer producer organisation asks every season: when should we sell, and in which market?

### What Skills You Will Learn

- Assembling daily arrivals/prices across 5–10 mandis and 2–3 years, reconciling gaps and unit inconsistencies
- SQL window functions for rolling average prices and year-on-year comparisons
- CTEs to build the seasonal pattern per market
- Reading the arrivals-vs-price relationship out of the data
- Linear regression with coefficients interpreted as ₹-per-unit-arrivals and ₹-by-month

### How the Analysis Works

The workflow loads daily arrivals/prices for one commodity across several mandis into a database, computes rolling averages and seasonal patterns per market in SQL, explores the seasonal curve and arrivals-price relationship in pandas, fits a linear regression relating price to arrivals/season/market, and reports error honestly alongside what the model can't see.

### Folder Structure

```
5-dehaat-mandi-price-watch/
├── mandi_price_watch.py
├── requirements.txt
├── sql/
│   └── seasonal_pattern.sql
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
3. Point `mandi_price_watch.py` at your own arrivals/prices source (see APPROACH.md)
4. Execute `python mandi_price_watch.py`

### The Core Question This Project Answers

| Question | What To Check |
|---|---|
| When should farmers sell? | Seasonal price curve per market |
| Where should farmers sell? | Market-to-market price comparison |
| What moves the price? | Regression coefficients on arrivals/season/market |

### Scope Bounds

One crop, one state's markets, 2–3 years. The recommendation matters more than the model's sophistication.

### Extension Ideas

- Add a rolling year-on-year comparison chart per market
- Flag months where arrivals data looks anomalous (duplicate reporting, gaps)
- Build a simple "best market this week" lookup from the fitted model
