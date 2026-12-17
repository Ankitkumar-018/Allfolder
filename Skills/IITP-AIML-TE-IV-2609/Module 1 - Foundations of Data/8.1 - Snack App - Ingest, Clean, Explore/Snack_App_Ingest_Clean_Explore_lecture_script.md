# Instructor Reference: Session 8.1 — Snack App: Ingest, Clean, Explore

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding (project build) | Tools: Python 3, pandas, requests, python-dotenv, Streamlit, Git and GitHub | Prior: APIs, JSON & Data Ethics | Next: ML Workflow, Framing & Baselines (Module 2: Classical ML) | Visual load: Medium

**Goal:** Get students to turn the notebook steps from Module 1 into one small, rerunnable app: ingest, clean, explore, and share it.

**Student profile:** Has loaded and cleaned the orders in notebooks, profiled them with an EDA checklist, fetched API data, and pushed a repository to GitHub, but every step still lives in separate notebook cells that must be run by hand in the right order.

**Key outcome:** By the end, every student has a project folder with a runnable `pipeline.py`, a `.env` for configuration, a handled API failure, a Streamlit page that filters the cleaned orders, a pinned `requirements.txt`, and a first push to GitHub.

| Block | Minutes |
|---|---|
| Segment 1 — From notebook to a rerunnable script | 18 |
| Segment 2 — Configuration and secrets with .env | 18 |
| Break 1 | 5 |
| Segment 3 — Surviving a failed API pull | 18 |
| Segment 4 — A Streamlit page with filters and charts | 18 |
| Break 2 | 5 |
| Segment 5 — Pinning requirements, sharing on GitHub, and closing Module 1 | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** The reference solution is in the `snack_app_reference/` folder next to this script (`pipeline.py`, `app.py`, `requirements.txt`, `.env.example`, `.gitignore`, and copies of `orders.csv` and `restaurants.csv`). Students build their own version live; use the reference to check yours. Create a fresh folder `snack_app`, a virtual environment (as in 1.1), and install the dependencies:

```bash
mkdir snack_app
cd snack_app
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install pandas numpy matplotlib requests python-dotenv streamlit
```

Copy `orders.csv` and `restaurants.csv` into the folder. The weather part uses the free Open-Meteo archive API (no key), the same service as 7.2. Outputs were produced with the pinned versions in `requirements.txt` (pandas 3.0.6, Streamlit 1.65.0).

Expected:
```
(the folder contains .venv, orders.csv, restaurants.csv)
```

---

## SEGMENT 1 — From Notebook to a Rerunnable Script `(18 min)`

> Instructor note: Every step below was taught earlier: cleaning (5.2), merging (6.1), EDA (7.1), APIs (7.2). Name them; today they are connected and made rerunnable.

**Hook-in** `(30 sec)`

"Module 1 gave you eight sessions of notebook cells. If someone hands you next week's orders file, can you reproduce your analysis in one command? Today the answer becomes yes."

**Concept** `(4 min)`

Analogy: A recipe card versus a cooking session. In a notebook you cook by hand, step by step, remembering what you did. A script is the recipe card: anyone can follow it from top to bottom and get the same dish, on the same ingredients or on new ones.

**A rerunnable pipeline is an ordered set of functions, ingest, then clean, then explore, that runs top to bottom from a single command and gives the same result every time.**

Why it matters: A notebook depends on the order you clicked cells; a pipeline does not, so it can be rerun on new data, scheduled, and shared.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["ingest: orders.csv, restaurants.csv, weather API"] --> B["clean: 999 to NaN, dates, dedupe, merge"] --> C["explore: counts, missing, revenue"] --> D["output/clean_orders.csv"]
```

> **Say while pointing:** "Each box is one function, and data flows left to right. The last box saves the cleaned table, which the app will read."

**Implementation / Demonstration** `(8 min)`

Create `pipeline.py` with the ingest functions, the cleaning function (the same steps as 5.2 and 6.1), and an exploration report (the EDA habit from 7.1):

```python
"""Snack app pipeline: ingest -> clean -> explore.

Run:  python pipeline.py
"""
import os
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import requests
from dotenv import load_dotenv

