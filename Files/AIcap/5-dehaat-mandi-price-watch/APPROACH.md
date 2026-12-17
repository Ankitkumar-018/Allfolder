# Approach: DeHaat Mandi Price Watch

## Part A — Worked Pseudocode (read this first)

```
1. ASSEMBLE
   - daily_prices: mandi, commodity, date, arrivals_qty, min_price, max_price, modal_price
   - pull for one commodity, 5-10 mandis, 2-3 years
   - load into a database

2. SQL — seasonal pattern (sql/seasonal_pattern.sql)
   - rolling_avg_price -> AVG(modal_price) OVER (PARTITION BY mandi ORDER BY date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)
   - yoy_comparison     -> modal_price vs same date/month, prior year
   - seasonal_pattern    -> WITH cte AS (...) SELECT mandi, month, AVG(modal_price) ... GROUP BY mandi, month

3. CLEAN (pandas)
   - reconcile gaps, unit inconsistencies (quintal vs kg), duplicate reporting days
   - keep a log of every fix

4. EXPLORE (seaborn)
   - seasonal price curve (price by month, per market)
   - arrivals vs price scatter
   - market-to-market comparison

5. MODEL
   - LinearRegression: price ~ arrivals_qty + month (season) + mandi
   - interpret coefficients: ₹ change in price per unit arrivals; which months pay more
   - report error honestly (MAE in ₹)
   - name what the model can't see: weather shocks, MSP announcements, policy changes

6. DECISION LAYER
   - selling windows + markets the data supports, uncertainty stated plainly
```

## Part B — Your Turn (fill this in before you code)

**1. Which commodity, which state, and which 5-10 mandis are you using?**


**2. What gaps/unit inconsistencies/duplicate days did you find, and how did you reconcile each?**


**3. Write your three SQL queries in plain English before you write SQL:**
- Rolling average price:
- Year-on-year comparison:
- Seasonal pattern per market (CTE):

**4. Looking at the seasonal curve, which months genuinely pay more — and does that hold across all your mandis or just some?**


**5. What sign and rough magnitude do you expect on the arrivals coefficient, and why?**


**6. What can your model not see that could break a farmer's decision if they relied on it alone?**

