## Project 3: CRED — The UPI Growth Story

### What Is This?

An evidence-based answer to the question every Indian fintech strategist argues about: is UPI's growth broadening across apps and banks, or concentrating into a duopoly? Built from the public monthly record, not opinion.

### What Skills You Will Learn

- Assembling and reconciling multiple monthly files with inconsistent naming/formats
- SQL window functions for market share over time, month-on-month growth, and rankings
- CTEs to structure a market-concentration analysis
- Reading seasonality (festive-month spikes) out of a time series
- Linear regression for a transaction-volume growth projection, with named risks to the projection

### How the Analysis Works

The workflow assembles monthly app-wise and bank-wise UPI statistics into a database, computes market share/growth/rankings and a concentration measure in SQL, explores trend and seasonality in pandas, fits a linear regression to project next quarter's volume, and states plainly what could break that projection.

### Folder Structure

```
3-cred-upi-growth-story/
├── upi_growth_story.py
├── requirements.txt
├── sql/
│   └── market_share.sql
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
3. Point `upi_growth_story.py` at your own assembled monthly UPI source (see APPROACH.md)
4. Execute `python upi_growth_story.py`

### The Core Question This Project Answers

| Question | What To Check |
|---|---|
| Is the market broadening or concentrating? | Concentration curve / HHI over time |
| Who's gaining and who's losing share? | App-wise market-share window function |
| Where is volume headed next quarter? | Linear regression projection + named risks |

### Scope Bounds

24–36 months of data, top apps plus a long-tail bucket, one model. The insight lives in the shares and the concentration, not in forecasting precision.

### Extension Ideas

- Add bank-wise PSP splits alongside app-wise splits and compare concentration at each layer
- Mark known events (pricing changes, new entrants, regulation) directly on the trend chart
- Build a "what if the top app lost 5 points of share" scenario table