load_dotenv()

OUTPUT = Path("output")
WEATHER_URL = os.getenv("WEATHER_BASE_URL", "https://archive-api.open-meteo.com/v1/archive")
WEATHER_KEY = os.getenv("WEATHER_API_KEY")


def ingest_orders(path="orders.csv"):
    return pd.read_csv(path)


def ingest_restaurants(path="restaurants.csv"):
    return pd.read_csv(path)


def ingest_weather(start, end, cache="weather_cache.csv"):
    """Pull daily weather; on any failure, fall back to the cached copy."""
    params = {
        "latitude": 18.52, "longitude": 73.86,
        "start_date": start, "end_date": end,
        "daily": "temperature_2m_max,precipitation_sum",
        "timezone": "Asia/Kolkata",
    }
    headers = {"X-Api-Key": WEATHER_KEY} if WEATHER_KEY else {}
    try:
        r = requests.get(WEATHER_URL, params=params, headers=headers, timeout=15)
        r.raise_for_status()
        weather = pd.DataFrame(r.json()["daily"])
        weather.to_csv(cache, index=False)
        print(f"weather: pulled {len(weather)} days from the API")
        return weather
    except (requests.exceptions.RequestException, KeyError, ValueError) as e:
        print(f"weather: API pull failed ({type(e).__name__}); using the cache")
        if Path(cache).exists():
            return pd.read_csv(cache)
        return pd.DataFrame(columns=["time", "temperature_2m_max", "precipitation_sum"])


def clean(orders, restaurants, weather):
    d = orders.copy()
    d["delivery_min"] = d["delivery_min"].replace(999, np.nan)
    d["order_date"] = pd.to_datetime(d["order_date"])
    d = d.drop_duplicates()
    d = d.merge(restaurants, on="restaurant_id", how="left")
    d["name"] = d["name"].fillna("Unknown")
    if len(weather):
        w = weather.rename(columns={"time": "order_date"})
        w["order_date"] = pd.to_datetime(w["order_date"])
        d = d.merge(w, on="order_date", how="left")
    return d


def explore(d):
    report = {
        "rows": len(d),
        "unique_orders": d["order_id"].nunique(),
        "missing": {k: int(v) for k, v in d.isna().sum().items() if v > 0},
        "revenue": int(d["amount"].sum()),
        "median_amount": float(d["amount"].median()),
    }
    top = d.groupby("name")["amount"].sum().sort_values(ascending=False)
    report["top_restaurant"] = f"{top.index[0]} ({int(top.iloc[0])})"
    return report


def run():
    OUTPUT.mkdir(exist_ok=True)
    print("key loaded:", bool(WEATHER_KEY))
    orders = ingest_orders()
    restaurants = ingest_restaurants()
    weather = ingest_weather(orders["order_date"].min(), orders["order_date"].max())
    d = clean(orders, restaurants, weather)
    d.to_csv(OUTPUT / "clean_orders.csv", index=False)
    report = explore(d)
    for k, v in report.items():
        print(f"{k}: {v}")
    return d


if __name__ == "__main__":
    sys.exit(0 if run() is not None else 1)
