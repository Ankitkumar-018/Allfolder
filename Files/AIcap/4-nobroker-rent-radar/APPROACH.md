# Approach: NoBroker Rent Radar

## Part A — Worked Pseudocode (read this first)

```
1. ASSEMBLE
   - listings: listing_id, city, locality, bhk, size_sqft, rent, floor, total_floors,
               furnishing_status, tenant_preferred
   - locality_attributes (you build this): locality, zone, metro_distance_km, tech_park_nearby
   - load both into a database, join on locality

2. SQL — first questions (sql/rent_queries.sql)
   - median rent by locality, ranked
   - price-per-sqft by locality (window function)

3. CLEAN (pandas) — this dataset will fight you
   - normalise rent strings ("25k" -> 25000)
   - handle missing square footage
   - flag/handle outliers that are typos, not penthouses (document each call)

4. EXPLORE (seaborn)
   - rent distribution across the city
   - rent vs size, rent vs locality tier

5. ENGINEER FEATURES
   - rent_per_sqft, furnishing_encoded, locality_tier, floor_band

6. MODEL
   - LinearRegression predicting rent (or log(rent) if skewed)
   - interpret coefficients: which features carry the price, and by how much (in ₹)
   - report error in rupees (e.g. MAE), not just R²
   - identify localities/flat-types where the model prices badly, and why

7. DECISION LAYER
   - locality rankings, price drivers, predicted-vs-actual for the dashboard
   - memo: what drives rent, where listings look mispriced, what data would help
```

## Part B — Your Turn (fill this in before you code)

**1. Which city and listings source are you using?**


**2. List the locality attributes you'll gather yourself (zone, metro access, tech-park proximity, etc.) and where you'll source them.**


**3. Find three messy values in your raw rent/size columns. How will you normalise each?**


**4. Which outliers look like typos vs genuine penthouses — what rule will you use to tell them apart?**


**5. Write your two SQL queries in plain English before you write SQL:**
- Median rent by locality (ranked):
- Price-per-sqft comparison (window function):

**6. Which features do you expect to carry the most weight in the model, and in which direction?**


**7. Pick one locality or flat-type you expect the model to price badly. Why?**

