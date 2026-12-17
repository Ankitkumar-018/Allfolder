## Project 4: NoBroker — The Rent Radar

### What Is This?

A fair-rent model that answers the question every tenant asks: what should this flat actually cost? Built by joining noisy public listings with a locality-attributes table you assemble yourself.

### What Skills You Will Learn

- Joining two related tables (`listings` + `locality_attributes`) in SQL
- Window functions for price-per-square-foot comparisons and locality rankings
- Cleaning genuinely messy real-world data: "25k" vs "25000", missing square footage, typo outliers
- Feature engineering for price prediction: rent/sqft, furnishing encoding, locality tier, floor band
- Linear regression with coefficients interpreted in rupees, plus an honest look at where it breaks down

### How the Analysis Works

The workflow loads a rental-listings table and a hand-built locality-attributes table, joins and queries them in SQL for the first rent-by-locality answers, cleans the listings in pandas (documenting every decision), engineers pricing features, trains a linear regression, and reports error in real rupees along with where the model prices badly.

### Folder Structure

```
4-nobroker-rent-radar/
├── rent_radar.py
├── requirements.txt
├── sql/
│   └── rent_queries.sql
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
3. Point `rent_radar.py` at your own listings source, and build your locality-attributes table (see APPROACH.md)
4. Execute `python rent_radar.py`

### The Core Question This Project Answers

| Question | What To Check |
|---|---|
| What drives rent in this city? | Linear-regression coefficients, in rupees |
| Which localities are over/under-priced? | Predicted-vs-actual by locality |
| Where does the model break down? | Residuals by locality/flat-type |

### Scope Bounds

One city, one model. Do not add more cities — add more care to your features instead.

### Extension Ideas

- Add a metro-distance feature computed from coordinates rather than hand-coded tiers
- Break out the price-per-sqft comparison by furnishing status
- Flag listings whose predicted rent is far from actual as candidate mispriced/typo rows