```

Run it from the terminal:

```bash
python pipeline.py
```

Expected:
```
key loaded: False
weather: pulled 12 days from the API
rows: 24
unique_orders: 24
missing: {'delivery_min': 3, 'rating': 4, 'city': 2, 'cuisine': 2, 'avg_rating': 2}
revenue: 13640
median_amount: 410.0
top_restaurant: Biryani House (4720)
```

Say: "Read the file top to bottom: imports, configuration, one function per stage, then `run()` which calls them in order. `if __name__ == '__main__':` means 'only run when this file is executed directly', so the app can later import these functions without running everything. The cleaning steps are the ones you already know: 999 becomes `NaN` (5.2), dates are converted, duplicates dropped, and a left merge keeps the two R9 orders as `Unknown` (6.1). The report is a miniature EDA (7.1): 24 rows, 24 unique orders, three missing delivery times, four missing ratings, and two rows with no restaurant details, which is why `city`, `cuisine`, and `avg_rating` each show 2 missing. Revenue 13,640 matches every SQL and pandas total since 3.2. And because `pathlib` and `os` handle the folders, the same file runs on any computer. The `key loaded: False` line comes from a part we build next."

**Key point**

**A pipeline is functions called in order from one entry point, so the whole analysis reruns with a single command.**

**Room check** `(30 sec)`

> **Ask:** "What does `if __name__ == '__main__':` protect against?"
>
> **Answer:** It stops the pipeline from running automatically when another file (such as the Streamlit app) imports its functions.

**Student try** `(3 min)`

Run `python pipeline.py` twice, and confirm `output/clean_orders.csv` exists and the revenue is unchanged.

Success: Both runs print `revenue: 13640` and the file `output/clean_orders.csv` has 24 data rows.

---

## SEGMENT 2 — Configuration and Secrets with .env `(18 min)`

**Hook-in** `(30 sec)`

"In the Git pre-work you learned that an API key never goes into code. Now we use the pattern properly: the code reads settings from a `.env` file that Git is told to ignore."

**Concept** `(4 min)`

Analogy: A hotel room key card. The hotel (your code) is the same for every guest, but each guest has their own card (the `.env` file). You never print your card on the hotel's brochure (the repository).

**A `.env` file stores settings and secrets as `NAME=value` lines outside the code, `python-dotenv`'s `load_dotenv()` loads them into the environment, `os.getenv("NAME")` reads them, and `.gitignore` keeps the file out of the repository.**

Why it matters: The same code runs everywhere, and secrets never reach GitHub.

**Implementation / Demonstration** `(8 min)`

Create `.env.example` (safe to commit, it holds no secret) and copy it to `.env` (never committed):

```bash
cat > .env.example <<'EOF'
# Copy this file to .env and fill in real values. Never commit .env.
WEATHER_BASE_URL=https://archive-api.open-meteo.com/v1/archive
# The free Open-Meteo API needs no key. For a paid API, put your key here.
WEATHER_API_KEY=
EOF
cp .env.example .env
```

Create the `.gitignore`:

```bash
cat > .gitignore <<'EOF'
.env
.venv/
__pycache__/
*.pyc
.ipynb_checkpoints/
output/
EOF
```

Then check what is loaded, without ever printing the secret:

```python
import os
from dotenv import load_dotenv

