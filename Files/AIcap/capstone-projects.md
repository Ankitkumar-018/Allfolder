# The Analytics Capstone — Project Options with Datasets & Tools

IIT Mandi | AI-Powered Coding and Analytics Programme
Source: *The Analytics Capstone – Project Handbook*

Every project below follows the same pipeline: **data → database (SQL) → clean/explore (Python) → statistics → one model, evaluated honestly → dashboard → one-page memo**. Solid baseline deliverables (README, SQL + notebook, published dashboard, memo, AI workflow appendix, limitations section, 3-minute walkthrough) apply to all five — see the [Solid baseline checklist](#solid-baseline-checklist-applies-to-every-project) at the end.

---

## Project 1: Blinkit — The Quick-Commerce SLA Diagnostic

**Best for:** operations, e-commerce, quick-commerce analyst roles

**The situation.** Blinkit's on-time (10-minute) delivery rate is slipping in Mumbai and Bengaluru. Find the bottlenecks (hour / dark store / category), prove them with data, and build a model that flags at-risk orders.

**Pipeline**
- **SQL:** load as `orders`, `stores`, `delivery_partners` tables. On-time rate by city/hour (`GROUP BY`), store-level rankings (window functions), hourly compliance trend (`CTE`).
- **Clean/explore:** handle missing timestamps and impossible values (e.g. negative delivery minutes). Seaborn distributions of delivery time by hour, store cluster, category.
- **Model:** logistic regression, features = order hour, store, category, distance band → at-risk vs on-time. Report confusion matrix (not just accuracy), check overfitting.
- **Dashboard/memo:** compliance trend, bottleneck ranking, at-risk pattern → top 3 bottlenecks + prioritised fixes.

**Scope bounds:** 2 cities, 1 month of data, 1 model.

### Dataset (Kaggle)
No public Blinkit dark-store dataset exists, so use a real Indian food/quick-commerce delivery-operations dataset as a stand-in and relabel it into the `orders` / `stores` / `delivery_partners` shape the project asks for:

- **Primary:** [Zomato Delivery Operations Analytics Dataset](https://www.kaggle.com/datasets/saurabhbadole/zomato-delivery-operations-analytics-dataset) — has `Delivery_person_ID`, restaurant & delivery lat/long, `Order_Date`, `Time_Ordered`, `Time_Order_picked`, `Weather`, `Road_traffic_density`, `Vehicle_condition`, `multiple_deliveries`, `Festival`, `City`, `Time_taken`. Rich enough to build hour/city/category bottleneck analysis and an at-risk classifier.
- **Alternate:** [Food Delivery Dataset](https://www.kaggle.com/datasets/gauravmalik26/food-delivery-dataset) — simpler schema, good fallback if the above is too messy.
- **Note in your README/limitations:** state clearly this is a proxy dataset (food-delivery, not literally Blinkit dark-store data) adapted to the SLA-diagnostic framing — this is exactly the kind of "honest limitation" the rubric rewards.

### Tools
- **DB/SQL:** PostgreSQL or SQLite + DBeaver/pgAdmin (or plain `sqlite3` via Python)
- **Python:** pandas, numpy
- **Stats/viz:** scipy, seaborn, matplotlib
- **Model:** scikit-learn (`LogisticRegression`, `train_test_split`, `confusion_matrix`)
- **Dashboard:** Tableau Public
- **Notebook:** Jupyter / VS Code notebooks
- **Repo & recording:** GitHub, Loom/OBS for the 3-minute walkthrough

---

## Project 2: Mamaearth — The D2C Churn Predictor

**Best for:** consumer, D2C, growth analytics roles

**The situation.** Find which customers are about to quietly stop buying, from transaction history, before the growth team loses them for good.

**Pipeline**
- **SQL:** recency, frequency, monetary value per customer via aggregations + window functions (classic RFM).
- **Clean/explore:** handle duplicate orders, returns, one-time buyers. Use purchase-cycle stats to *define and defend* a churn threshold (the gap at which "dormant" becomes "gone").
- **Model:** logistic regression on RFM features → likely-to-churn vs not. Confusion matrix, overfitting check, coefficients interpreted in plain language.
- **Dashboard/memo:** segment by churn risk → retention targeting plan, plus one honest paragraph on the ethics of retention targeting.

**Scope bounds:** one brand's dataset, one churn definition, one model.

### Dataset (Kaggle)
- **Primary:** [Online Retail II Data Set](https://www.kaggle.com/datasets/mathchi/online-retail-ii-data-set-from-ml-repository) — ~1M+ raw invoice-line transactions (UK online retailer, Dec 2009–Dec 2011) with `InvoiceNo`, `CustomerID`, `InvoiceDate`, `Quantity`, `UnitPrice`. This is *transaction-level*, not pre-labelled churn — which is the point: you build RFM and define churn yourself, exactly as the project asks. Filter to one customer segment/country to keep scope tight.
- **Alternate (if you want a labelled reference to sanity-check against):** [E-Commerce Customer Churn dataset](https://www.kaggle.com/datasets/ankitverma2010/ecommerce-customer-churn-analysis-and-prediction) — already has a `Churn` column with tenure/order/complaint features. Use only as a cross-check, not as your primary source — a pre-labelled dataset skips the defended-threshold step the rubric explicitly wants.
- **Framing note:** treat the retailer as a stand-in for "Mamaearth's transaction log" in your README.

### Tools
- **DB/SQL:** PostgreSQL/SQLite
- **Python:** pandas, numpy
- **Stats/viz:** seaborn, matplotlib, scipy (for purchase-cycle/gap analysis)
- **Model:** scikit-learn (`LogisticRegression`)
- **Dashboard:** Tableau Public
- **Notebook:** Jupyter
- **Repo & recording:** GitHub, Loom/OBS

---

## Project 3: CRED — The UPI Growth Story

**Best for:** fintech, payments, strategy analytics roles

**The situation.** Is UPI's growth broadening across apps/banks or concentrating into a duopoly? Assemble NPCI's public monthly record and answer with evidence.

**Pipeline**
- **SQL:** app-wise market share over time, month-on-month growth, rankings (window functions); concentration analysis (CTEs).
- **Clean/explore:** reconcile inconsistent monthly file formats/naming, document fixes. Growth trend, festive-month seasonality, concentration curve.
- **Model:** linear regression on transaction-volume growth, project next quarter; name events (pricing, new entrants, regulation) that could break the projection.
- **Dashboard/memo:** volumes/shares/concentration over time → broadening-or-concentrating verdict for a challenger like CRED.

**Scope bounds:** 24–36 months, top apps + long-tail bucket, one model.

### Dataset (Kaggle)
- **Primary (ground truth):** [NPCI UPI Product Statistics](https://www.npci.org.in/what-we-do/upi/product-statistics) — official monthly, bank-wise and app-wise CSV/PDF downloads. This is the "assemble the public record yourself" data the project intends; pulling and reconciling ~24-36 monthly files *is* the SQL/cleaning exercise.
- **Kaggle starting point (to save assembly time / cross-check):** [UPI Transaction Monthly Data (India, 2016–2025)](https://www.kaggle.com/datasets/syedahmadrayyan/upi-transaction-monthly-data-india-20162025) — pre-aggregated monthly volumes/values.
- **Kaggle alt for app-wise splits:** [NPCI Monthly Transaction Statistics – UPI](https://www.kaggle.com/datasets/nilesh2042/monthly-metrics)
- **Caveat:** most Kaggle mirrors give month-level totals but not both app-wise *and* bank-wise splits together — check coverage before committing; you may need to top up with a few months pulled directly from NPCI to satisfy the "two or more related tables" SQL requirement (e.g. `app_monthly` + `bank_monthly`).

### Tools
- **DB/SQL:** PostgreSQL/SQLite
- **Python:** pandas, numpy, `requests`/`openpyxl` if pulling NPCI files directly
- **Stats/viz:** seaborn, matplotlib, HHI/concentration-ratio calc in pandas
- **Model:** scikit-learn or statsmodels (`LinearRegression` / OLS) for the projection
- **Dashboard:** Tableau Public
- **Notebook:** Jupyter
- **Repo & recording:** GitHub, Loom/OBS

---

## Project 4: NoBroker — The Rent Radar

**Best for:** consumer-tech, marketplace, real-estate analytics roles

**The situation.** Build a fair-rent model for a city where the same 2BHK is priced wildly differently across locality, floor, and furnishing.

**Pipeline**
- **SQL:** join `listings` + a `locality_attributes` table you build (zone, metro access, tech-park proximity). Median rent by locality (rankings), price-per-sqft (window functions).
- **Clean/explore:** duplicates, "25k" vs "25000", missing sqft, typo outliers — document every decision. Seaborn for city-wide rent distribution.
- **Model:** linear regression, engineered features (rent/sqft, furnishing encoded, locality tier, floor band). Report error in ₹, show where it breaks down and why.
- **Dashboard/memo:** locality rankings, price drivers, predicted-vs-actual → what drives rent + where listings look mispriced.

**Scope bounds:** one city, one model.

### Dataset (Kaggle)
- **Primary:** [House Rent Prediction Dataset](https://www.kaggle.com/datasets/iamsouravbanerjee/house-rent-prediction-dataset) — ~4,700 listings across Mumbai, Bengaluru, Delhi, Chennai, Hyderabad, Kolkata with `BHK`, `Rent`, `Size`, `Floor`, `Area Type`, `Area Locality`, `City`, `Furnishing Status`, `Tenant Preferred`, `Bathroom`, `Point of Contact`. Filter to one city to match scope bounds.
- **Alternate (single-city, more granular):** [Bangalore House Rent Details (1BHK/2BHK/3BHK)](https://www.kaggle.com/datasets/csunnikrishnan/bangalore-house-rent-details-1bhk-2bhk-3bhk)
- **Enrichment table (build yourself, as the project asks):** hand-build a small `locality_attributes` table (zone, nearest metro line/distance, tech-park proximity) for the localities in your chosen city from public sources (e.g. Wikipedia locality lists, metro route maps, publicly listed tech-park addresses) — this satisfies "join two related tables" and is genuine data-assembly work.

### Tools
- **DB/SQL:** PostgreSQL/SQLite
- **Python:** pandas, numpy, `re`/string-cleaning for the "25k" vs "25000" mess
- **Geo enrichment:** manual lookup or `geopy`/OpenStreetMap Nominatim (free) for locality-to-metro distance if you want it computed rather than hand-coded
- **Stats/viz:** seaborn, matplotlib
- **Model:** scikit-learn (`LinearRegression`), statsmodels if you want coefficient p-values
- **Dashboard:** Tableau Public
- **Notebook:** Jupyter
- **Repo & recording:** GitHub, Loom/OBS

---

## Project 5: DeHaat — The Mandi Price Watch

**Best for:** agri-tech, supply-chain, commodities analytics roles

**The situation.** Turn Agmarknet's public daily arrivals/prices into a sell-timing recommendation DeHaat's field agents can carry to farmers.

**Pipeline**
- **SQL:** one commodity, 5–10 mandis, 2–3 years. Rolling average prices and YoY comparisons (window functions), seasonal pattern per market (CTEs).
- **Clean/explore:** reconcile gaps, unit inconsistencies, duplicate reporting days — keep a log. Seasonal price curve, arrivals-vs-price relationship, market-to-market differences.
- **Model:** linear regression, price ~ arrivals + season + market. Interpret coefficients (how much does an arrivals surge depress price; which months pay more). Name what the model can't see (weather shocks, MSP announcements, policy).
- **Dashboard/memo:** seasonal patterns + market comparisons → selling windows and markets the data supports, uncertainty stated plainly.

**Scope bounds:** one crop, one state's markets, 2–3 years.

### Dataset (Kaggle)
- **Primary:** [Daily Market Prices of Commodity India (2001–2026)](https://www.kaggle.com/datasets/khandelwalmanas/daily-commodity-prices-india) — very large Agmarknet-sourced archive (75M+ rows, 370+ commodities, min/max/modal price + arrivals) — filter down to one commodity × one state's mandis × 2–3 years to match scope.
- **Alternate (pre-filtered, smaller/easier to start with):** [Indian Agricultural Mandi Prices (2023–2025)](https://www.kaggle.com/datasets/arjunyadav99/indian-agricultural-mandi-prices-20232025) — covers Onion, Tomato, Potato, Wheat, Rice specifically.
- **Alternate:** [Daily Wholesale Commodity Prices – India Mandis](https://www.kaggle.com/datasets/ishankat/daily-wholesale-commodity-prices-india-mandis)
- **Ground truth / to fill gaps:** [Agmarknet.gov.in](https://agmarknet.gov.in) or the [CEDA Agri Market Data portal](https://agmarknet.ceda.ashoka.edu.in/) — same source these Kaggle sets are scraped from, useful if you need to top up months/mandis not covered.

### Tools
- **DB/SQL:** PostgreSQL/SQLite
- **Python:** pandas, numpy
- **Stats/viz:** seaborn, matplotlib, statsmodels (rolling averages, seasonal decomposition)
- **Model:** scikit-learn or statsmodels (`LinearRegression` / OLS for interpretable coefficients)
- **Dashboard:** Tableau Public
- **Notebook:** Jupyter
- **Repo & recording:** GitHub, Loom/OBS

---

## Solid baseline checklist (applies to every project)

- [ ] GitHub repo, README for a non-technical reader (question → data → approach → findings → limitations)
- [ ] SQL script + analysis notebook, cleaning decisions documented
- [ ] Published dashboard (Tableau Public or equivalent)
- [ ] One-page decision memo
- [ ] AI Workflow Appendix (prompt log + at least one confidently-wrong AI moment you caught)
- [ ] Honest limitations section
- [ ] 3-minute recorded walkthrough, your own voice

**Reach Strong/Standout** by going deeper with window functions/CTEs, documenting *why* behind cleaning decisions, reporting confusion matrix/error in real units with an overfitting check, and writing a memo with a prioritised, trade-off-aware recommendation — not by adding extra tools or models (per the handbook, that lifts no stars).