load_dotenv()
print(os.getenv("WEATHER_BASE_URL"))
print("key loaded:", bool(os.getenv("WEATHER_API_KEY")))
print(os.getenv("NOT_SET"), os.getenv("NOT_SET", "default"))
```

Expected:
```
https://archive-api.open-meteo.com/v1/archive
key loaded: False
None default
```

Say: "`load_dotenv()` reads `.env` and puts each line into the environment; `os.getenv` reads it back, and returns `None` for a missing name, or a default if you pass one. We print only whether a key exists, never the key itself, because logs get shared. `.env.example` documents which settings the project needs, so a teammate knows what to fill in; the real `.env` is listed in `.gitignore`. Verify it with `git status`: `.env` must not appear. The pipeline reads its settings from the environment, and if someone sets a different `WEATHER_BASE_URL`, nothing in the code changes."

**Key point**

**Put settings and secrets in `.env`, load them with `python-dotenv`, commit only `.env.example`, and never print a secret.**

**Room check** `(30 sec)`

> **Ask:** "Which of `.env` and `.env.example` goes into the repository, and why?"
>
> **Answer:** `.env.example`, because it has no secrets; `.env` holds the real values and is ignored by Git.

**Student try** `(3 min)`

Create `.env.example` and `.env`, add `.env` to `.gitignore`, and run the Python snippet above.

Success: It prints the URL, `key loaded: False`, and `None default`, and `git status` does not list `.env`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: the part that separates a classroom script from a dependable one, what happens when the API fails."

---

## SEGMENT 3 — Surviving a Failed API Pull `(18 min)`

**Hook-in** `(30 sec)`

"In 3.1 you caught a missing file so the script did not crash. An API is a missing file you do not control: it can be down, slow, or reject your key. The pipeline must survive it."

**Concept** `(4 min)`

Analogy: A delivery rider whose customer is not home does not abandon the shift; they note "no answer" and go on to the next order. Our pipeline notes "API failed" and uses its backup, the last good copy.

**A failed request is caught with `try/except requests.exceptions.RequestException`, and `raise_for_status()` turns bad status codes into exceptions, so the pipeline can log the problem and fall back to cached data instead of stopping.**

Why it matters: One bad response must not stop the whole data pull, and the failure must be visible, not silent.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["call the API"] -->|"200 OK"| B["use data, save cache"]
    A -->|"error or bad status"| C["print the failure, load cache"]
```

> **Say while pointing:** "Two paths from one call: success saves a fresh copy to the cache, failure prints a message and reads the last good copy."

**Implementation / Demonstration** `(8 min)`

The `ingest_weather` function from Segment 1 already does this. Test each path from the terminal. Linux and macOS set a variable for one command like this; on Windows PowerShell use `$env:NAME="value"; python pipeline.py`.

```bash
python pipeline.py
WEATHER_API_KEY=bad python pipeline.py
WEATHER_BASE_URL=http://localhost:9/x python pipeline.py
```

Expected:
```
key loaded: False
weather: pulled 12 days from the API
rows: 24
...
key loaded: True
weather: API pull failed (HTTPError); using the cache
rows: 24
...
key loaded: False
weather: API pull failed (ConnectionError); using the cache
rows: 24
...
```

Then see the empty-cache case by deleting `weather_cache.csv` first and running with the bad address:

```bash
rm weather_cache.csv
WEATHER_BASE_URL=http://localhost:9/x python pipeline.py
```

Expected:
```
key loaded: False
weather: API pull failed (ConnectionError); using the cache
rows: 24
unique_orders: 24
missing: {'delivery_min': 3, 'rating': 4, 'city': 2, 'cuisine': 2, 'avg_rating': 2}
revenue: 13640
median_amount: 410.0
top_restaurant: Biryani House (4720)
```

Say: "First run: success, and the 12 days are saved to `weather_cache.csv`. Second run: a deliberately wrong key makes the real API answer 400, `raise_for_status()` turns that into an `HTTPError`, we catch it, print what happened, and carry on with the cached copy: the pipeline still finishes with 24 rows. Third run: nothing is listening at that address, so we get a `ConnectionError`, a different failure with the same handling. Last test: no cache either, and the function returns an empty table, so `clean` skips the weather merge and everything else still works. Three layers: try the API, fall back to the cache, fall back to no weather columns. The messages matter: the failure is printed, never silent, so a person can see why numbers changed. Notice the exceptions we catch are specific: request errors, a missing key in the JSON, a bad JSON value, not a bare `except`, the same discipline as 3.1."

**Key point**

**Catch the specific request errors, report the failure, and fall back to a stated alternative so one bad response does not stop the pipeline.**

**Room check** `(30 sec)`

> **Ask:** "What does `r.raise_for_status()` do when the server returns 400?"
>
> **Answer:** It raises an `HTTPError`, which the `except` block catches so the fallback can run.

**Student try** `(3 min)`

Run the pipeline with `WEATHER_API_KEY=bad` and confirm it finishes and tells you it used the cache.

Success: It prints `weather: API pull failed (HTTPError); using the cache` and `rows: 24`.

---

## SEGMENT 4 — A Streamlit Page with Filters and Charts `(18 min)`

**Hook-in** `(30 sec)`

"A pipeline gives you a clean table. Your manager will not open a CSV, but they will open a web page with two dropdowns and two charts. Streamlit builds that page from a Python script."

**Concept** `(4 min)`

Analogy: A shop window. The stock is in the warehouse (your clean data); the window shows a selection, and customers can ask to see only the red items. A Streamlit page is a window onto the data, with filters the viewer controls.

**Streamlit turns a Python script into an interactive web page: widgets such as `multiselect` return the viewer's choices, the script reruns on every change, and `st.metric`, `st.pyplot`, and `st.dataframe` display results.**

Why it matters: It lets people explore your cleaned data without running code.

**Implementation / Demonstration** `(8 min)`

Create `app.py`:

```python
"""Streamlit page: filter the cleaned orders and show the exploratory charts.

Run:  streamlit run app.py
"""
import matplotlib.pyplot as plt
import pandas as pd
import streamlit as st

from pipeline import clean, ingest_orders, ingest_restaurants, ingest_weather

st.set_page_config(page_title="Snack App", layout="wide")
st.title("Snack App: food-delivery orders")


@st.cache_data
def load():
    orders = ingest_orders()
    weather = ingest_weather(orders["order_date"].min(), orders["order_date"].max())
    return clean(orders, ingest_restaurants(), weather)


data = load()

names = sorted(data["name"].unique())
chosen = st.sidebar.multiselect("Restaurant", names, default=names)
statuses = sorted(data["status"].unique())
status = st.sidebar.multiselect("Status", statuses, default=statuses)

view = data[data["name"].isin(chosen) & data["status"].isin(status)]

c1, c2, c3 = st.columns(3)
c1.metric("Orders", len(view))
c2.metric("Revenue (Rs)", int(view["amount"].sum()))
c3.metric("Median amount (Rs)", float(view["amount"].median()) if len(view) else 0.0)

left, right = st.columns(2)
with left:
    st.subheader("Revenue by restaurant")
    fig, ax = plt.subplots()
    rev = view.groupby("name")["amount"].sum().sort_values(ascending=False)
    ax.bar(rev.index, rev.values)
    ax.set_ylabel("Revenue (Rs)")
    plt.xticks(rotation=30, ha="right")
    st.pyplot(fig)
with right:
    st.subheader("Order amount distribution")
    fig2, ax2 = plt.subplots()
    ax2.hist(view["amount"], bins=5)
    ax2.set_xlabel("Amount (Rs)")
    ax2.set_ylabel("Orders")
    st.pyplot(fig2)

st.dataframe(view)
```

Run it:

```bash
streamlit run app.py
```

Expected:
```
(a browser tab opens at http://localhost:8501 showing the title "Snack App: food-delivery orders",
 a sidebar with two multiselect filters (Restaurant, Status), three metrics, two charts, and a table)
With every restaurant and status selected:   Orders 24 | Revenue (Rs) 13640 | Median amount (Rs) 410.0
With only Status = delivered:                Orders 22 | Revenue (Rs) 12000 | Median amount (Rs) 380.0
With only Restaurant = Biryani House:        Orders 5  | Revenue (Rs) 4720  | Median amount (Rs) 660.0
```

Say: "Three ideas. First, `from pipeline import ...`: the app reuses the pipeline's functions, which is why we wrote `if __name__ == '__main__'`. Second, the widgets: `multiselect` returns the list the viewer chose, and the next line filters the table with the `isin` mask from 5.1. Streamlit reruns the whole script when a widget changes, so the numbers update at once. `@st.cache_data` stops it reloading and re-pulling the API on every click. Third, the display calls: `st.metric` for headline numbers, `st.pyplot` for the matplotlib figures from 6.2, and `st.dataframe` for the table. Check the three results against the numbers you already know: 24 orders and 13,640 revenue for everything, 22 delivered orders and 12,000 revenue, and Biryani House's five orders with 4,720. If the page matches your pipeline output, the app is correct. Press Ctrl+C in the terminal to stop the server."

**Key point**

**A Streamlit page reuses the pipeline's functions, filters the data with widget values, and reruns on every change.**

**Room check** `(30 sec)`

> **Ask:** "A viewer picks only `delivered` in the Status filter. Which line of code produces the filtered table?"
>
> **Answer:** `view = data[data["name"].isin(chosen) & data["status"].isin(status)]`, using the filter values returned by the widgets.

**Student try** `(3 min)`

Run the app, select only `delivered` in the Status filter, and read the three metrics.

Success: Orders `22`, Revenue `12000`, Median amount `380.0`.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: how to make sure the app runs on someone else's computer, and how to share it."

---

## SEGMENT 5 — Pinning Requirements, Sharing on GitHub, and Closing Module 1 `(18 min)`

**Hook-in** `(30 sec)`

"It works on your laptop with the versions you happen to have. A teammate with a different pandas version may get different results or an error. We write the versions down."

**Concept** `(4 min)`

Analogy: A recipe that says "flour" is vague; one that says "200 grams of plain flour" is repeatable. `requirements.txt` lists each package with its exact version, so another computer installs the same ingredients.

**A `requirements.txt` file lists the packages a project needs with pinned versions (`package==version`), and `pip install -r requirements.txt` rebuilds the same environment elsewhere.**

Why it matters: Without pinned versions, code that works today can break after an update, and teammates cannot reproduce your results.

**Implementation / Demonstration** `(8 min)`

Create `requirements.txt` with only the packages the project imports:

```bash
cat > requirements.txt <<'EOF'
pandas==3.0.6
numpy==2.5.3
matplotlib==3.11.2
requests==2.34.2
python-dotenv==1.2.4
streamlit==1.65.0
EOF
```

Check which versions you actually have, and test that the file rebuilds the environment:

```bash
pip list | grep -i -E "^(pandas|numpy|matplotlib|requests|python-dotenv|streamlit) "
python -m venv .venv-test
source .venv-test/bin/activate        # Windows: .venv-test\Scripts\activate
pip install -r requirements.txt
python pipeline.py
deactivate
rm -r .venv-test
```

Expected:
```
matplotlib      3.11.2
numpy           2.5.3
pandas          3.0.6
python-dotenv   1.2.4
requests        2.34.2
streamlit       1.65.0
(then the pipeline prints the same eight lines as in Segment 1)
```

Then share it, using the Git pre-work. Your `.gitignore` already excludes `.env`, `.venv/`, and `output/`:

```bash
git init -b main
git add pipeline.py app.py requirements.txt .env.example .gitignore orders.csv restaurants.csv
git status --short
git commit -m "Add snack app: ingest, clean, explore pipeline and Streamlit page"
git remote add origin https://github.com/YOUR-USERNAME/snack-app.git
git push -u origin main
```

Expected:
```
A  .env.example
A  .gitignore
A  app.py
A  orders.csv
A  pipeline.py
A  requirements.txt
A  restaurants.csv
[main (root-commit) 1a2b3c4] Add snack app: ingest, clean, explore pipeline and Streamlit page
 7 files changed, 211 insertions(+)
branch 'main' set up to track 'origin/main'.
```

Say: "Pins are written as `name==version`. If your versions differ from mine, pin what you have: the point is that the file records what works. The test in a brand-new environment is the real proof: if the pipeline runs there, anyone's computer can run it. Look at what is staged: no `.env`, no `.venv`, no `output` folder. The hash and the insertion count in the commit line will differ for you. Add a short README that says how to run the project: `pip install -r requirements.txt`, copy `.env.example` to `.env`, `python pipeline.py`, `streamlit run app.py`."

Now close the module. Show this map on screen:

| Step in the Snack App | Session that taught it |
|---|---|
| Read CSV, handle errors | 3.1 Python Files, JSON & Error Handling |
| Query and aggregate | 3.2, 4.1, 4.2 SQL |
| Load, filter, clean, merge, group | 5.1, 5.2, 6.1 pandas |
| Charts and takeaway titles | 6.2 Visualisation |
| Profile, outliers, correlations | 7.1 EDA Checklist |
| API calls, flattening JSON, ethics | 7.2 APIs, JSON & Data Ethics |
| `.env`, `.gitignore`, GitHub | Git & GitHub pre-work |

Say: "Look at what you built: every row of this table is a session you took. Module 1 was about explaining what happened: loading, cleaning, summarising, and showing the data. In Module 2 we change the question from 'what happened?' to 'what will happen?': we start predicting, on this same orders data, with machine learning."

**Key point**

**Pin your versions, test the install in a clean environment, and push only what belongs: the project is finished when someone else can run it.**

**Room check** `(30 sec)`

> **Ask:** "Why test `pip install -r requirements.txt` in a fresh virtual environment instead of your current one?"
>
> **Answer:** Your current environment may contain packages the file forgot to list; a fresh one proves the file is complete.

**Student try** `(3 min)`

Create `requirements.txt` with your installed versions, then build a new virtual environment, install from it, and run `python pipeline.py`.

Success: The pipeline prints the same eight output lines in the fresh environment.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Committing the `.env` file

**Wrong:**
```bash
git add .
git commit -m "Add everything"   # .env is included
```

**Right:**
```bash
git add pipeline.py app.py requirements.txt .env.example .gitignore
git status --short
```

**Why it matters:** A committed `.env` publishes your keys, and deleting it later does not remove it from the history.

### Mistake 2: Printing the secret

**Wrong:**
```python
print("key:", WEATHER_KEY)
```

**Right:**
```python
print("key loaded:", bool(WEATHER_KEY))
```

**Why it matters:** Logs and screenshots get shared, and a printed key is a leaked key.

### Mistake 3: A bare except around the API call

**Wrong:**
```python
try:
    r = requests.get(url)
except:
    weather = None
```

**Right:**
```python
try:
    r = requests.get(url, timeout=15)
    r.raise_for_status()
except requests.exceptions.RequestException as e:
    print(f"weather: API pull failed ({type(e).__name__}); using the cache")
```

**Why it matters:** A bare except hides every error, and without `raise_for_status` a 400 response is treated as data.

### Mistake 4: Putting all the logic inside the notebook cells or the `if __name__` block

**Wrong:**
```python
orders = pd.read_csv("orders.csv")   # top-level code runs on import
```

**Right:**
```python
def ingest_orders(path="orders.csv"):
    return pd.read_csv(path)
```

**Why it matters:** Top-level code runs whenever the file is imported, so the app would re-run the whole pipeline on every import, and nothing can be reused.

### Mistake 5: Unpinned or incomplete requirements

**Wrong:**
```
pandas
streamlit
```

**Right:**
```
pandas==3.0.6
streamlit==1.65.0
python-dotenv==1.2.4
```

**Why it matters:** Unpinned packages install whatever is newest, and a missing package such as `python-dotenv` breaks the project on a fresh computer.

**Live room check:**

> **Ask:** "Your teammate clones the repository and `python pipeline.py` fails with `ModuleNotFoundError: dotenv`. What was missing from the repository?"
>
> **Answer:** `python-dotenv` was not listed in `requirements.txt`, so their fresh environment never installed it.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Convert a working notebook into a runnable Python script | Put code in functions, add `if __name__ == "__main__":`, and run with `python pipeline.py`. |
| Refactor an ad-hoc notebook cleaning sequence into a rerunnable ordered pipeline | ingest, clean, explore as separate functions called in order from one `run()`. |
| Configure a .env file and load credentials from it at run time | `.env` holds `NAME=value`; `load_dotenv()` and `os.getenv()` read it; only `.env.example` is committed. |
| Catch a failed request so one bad response does not stop the whole data pull | `try/except requests.exceptions.RequestException` with `raise_for_status()`, report the failure, fall back to the cache. |
| Build a Streamlit page that filters a cleaned dataset and displays its exploratory charts | `multiselect` filters, `isin` masks, `st.metric`, `st.pyplot`, `st.dataframe`; run with `streamlit run app.py`. |
| Write a requirements.txt pinning the versions a project depends on | `package==version` lines; verify with `pip install -r requirements.txt` in a fresh environment. |

Quick fire (2 min, cold-call): "Which file goes to GitHub, `.env` or `.env.example`? What does `raise_for_status` do? What does `if __name__ == '__main__'` protect? Why pin versions?"

**Path forward:**
ML Workflow, Framing & Baselines — Module 1 explained what happened in the orders data. Module 2 opens on the same data with a new question: what happens next? We start with the machine-learning workflow, turning a business question into a prediction task with a target and features, and building the baseline any model must beat.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- This is a build session: students will hit environment problems (wrong interpreter, missing package). Keep `pip list` and `which python` ready, and use the reference folder `snack_app_reference/` to compare.
- Open-Meteo's archive lags the present by a few days, so weather for very recent dates can fail. That is a real example of a failed pull, and the cache fallback handles it; use it as a talking point if it happens live.
- The Streamlit check numbers (24 orders and 13,640; 22 and 12,000; 5 and 4,720) are the same totals students have seen since 3.2: use them to verify the page, not to hide mistakes.
- Outputs were produced with pandas 3.0.6, Streamlit 1.65.0, and Python 3.14; other recent versions give the same numbers. Pin what your own machine has.

### Materials Checklist

- [ ] Python 3.10+, VS Code, and a terminal with a virtual environment (as set up in 1.1)
- [ ] `pip install pandas numpy matplotlib requests python-dotenv streamlit`
- [ ] `orders.csv` and `restaurants.csv` in the project folder
- [ ] A GitHub account and an empty repository named `snack-app`
- [ ] The `snack_app_reference/` folder for instructor checking

### Timing Contingencies

- Running short: Skip the `.venv-test` rebuild and the "no cache" test; skip the weather merge (keep orders and restaurants only).
- Running ahead: Add a date range filter with `st.sidebar.date_input`, or a rating histogram, to the page.

### Answer Key

- S1 Student try: two runs of `python pipeline.py` each print `revenue: 13640`, and `output/clean_orders.csv` has 24 data rows.
- S2 Student try: `.env.example` and `.env` created, `.env` listed in `.gitignore`; the snippet prints the URL, `key loaded: False`, and `None default`.
- S3 Student try: `WEATHER_API_KEY=bad python pipeline.py` prints `weather: API pull failed (HTTPError); using the cache` and `rows: 24`.
- S4 Student try: filtering Status to `delivered` shows Orders `22`, Revenue `12000`, Median amount `380.0`.
- S5 Student try: `pip install -r requirements.txt` in a fresh environment, then `python pipeline.py` prints the same eight lines.

### Glossary

- **Pipeline:** Ordered steps (ingest, clean, explore) that run from one command.
- **Entry point:** The code that runs when a file is executed directly (`if __name__ == "__main__":`).
- **`.env`:** A local file of `NAME=value` settings and secrets, never committed.
- **Fallback / cache:** A stored copy used when the live source fails.
- **Streamlit:** A library that turns a Python script into an interactive web page.
- **`requirements.txt`:** A list of packages and exact versions a project needs.
- **Pinning:** Fixing a package to a specific version with `==`.
