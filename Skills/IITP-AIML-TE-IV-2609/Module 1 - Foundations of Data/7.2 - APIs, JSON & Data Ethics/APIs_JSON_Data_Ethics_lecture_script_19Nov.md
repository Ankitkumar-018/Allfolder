# Instructor Reference: Session 7.2 — APIs, JSON & Data Ethics (Revision Session)

**Program:** IITP-AIML-TE-IV-2609 | **Date:** 19 November 2026 | **Room:** Virtual | **Session type:** Revision session

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Mixed (coding with a conceptual ethics component) | Tools: Python 3, `requests`, pandas, JSONPlaceholder (practice API), Open-Meteo (real weather API), `orders.json`, `orders.csv`, `restaurants.csv` | Prior: EDA Checklist in Practice | Next: Snack App: Ingest, Clean, Explore | Visual load: Medium

**Goal:** In this revision session, get students to recall and firm up the full API workflow: call a web API from Python, filter with query parameters, read the status code, send a JSON body, flatten nested JSON into rows, and judge a proposed use of data against the API's terms and the purpose the data was collected for.

**Student profile:** Has loaded and profiled the orders data (7.1) and handled nested dictionaries in 3.1, and may have met the API topics only briefly, because the previous session's time went on the EDA part of 7.1. This session therefore treats every topic as revision with fresh worked examples: expect some students to be seeing parts of it properly for the first time.

**Key outcome:** By the end, every student can send a GET request with query parameters, send a POST with a JSON body, say who must change after any status code, turn a list of nested records into flat rows, and name the usage limits, attribution rules and reuse terms of an API.

**Builds on 7.1:** So far the data came from static files. Fresh data (ratings, weather) comes from APIs, and APIs come with rules.

**Running thread for the day:** "Do rainy days slow down Pune deliveries?" We fetch Pune weather (Segments 1 and 2), practise the request shapes (Segment 3), flatten and join it to the orders (Segment 4), then check whether we may use and publish the result (Segment 5).

| Block | Minutes |
|---|---|
| Segment 1 — How a web API call works: the first GET | 18 |
| Segment 2 — Query parameters and status codes | 18 |
| Break 1 | 5 |
| Segment 3 — POST with a JSON body | 18 |
| Segment 4 — Turning nested JSON into rows | 18 |
| Break 2 | 5 |
| Segment 5 — Terms of service, usage limits, and data ethics | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** `pip install requests pandas`, then copy `orders.json`, `orders.csv` and `restaurants.csv` from `_shared_data` into the working folder. Outputs below were produced on 18 November 2026 with Python 3.14, requests 2.34 and pandas 3.0. JSONPlaceholder is a free fake API for practice: it answers correctly to POST but stores nothing. Open-Meteo is a real weather API that needs no key. Values marked **(live, may drift)** come from a live service; small differences (for example a revised rainfall figure) are not student errors. **Every network block has an offline fallback block**; if the network fails, run the fallback instead and say so.

Run this cell first (the blocks below assume it):

```python
import json
import time
from urllib.parse import urlparse

import pandas as pd
import requests

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

PLACEHOLDER = "https://jsonplaceholder.typicode.com"
METEO = "https://archive-api.open-meteo.com/v1/archive"
PUNE = {"latitude": 18.52, "longitude": 73.86}
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — How a Web API Call Works: The First GET `(18 min)`

> Instructor note: This is revision. `json.load` and nested dictionaries are from 3.1, and the checklist habit from 7.1. Name them, then work from the request outward. Covers LO 1: call a public REST endpoint from Python and inspect the response.

**Hook-in** `(30 sec)`

"What do you remember about an API from the last time you met one? Take thirty seconds, type one sentence into the chat. Whatever you wrote, today's first job is to make it concrete: we will send one real request and look at every part of the answer."

**Concept** `(3 min)`

Analogy: Ordering at a counter. You say what you want and the rules of the menu decide how you may ask; the counter hands back either your item or a note saying why not. You never see the kitchen.

**A web API is a service that answers HTTP requests (a method plus a URL) with a response made of a status code, headers and a body, and a REST endpoint is one such URL that returns data, usually as JSON.**

Why it matters: Fresh data such as ratings and weather is only available this way, and the same request and response pattern is used later for calling models.

**Visual** `(visual only, no extra time)`

```mermaid
sequenceDiagram
    participant C as "Client: your Python"
    participant S as "Server: the API"
    C->>S: "Request: GET /todos/1"
    S-->>C: "Response: 200 + headers + JSON body"
```

> **Say while pointing:** "The top arrow is the only thing we write; the bottom arrow carries three things back: status, headers and body."

**Implementation / Demonstration** `(8 min)`

```python
r = requests.get(f"{PLACEHOLDER}/todos/1", timeout=10)

print(r.status_code, r.reason, r.ok)
print(r.request.method, r.url)
print(r.headers["Content-Type"])

body = r.json()
print(type(body).__name__, body)
print(body["title"], "| completed:", body["completed"])

parts = urlparse(r.url)
print(parts.scheme, parts.netloc, parts.path)
```

Expected (live, may drift: JSONPlaceholder's sample data has been stable for years):
```
200 OK True
GET https://jsonplaceholder.typicode.com/todos/1
application/json; charset=utf-8
dict {'userId': 1, 'id': 1, 'title': 'delectus aut autem', 'completed': False}
delectus aut autem | completed: False
https jsonplaceholder.typicode.com /todos/1
```

Say: "`requests.get` sends the request and gives back a Response object, not the data. Inspect it in this order: the status, then the headers (the content type tells us it is JSON), then `.json()` which parses the body into a Python dictionary, just like `json.load` did for a file. A URL has three parts we care about: the scheme, the host (who we ask) and the path (what we ask for). Always pass `timeout`, so the program gives up instead of waiting forever."

Offline fallback (no network needed):

```python
# Offline fallback: the response body pasted as text, parsed exactly like r.json() does
SAMPLE_TODO = '{"userId": 1, "id": 1, "title": "delectus aut autem", "completed": false}'

body = json.loads(SAMPLE_TODO)
print(type(body).__name__, body)
print(body["title"], "| completed:", body["completed"])
print(list(body.keys()))
```

Expected:
```
dict {'userId': 1, 'id': 1, 'title': 'delectus aut autem', 'completed': False}
delectus aut autem | completed: False
['userId', 'id', 'title', 'completed']
```

Say: "`json.loads` takes JSON text and returns Python objects. It is what `r.json()` does for us, so if the network is down, every later block still works on pasted text."

**Key point**

**A Response is not the data: check the status, then call `.json()` to get a dictionary or list.**

**Room check** `(30 sec)`

> **Ask:** "In `requests.get(url, timeout=10)`, what does the number 10 protect us from?"
>
> **Answer:** Waiting forever: after 10 seconds without an answer the call raises an error instead of hanging.

**Student try** `(5 min)`

A: Request `https://jsonplaceholder.typicode.com/users/1` and print the status code and the user's `name`. B: Without the network, parse `'{"id": 7, "title": "Rain check", "completed": true}'` with `json.loads` and print the title and its type.

Success: A prints `200 Leanne Graham` **(live, may drift)**. B prints `Rain check` and `<class 'str'>`.

---

## SEGMENT 2 — Query Parameters and Status Codes `(18 min)`

> Instructor note: Revision of two ideas that are easy to half-remember. Covers LO 2: construct a request with query parameters that filter the data returned, and LO 3: interpret an HTTP status code to state whether the client or the server must change.

**Hook-in** `(30 sec)`

"Quick recall: last block we asked for one todo by its id. What would you do if you wanted only user 2's todos, not all 200? And what do you remember about the number 404?"

**Concept** `(3 min)`

Analogy: Filling in a delivery app's filter bar. The restaurant list is the path; "Pune, vegetarian, under 300" are the filters. When the app says "no results" because you mistyped the city, that is your input to fix; when the whole app is down, that is theirs.

**Query parameters are `key=value` filters added after `?` in a URL (in Python, a `params` dictionary), and the first digit of the status code says who must change: 2xx nobody, 4xx the client must change the request, 5xx the server has the problem.**

Why it matters: The server filters before sending, so you download less, and the status code tells you whether to trust the data, fix your request, or wait and retry.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TD
    A["Response arrives"] --> B{"First digit of status"}
    B -->|2| C["Success: use the data"]
    B -->|4| D["Client must change the request"]
    B -->|5| E["Server problem: wait, retry, or report"]
```

> **Say while pointing:** "Look at the diamond: one digit decides which of the three boxes we are in, and only the bottom one is not our fault."

**Implementation / Demonstration** `(8 min)`

```python
r = requests.get(f"{PLACEHOLDER}/todos", params={"userId": 2}, timeout=10)
print(r.url)
print(len(r.json()), "todos for user 2")

r = requests.get(
    f"{PLACEHOLDER}/todos",
    params={"userId": 2, "completed": "true"},
    timeout=10,
)
print(r.url)
print(len(r.json()), "completed todos for user 2")

weather_params = {
    **PUNE,
    "start_date": "2026-09-01",
    "end_date": "2026-09-03",
    "daily": "temperature_2m_max,precipitation_sum",
    "timezone": "Asia/Kolkata",
}
r = requests.get(METEO, params=weather_params, timeout=20)
print(r.status_code)
print(r.url)
w = r.json()
print(w["daily"])
print(w["daily_units"])
```

Expected (live, may drift: the todo counts are JSONPlaceholder's fixed data; the weather numbers come from Open-Meteo and may be revised slightly):
```
https://jsonplaceholder.typicode.com/todos?userId=2
20 todos for user 2
https://jsonplaceholder.typicode.com/todos?userId=2&completed=true
8 completed todos for user 2
200
https://archive-api.open-meteo.com/v1/archive?latitude=18.52&longitude=73.86&start_date=2026-09-01&end_date=2026-09-03&daily=temperature_2m_max%2Cprecipitation_sum&timezone=Asia%2FKolkata
{'time': ['2026-09-01', '2026-09-02', '2026-09-03'], 'temperature_2m_max': [29.2, 28.3, 28.6], 'precipitation_sum': [1.6, 2.8, 1.2]}
{'time': 'iso8601', 'temperature_2m_max': '°C', 'precipitation_sum': 'mm'}
```

Say: "`params={...}` is turned into `?key=value` for us, and printing `r.url` is the proof. Two parameters are joined with `&`, and special characters such as the comma and the slash are encoded, which is why you see `%2C` and `%2F`. Notice the server returned 20 todos for user 2, not all 200: the filtering happened on the server. The weather response uses a different shape: lists that run in parallel under `daily`, with the units given separately."

Now the status codes, with real failing calls:

```python
def who_must_act(code):
    first = code // 100
    if first == 2:
        return "nobody: success"
    if first == 3:
        return "client: follow the redirect"
    if first == 4:
        return "client: change the request"
    if first == 5:
        return "server: retry later or report"
    return "unknown"


tests = [
    ("good call", f"{PLACEHOLDER}/todos/1", None),
    ("missing id", f"{PLACEHOLDER}/todos/9999", None),
    ("wrong path", f"{PLACEHOLDER}/todo/1", None),
    ("bad weather variable", METEO, {**PUNE, "start_date": "2026-09-01",
                                     "end_date": "2026-09-03", "daily": "bogus"}),
    ("missing longitude", METEO, {"latitude": 18.52}),
]
for label, url, params in tests:
    r = requests.get(url, params=params, timeout=20)
    print(f"{r.status_code} {r.reason:<11} {label:<22} -> {who_must_act(r.status_code)}")

r = requests.get(METEO, params={"latitude": 18.52}, timeout=20)
print(r.json())

print([(c, who_must_act(c)) for c in (200, 201, 301, 401, 403, 429, 500, 503)])
```

Expected (live, may drift: the wording of Open-Meteo's `reason` text could change):
```
200 OK          good call              -> nobody: success
404 Not Found   missing id             -> client: change the request
404 Not Found   wrong path             -> client: change the request
400 Bad Request bad weather variable   -> client: change the request
400 Bad Request missing longitude      -> client: change the request
{'error': True, 'reason': "Parameter 'latitude' and 'longitude' must have the same number of elements"}
[(200, 'nobody: success'), (201, 'nobody: success'), (301, 'client: follow the redirect'), (401, 'client: change the request'), (403, 'client: change the request'), (429, 'client: change the request'), (500, 'server: retry later or report'), (503, 'server: retry later or report')]
```

Say: "Five requests, three outcomes. A missing id and a wrong path both give 404: our request is wrong. The weather API answers 400 and, helpfully, explains why in the body, so always read the body of an error. 401 means missing or wrong credentials, 403 means not allowed, and 429 means too many requests: all of those are on the client. 500 and 503 are the server failing, and the right response is to wait and retry, or report it."

Offline fallback:

```python
# Offline fallback: build the request WITHOUT sending it, to see the URL that params produces
prepared = requests.Request(
    "GET",
    METEO,
    params={**PUNE, "start_date": "2026-09-01", "end_date": "2026-09-03",
            "daily": "temperature_2m_max,precipitation_sum", "timezone": "Asia/Kolkata"},
).prepare()
print(prepared.url)

SAMPLE_WEATHER = (
    '{"daily_units": {"time": "iso8601", "temperature_2m_max": "\\u00b0C", "precipitation_sum": "mm"},'
    ' "daily": {"time": ["2026-09-01", "2026-09-02", "2026-09-03"],'
    ' "temperature_2m_max": [29.2, 28.3, 28.6], "precipitation_sum": [1.6, 2.8, 1.2]}}'
)
w = json.loads(SAMPLE_WEATHER)
print(w["daily"])
print(w["daily_units"])
```

Expected:
```
https://archive-api.open-meteo.com/v1/archive?latitude=18.52&longitude=73.86&start_date=2026-09-01&end_date=2026-09-03&daily=temperature_2m_max%2Cprecipitation_sum&timezone=Asia%2FKolkata
{'time': ['2026-09-01', '2026-09-02', '2026-09-03'], 'temperature_2m_max': [29.2, 28.3, 28.6], 'precipitation_sum': [1.6, 2.8, 1.2]}
{'time': 'iso8601', 'temperature_2m_max': '°C', 'precipitation_sum': 'mm'}
```

```python
# Offline fallback: no network needed, the function and a pasted error body are enough
SAMPLE_ERROR = '{"error": true, "reason": "Parameter \'latitude\' and \'longitude\' must have the same number of elements"}'
err = json.loads(SAMPLE_ERROR)
print(err["error"], "|", err["reason"])
print([(c, who_must_act(c)) for c in (200, 404, 429, 503)])
```

Expected:
```
True | Parameter 'latitude' and 'longitude' must have the same number of elements
[(200, 'nobody: success'), (404, 'client: change the request'), (429, 'client: change the request'), (503, 'server: retry later or report')]
```

**Key point**

**Filter with `params`, check `r.url`, and read the first digit of the status code: 4xx means you change, 5xx means they change.**

**Room check** `(30 sec)`

> **Ask:** "You get a 503. Who must change something, and what do you do?"
>
> **Answer:** The server has the problem; the client does not change the request, but waits and retries later (or reports it).

**Student try** `(5 min)`

A: Request `/todos` with `params={"userId": 3, "completed": "false"}` and print the URL and the number of todos. B: Call `who_must_act(429)` and `who_must_act(502)` and say, in one sentence each, what you would do.

Success: A prints a URL ending `todos?userId=3&completed=false` and `13` **(live, may drift)**. B: 429 is the client (slow down), 502 is the server (retry later or report).

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: so far we only asked for data. What is the one thing a POST does that a GET does not? Keep your guess; we will check it first thing."

---

## SEGMENT 3 — POST with a JSON Body `(18 min)`

> Instructor note: Revision of the request body. This shape is used again in 15.1, so name that and keep the focus on `json=`. Supports LO 1 (call a REST endpoint and inspect the response) with the sending side of the same pattern.

**Hook-in** `(30 sec)`

"Recall: GET puts what we want in the URL. If I need to send a whole record, or a long prompt, does it fit in the URL? Where does it go instead?"

**Concept** `(3 min)`

Analogy: Reading a notice board versus posting a letter. GET reads the board; POST puts a letter in the box. The letter's contents are the body, and the post office returns a receipt if the letter was accepted.

**A POST request carries a body, and `requests.post(url, json=payload)` turns a Python dictionary into JSON text, sets `Content-Type: application/json`, and usually gets back status 201 (Created).**

Why it matters: Creating records, submitting forms and calling language models in 15.1 are all POST requests with a JSON body.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Python dict"] -->|"json="| B["JSON text body"]
    B --> C["POST request + JSON content type"]
    C --> D["Server: 201 Created + new id"]
```

> **Say while pointing:** "The label on the first arrow is the only thing you type: `json=`. Everything after it, the text and the header, happens for you."

**Implementation / Demonstration** `(8 min)`

```python
new_todo = {"userId": 3, "title": "Check Order 1013 delay", "completed": False}

r = requests.post(f"{PLACEHOLDER}/todos", json=new_todo, timeout=10)
print(r.status_code, r.reason)
print(r.request.headers["Content-Type"])
print(r.request.body)
print(r.json())

r2 = requests.get(f"{PLACEHOLDER}/todos/201", timeout=10)
print("fetch the new id back:", r2.status_code)

r3 = requests.post(f"{PLACEHOLDER}/todos", data={"userId": 3, "title": "form style"}, timeout=10)
print(r3.request.headers["Content-Type"], r3.request.body)
```

Expected (live, may drift: JSONPlaceholder always answers with id 201 for a new todo):
```
201 Created
application/json
b'{"userId": 3, "title": "Check Order 1013 delay", "completed": false}'
{'userId': 3, 'title': 'Check Order 1013 delay', 'completed': False, 'id': 201}
fetch the new id back: 404
application/x-www-form-urlencoded userId=3&title=form+style
```

Say: "Status 201 means Created, and the server's reply includes the new id, 201. We can inspect exactly what was sent: the header is `application/json` and the body is the dictionary written as JSON text. This is a practice API, so nothing is stored: fetching id 201 afterwards gives 404, and that is not a mistake of ours. The last call used `data=` instead of `json=`: the body becomes `userId=3&title=form+style` with a form content type, which a JSON API would reject."

Offline fallback, and the shape you will reuse in 15.1:

```python
# Offline fallback: prepare() builds the exact request but never sends it
new_todo = {"userId": 3, "title": "Check Order 1013 delay", "completed": False}

prepared = requests.Request("POST", f"{PLACEHOLDER}/todos", json=new_todo).prepare()
print(prepared.method, prepared.url)
print(prepared.headers["Content-Type"])
print(prepared.body)

SAMPLE_CREATED = '{"userId": 3, "title": "Check Order 1013 delay", "completed": false, "id": 201}'
print(json.loads(SAMPLE_CREATED)["id"])
```

Expected:
```
POST https://jsonplaceholder.typicode.com/todos
application/json
b'{"userId": 3, "title": "Check Order 1013 delay", "completed": false}'
201
```

```python
# The same pattern you will use in 15.1 for a model: a dictionary becomes a JSON body.
# This only PRINTS the request; nothing is sent, and "example-model" is a made-up name.
payload = {
    "model": "example-model",
    "messages": [{"role": "user", "content": "Summarise: 24 orders, mean rating 4.1"}],
    "max_tokens": 100,
}
prepared = requests.Request("POST", "https://api.example.com/v1/chat", json=payload).prepare()
print(prepared.method, prepared.headers["Content-Type"])
print(prepared.body)
print(json.loads(prepared.body)["messages"][0]["role"])
```

Expected:
```
POST application/json
b'{"model": "example-model", "messages": [{"role": "user", "content": "Summarise: 24 orders, mean rating 4.1"}], "max_tokens": 100}'
user
```

Say: "`prepare()` builds the exact request but never sends it, so we can inspect it offline. The second block is the shape of a model call in 15.1: nested dictionaries and lists, converted to JSON text by `json=`. Nothing was sent, and `api.example.com` and `example-model` are placeholders."

**Key point**

**To send data, use `requests.post(url, json=payload)`; 201 means it was created.**

**Room check** `(30 sec)`

> **Ask:** "What is different about the body when you write `data=payload` instead of `json=payload`?"
>
> **Answer:** It is sent form-encoded (`key=value&...`) with a form content type, not as JSON text.

**Student try** `(5 min)`

A: POST `{"title": "x", "body": "y", "userId": 2}` to `/posts` and print the status code and the new id. B: Offline, build (with `requests.Request(...).prepare()`) a POST of `{"order_id": 1013, "amount": 1100}` to `/orders` and print its body.

Success: A prints `201 101` **(live, may drift)**. B prints `b'{"order_id": 1013, "amount": 1100}'`.

---

## SEGMENT 4 — Turning Nested JSON into Rows `(18 min)`

> Instructor note: Revision of the grain question from 7.1 applied to JSON. Uses the shared `orders.json` (local file, so it works offline). Covers LO 4: transform a list of nested JSON records into flat rows ready for analysis.

**Hook-in** `(30 sec)`

"What do you remember about the grain of a table from the last session? Keep that answer ready: in `orders.json` an order contains a list of dishes. So what is one row: an order or a dish?"

**Concept** `(3 min)`

Analogy: A bill with its itemised lines. You can keep one line per bill (the total) or one line per dish. Both are correct; they answer different questions, and mixing them double counts the total.

**Flattening turns each nested record into rows and columns: `pd.json_normalize` unpacks inner dictionaries into dotted column names such as `customer.name`, and `record_path` and `meta` choose whether a row is one order or one inner item.**

Why it matters: pandas, SQL and charts need flat tables, and a wrong grain gives wrong counts.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["order 1003 with 2 dishes"] --> B["no record_path: 1 row"]
    A --> C["record_path items: 2 rows"]
    C --> D["meta carries order_id and names"]
```

> **Say while pointing:** "One record goes in; follow the top branch for one row, the bottom branch for one row per dish, and `meta` is how the order id travels along."

**Implementation / Demonstration** `(8 min)`

```python
with open("orders.json") as f:
    orders = json.load(f)

print(len(orders), "records; keys:", list(orders[0].keys()))
print(orders[2]["customer"]["name"], "|", [i["dish"] for i in orders[2]["items"]])

order_rows = pd.json_normalize(orders)
print(order_rows.columns.tolist())
print(order_rows[["order_id", "customer.name", "restaurant.name", "total"]])

dish_rows = pd.json_normalize(
    orders,
    record_path="items",
    meta=["order_id", ["customer", "name"], ["restaurant", "name"]],
)
dish_rows["line_total"] = dish_rows["price"] * dish_rows["qty"]
print(dish_rows)

check = dish_rows.groupby("order_id")["line_total"].sum()
print(check.to_dict())
print((check.values == order_rows["total"].values).all())
```

Expected (local file, same on every machine):
```
3 records; keys: ['order_id', 'customer', 'restaurant', 'items', 'total']
Meera | ['Masala Dosa', 'Filter Coffee']
['order_id', 'items', 'total', 'customer.id', 'customer.name', 'restaurant.id', 'restaurant.name']
   order_id customer.name restaurant.name  total
0      1001          Asha   Biryani House    640
1      1002          Sana     Pizza Point    420
2      1003         Meera     Dosa Corner    360
              dish  price  qty order_id customer.name restaurant.name  line_total
0  Chicken Biryani    320    2     1001          Asha   Biryani House         640
1       Margherita    420    1     1002          Sana     Pizza Point         420
2      Masala Dosa     90    2     1003         Meera     Dosa Corner         180
3    Filter Coffee     60    3     1003         Meera     Dosa Corner         180
{1001: 640, 1002: 420, 1003: 360}
True
```

Say: "Without `record_path` we get one row per order and the dishes stay stuck in a single `items` column as lists. With `record_path='items'` we get one row per dish, and `meta` copies the order id and names onto each row. The last two lines are our check: line totals add back to each order's total, so we did not lose or double count anything. Always verify a flatten with a total."

Now the running thread: weather in, joined to the Pune orders.

```python
r = requests.get(
    METEO,
    params={**PUNE, "start_date": "2026-09-01", "end_date": "2026-09-12",
            "daily": "temperature_2m_max,precipitation_sum", "timezone": "Asia/Kolkata"},
    timeout=20,
)
weather = pd.DataFrame(r.json()["daily"]).rename(
    columns={"time": "order_date", "temperature_2m_max": "temp_max_c", "precipitation_sum": "rain_mm"}
)
print(weather.shape)
print(weather.head(4))

orders = pd.read_csv("orders.csv")
restaurants = pd.read_csv("restaurants.csv")
pune = orders.merge(restaurants[["restaurant_id", "city"]], on="restaurant_id")
pune = pune[pune["city"] == "Pune"].copy()
pune["delivery_min"] = pune["delivery_min"].replace(999, float("nan"))
joined = pune.merge(weather, on="order_date", how="left")
print(joined[["order_id", "order_date", "delivery_min", "temp_max_c", "rain_mm"]].to_string(index=False))
print("rows:", len(joined), "| missing weather:", int(joined["rain_mm"].isna().sum()))
```

Expected **(live, may drift: the temperature and rainfall values come from Open-Meteo and may be revised slightly; the row counts and order ids will not change)**:
```
(12, 3)
   order_date  temp_max_c  rain_mm
0  2026-09-01        29.2      1.6
1  2026-09-02        28.3      2.8
2  2026-09-03        28.6      1.2
3  2026-09-04        28.4      3.7
 order_id order_date  delivery_min  temp_max_c  rain_mm
     1001 2026-09-01          32.0        29.2      1.6
     1002 2026-09-01          45.0        29.2      1.6
     1006 2026-09-03           NaN        28.6      1.2
     1007 2026-09-04          38.0        28.4      3.7
     1011 2026-09-06          35.0        28.3      5.4
     1013 2026-09-07          52.0        28.5      2.0
     1017 2026-09-09          70.0        29.0      1.9
     1020 2026-09-10          41.0        29.3      1.3
     1022 2026-09-11          33.0        29.9      1.5
rows: 9 | missing weather: 0
```

Say: "The weather arrives as parallel lists; `pd.DataFrame` turns them into columns directly, and renaming `time` to `order_date` gives us a join key. Pune has two restaurants, R1 and R2, so we keep those nine orders. Order 1006 has `NaN` because its 999 placeholder was cleaned first, as in 5.2. Nine rows is too few to conclude anything about rain and delay, so we stop here: we have rows ready for analysis, which was the goal."

Offline fallback (nested users and parallel lists, pasted as text):

```python
# Offline fallback: parallel lists pasted as text (shape as Open-Meteo returns it)
SAMPLE_DAILY = (
    '{"time": ["2026-09-01", "2026-09-02", "2026-09-03"],'
    ' "temperature_2m_max": [29.2, 28.3, 28.6], "precipitation_sum": [1.6, 2.8, 1.2]}'
)
daily = json.loads(SAMPLE_DAILY)
print({k: len(v) for k, v in daily.items()})

rows = pd.DataFrame(daily)
print(rows)

# A list of nested records pasted as text, flattened with one call
SAMPLE_USERS = (
    '[{"id": 1, "name": "Leanne Graham", "address": {"city": "Gwenborough", "geo": {"lat": "-37.3159"}}},'
    ' {"id": 2, "name": "Ervin Howell", "address": {"city": "Wisokyburgh", "geo": {"lat": "-43.9509"}}}]'
)
print(pd.json_normalize(json.loads(SAMPLE_USERS)))
```

Expected:
```
{'time': 3, 'temperature_2m_max': 3, 'precipitation_sum': 3}
         time  temperature_2m_max  precipitation_sum
0  2026-09-01                29.2                1.6
1  2026-09-02                28.3                2.8
2  2026-09-03                28.6                1.2
   id           name address.city address.geo.lat
0   1  Leanne Graham  Gwenborough        -37.3159
1   2   Ervin Howell  Wisokyburgh        -43.9509
```

**Key point**

**Decide what one row represents first, then flatten with `json_normalize`, and verify with a total.**

**Room check** `(30 sec)`

> **Ask:** "An order has three dishes. With `record_path='items'`, how many rows does it produce, and what does `meta` do?"
>
> **Answer:** Three rows; `meta` copies fields of the order, such as `order_id`, onto each dish row.

**Student try** `(5 min)`

A: Using `dish_rows`, print the total `qty` per restaurant name. B: Use the pasted `SAMPLE_USERS` from the fallback block and print `name` and `address.city`.

Success: A prints `{'Biryani House': 2, 'Dosa Corner': 5, 'Pizza Point': 1}`. B shows Leanne Graham in Gwenborough and Ervin Howell in Wisokyburgh.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: an API answering you is not the same as an API allowing you. Think of one thing you would want to check before using someone else's data."

---

## SEGMENT 5 — Terms of Service, Usage Limits, and Data Ethics `(18 min)`

> Instructor note: Revision, but the live terms page is the lesson. The figures below were read from `https://open-meteo.com/en/terms` on 18 November 2026. Open the page on screen and have students compare; terms change. Covers LO 5: identify the usage limits, attribution rules and data-reuse terms in an API's terms of service, and LO 6: validate a proposed use of data against the purpose it was collected for.

**Hook-in** `(30 sec)`

"What did you write down as something to check before using someone's data? Hold on to it; we will find out whether it appears on a real terms page."

**Concept** `(3 min)`

Analogy: Borrowing a neighbour's ladder. They set how long and how often (limits), expect you to say whose it is if anyone asks (attribution), and you may not rent it out to others (reuse terms). Separately, what you are told in confidence by the people using it is only for the job they gave you.

**An API's terms of service state its usage limits, its attribution rules and its data-reuse terms (such as non-commercial only), and ethical use also means using personal data only for the purpose it was collected for.**

Why it matters: Breaking limits gets you blocked, ignoring the licence creates legal risk, and repurposing personal data harms the people it describes.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TD
    A["Proposed use of data"] --> B{"Same purpose as collected?"}
    B -->|Yes| C{"Identifies people?"}
    B -->|No| D{"Consent or legal basis?"}
    C -->|No| E["OK"]
    C -->|Yes| F["OK after removing identifiers"]
    D -->|Yes| G["OK with consent on record"]
    D -->|No| H["Not OK"]
```

> **Say while pointing:** "Start at the top and answer one question at a time; only the last box, bottom right, stops the project."

**Implementation / Demonstration** `(8 min)`

Read the terms together (live page, 2 minutes), then fill the table:

| Question to ask of any API | What Open-Meteo's free API says (read 18 Nov 2026) |
|---|---|
| Usage limits | Fewer than 10,000 calls per day, 5,000 per hour, 600 per minute, per IP address and application |
| Allowed purpose | Non-commercial use only; sites or apps with subscriptions or advertising count as commercial |
| Attribution and reuse | CC BY 4.0 licence, which requires crediting the source |
| If you break the rules | They may block applications and IP addresses without notice |

Now code that follows the limits, and a record of the terms:

```python
def polite_get(url, params=None, retries=3, pause=1.0):
    """GET with a timeout, a wait on 429/5xx, and no retry on other 4xx."""
    for attempt in range(1, retries + 1):
        try:
            r = requests.get(url, params=params, timeout=10)
        except requests.exceptions.RequestException as e:
            print("network problem:", type(e).__name__)
            return None
        if r.status_code == 200:
            return r.json()
        if r.status_code == 429:
            wait = float(r.headers.get("Retry-After", pause))
            print(f"429 slow down, sleeping {wait}s")
            time.sleep(wait)
        elif 400 <= r.status_code < 500:
            print(f"{r.status_code}: client must change the request, not retrying")
            return None
        else:
            print(f"{r.status_code}: server problem, attempt {attempt} of {retries}")
            time.sleep(pause)
    return None


print(polite_get(f"{PLACEHOLDER}/todos/2")["title"])
print(polite_get(f"{PLACEHOLDER}/todos/9999"))
print(polite_get("https://jsonplaceholder.typicode.invalid/todos/1"))

calls = 0
for todo_id in range(1, 6):
    data = polite_get(f"{PLACEHOLDER}/todos/{todo_id}")
    calls += 1
    time.sleep(0.2)
print("polite calls made:", calls)
```

Expected (live, may drift: the title is JSONPlaceholder's fixed text, and the printed 404 and network lines depend on those servers behaving as of 18 Nov 2026):
```
quis ut nam facilis et officia qui
404: client must change the request, not retrying
None
network problem: ConnectionError
None
polite calls made: 5
```

```python
# Terms read from https://open-meteo.com/en/terms on 18 Nov 2026 (re-read before relying on them)
terms = {
    "limits": {"per_day": 10000, "per_hour": 5000, "per_minute": 600},
    "purpose": "non-commercial use only (free API)",
    "licence": "CC BY 4.0",
    "attribution_required": True,
    "enforcement": "may block applications and IP addresses without notice",
}

planned_calls_per_run = 1
runs_per_day = 40
daily_calls = planned_calls_per_run * runs_per_day
print("calls per day:", daily_calls, "| under limit:", daily_calls < terms["limits"]["per_day"])
print("licence:", terms["licence"], "| must credit source:", terms["attribution_required"])

credit = "Weather data by Open-Meteo.com (CC BY 4.0)"
print(credit)
```

Expected:
```
calls per day: 40 | under limit: True
licence: CC BY 4.0 | must credit source: True
Weather data by Open-Meteo.com (CC BY 4.0)
```

Say: "`polite_get` turns the status table into behaviour: success returns data, 429 waits (using the server's `Retry-After` header if it sends one), other 4xx stop because retrying a bad request is pointless, and 5xx retries a few times. We could not trigger a real 429 safely, so that branch is not shown running. The loop pauses 0.2 seconds between calls, and the arithmetic against the daily limit is how you plan a script before you run it. Last line: the credit text we must put on any chart or report that uses this data."

Now the purpose test (LO 6), with the food-delivery orders (collected for delivering orders and rating the service):

```python
COLLECTED_FOR = "delivering food orders and rating the service"

proposals = [
    {"use": "Mean delivery time per restaurant", "identifies_people": False,
     "same_purpose": True, "consent_for_new_use": False},
    {"use": "Explain delays with Pune rainfall", "identifies_people": False,
     "same_purpose": True, "consent_for_new_use": False},
    {"use": "Train a late-delivery predictor on named orders", "identifies_people": True,
     "same_purpose": True, "consent_for_new_use": False},
    {"use": "Send customers another firm's offers", "identifies_people": True,
     "same_purpose": False, "consent_for_new_use": False},
    {"use": "Sell customer-level order history", "identifies_people": True,
     "same_purpose": False, "consent_for_new_use": False},
    {"use": "Marketing to opted-in customers", "identifies_people": True,
     "same_purpose": False, "consent_for_new_use": True},
]


def verdict(p):
    if p["same_purpose"] and not p["identifies_people"]:
        return "OK"
    if p["same_purpose"]:
        return "OK only after removing identifiers"
    if p["consent_for_new_use"]:
        return "OK with recorded consent"
    return "NOT OK: different purpose, no consent"


for p in proposals:
    print(f"{verdict(p):<40} {p['use']}")
```

Expected:
```
OK                                       Mean delivery time per restaurant
OK                                       Explain delays with Pune rainfall
OK only after removing identifiers       Train a late-delivery predictor on named orders
NOT OK: different purpose, no consent    Send customers another firm's offers
NOT OK: different purpose, no consent    Sell customer-level order history
OK with recorded consent                 Marketing to opted-in customers
```

Say: "Three questions, in order: what was it collected for, does my use serve that purpose, and if not, did people agree? The weather and delay analysis is fine, with a credit to Open-Meteo. Training on named orders is acceptable only once names and contacts are stripped. Selling customer histories fails the purpose test. Marketing is allowed only where customers agreed to it. Minimise what you keep, and never publish API keys or personal data."

**Key point**

**Read the terms for limits, attribution and reuse, and use data only for the purpose it was collected for.**

**Room check** `(30 sec)`

> **Ask:** "Your weather dashboard shows advertisements and charges a subscription. Can you use Open-Meteo's free API?"
>
> **Answer:** No: the free API is for non-commercial use only, so you would need a paid plan.

**Student try** `(5 min)`

For each, say OK or not OK and which rule decides it: (a) a class project chart of Pune rain against delivery time, with credit; (b) a paid app that resells hourly weather from the free API; (c) using order customer names to build a mailing list for a partner company.

Success: (a) OK, with the CC BY credit. (b) Not OK: commercial use on the free tier. (c) Not OK: different purpose, no consent.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Using the Response object as if it were the data

**Wrong:**
```python
r = requests.get(f"{PLACEHOLDER}/todos/1", timeout=10)
print(r["title"])
```

**Right:**
```python
r = requests.get(f"{PLACEHOLDER}/todos/1", timeout=10)
try:
    print(r["title"])
except TypeError as e:
    print("TypeError:", e)
print(r.json()["title"])
```

Expected:
```
TypeError: 'Response' object is not subscriptable
delectus aut autem
```

**Why it matters:** `r` is a Response object, so indexing it fails; the data is in `r.json()`.

### Mistake 2: Ignoring the status code

**Wrong:**
```python
data = requests.get(f"{PLACEHOLDER}/todos/9999", timeout=10).json()
print(data["title"])   # data is {}, so this raises KeyError: 'title'
```

**Right:**
```python
r = requests.get(f"{PLACEHOLDER}/todos/9999", timeout=10)
print(r.status_code, repr(r.text))
try:
    r.raise_for_status()
except requests.exceptions.HTTPError as e:
    print("stopped here:", e)
```

Expected:
```
404 '{}'
stopped here: 404 Client Error: Not Found for url: https://jsonplaceholder.typicode.com/todos/9999
```

**Why it matters:** A failed request can return an empty body, so the real problem surfaces far from its cause; `raise_for_status()` stops at the cause.

### Mistake 3: Typing the query string by hand

**Wrong and right, side by side:**
```python
wrong = requests.get(f"{PLACEHOLDER}/todos?userId = 2", timeout=10)
print(wrong.url, wrong.status_code, len(wrong.json()))

right = requests.get(f"{PLACEHOLDER}/todos", params={"userId": 2}, timeout=10)
print(right.url, right.status_code, len(right.json()))
```

Expected (live, may drift):
```
https://jsonplaceholder.typicode.com/todos?userId%20=%202 200 200
https://jsonplaceholder.typicode.com/todos?userId=2 200 20
```

**Why it matters:** The malformed key was silently ignored, so the server returned all 200 todos with a 200 OK. Success status does not mean the filter worked: check the row count and `r.url`.

### Mistake 4: Sending a form body when the API expects JSON

**Wrong:**
```python
requests.post(url, data={"userId": 3, "title": "form style"})
```

**Right:**
```python
requests.post(url, json={"userId": 3, "title": "form style"})
```

**Why it matters:** `data=` gives `application/x-www-form-urlencoded` and the body `userId=3&title=form+style` (Segment 3 output), which a JSON API may reject.

### Mistake 5: Hammering an API with no pause

**Wrong:**
```python
for i in range(10000):
    requests.get(url)
```

**Right:**
```python
start = time.time()
for todo_id in range(1, 6):
    r = requests.get(f"{PLACEHOLDER}/todos/{todo_id}", timeout=10)
    time.sleep(0.2)
print(r.status_code, "| took at least 1 second:", time.time() - start >= 1.0)
```

Expected (live, may drift):
```
200 | took at least 1 second: True
```

**Why it matters:** Ignoring limits gets you 429 responses and eventually a block; pause, and plan the call count against the daily limit.

### Mistake 6: Using data for a purpose it was not collected for

**Wrong:**
```python
# customer addresses collected for delivery, now exported to a partner's marketing list
```

**Right:**
```python
# keep only the fields the analysis needs, for the stated purpose, identifiers removed
```

**Why it matters:** It breaks people's trust and can break the law and the API's terms; a program that works is not a program that is allowed.

**Live room check:**

> **Ask:** "You request `?userId = 2` and get status 200 but 200 rows instead of 20. Did the request succeed, and what went wrong?"
>
> **Answer:** The HTTP request succeeded, but the filter did not: the key was malformed and ignored. Pass `params={"userId": 2}` and check `r.url` and the row count.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Call a public REST endpoint from Python and inspect the response | `requests.get(url, timeout=10)`, then status code, headers, and `.json()`; offline, `json.loads` on pasted text. |
| Construct a request with query parameters that filter the data returned | Pass `params={...}` and confirm `r.url` and the row count. |
| Interpret an HTTP status code to state whether the client or the server must change | First digit: 2xx nobody, 4xx the client must change the request, 5xx the server has the problem. |
| Transform a list of nested JSON records into flat rows ready for analysis | `pd.json_normalize`, with `record_path` and `meta` to choose one row per order or per dish; verify with a total. |
| Identify the usage limits, attribution rules and data-reuse terms in an API's terms of service | Find the call limits, the licence and credit text (CC BY 4.0), and the allowed purpose (non-commercial only). |
| Validate a proposed use of data against the purpose it was collected for | Ask what it was collected for, whether the new use serves that purpose, and whether people agreed. |

Quick fire (3 min, cold-call): "What does 429 mean and who acts? What does `json=` do? What does `record_path` decide? Name the three things a terms page gives you. What is the first question of the purpose test?"

Close by asking which of the six outcomes still feels shaky; note the answers for the Snack App session.

**Path forward:**
Snack App: Ingest, Clean, Explore — This closes Module 1 with one small app that joins the steps so far: ingest data from an API or a CSV, clean it, explore it, and handle a failed API call with the try/except from 3.1.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- This is a revision session. Open each segment with the recall question and wait for answers in the chat before showing anything; shorten the concept refresher if the answers are good, and slow down if they are thin.
- If these topics were only partly covered before (the previous session's time went on the EDA part of 7.1), treat this as first teaching: do every demonstration live, give the full five minutes to each student try, and use the offline fallback blocks to guarantee every student reaches a working result. Cut by the contingency list, not by skipping an LO.
- Keep `who_must_act` visible in the notebook; students refer back to it.
- The Open-Meteo terms were read on 18 November 2026. Students reading the live page themselves is the skill being taught; if the page differs, use the live page.
- Virtual room: ask students to paste outputs in the chat, and use screen share for the terms page. Weather and JSONPlaceholder values marked live may differ slightly; compare structure, not exact digits.
- Never type or share a real API key or personal data on screen.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (outputs generated with Python 3.14)
- [ ] `pip install requests pandas`
- [ ] `orders.json`, `orders.csv`, `restaurants.csv` copied from `_shared_data`
- [ ] Internet access to `jsonplaceholder.typicode.com`, `archive-api.open-meteo.com` and `open-meteo.com/en/terms` (offline fallback blocks ready if not)
- [ ] The Open-Meteo terms page open in a browser tab
- [ ] No API key needed for either service
- [ ] Chat window open for recall answers

### Timing Contingencies

- Running short (cut in this order): the `prepare()` and 15.1-shape block in Segment 3, the weather join in Segment 4 (keep `orders.json`), and the `polite_get` demo in Segment 5 (keep the terms table and the purpose test). Never cut a student try for LO 5 or LO 6.
- Running ahead: have students count how many calls a week of hourly data would need against the per-minute limit, or flatten `/users` from JSONPlaceholder and compare with the manual list comprehension.
- If the network fails: run only the offline fallback blocks; Segment 4's `orders.json` blocks need no network.
- If the whole class is fluent: shorten concepts to 2 minutes and use the spare time on the Segment 5 purpose test with their own examples.

### Answer Key

- S1 Student try A: `r = requests.get(f"{PLACEHOLDER}/users/1", timeout=10); print(r.status_code, r.json()["name"])` gives `200 Leanne Graham`. B: `x = json.loads('{"id": 7, "title": "Rain check", "completed": true}'); print(x["title"], type(x["title"]))` gives `Rain check <class 'str'>`.
- S2 Student try A: `r = requests.get(f"{PLACEHOLDER}/todos", params={"userId": 3, "completed": "false"}, timeout=10)` gives a URL ending `todos?userId=3&completed=false` and 13. B: 429 is the client (slow down), 502 is the server (retry later or report).
- S3 Student try A: `requests.post(f"{PLACEHOLDER}/posts", json={"title": "x", "body": "y", "userId": 2}, timeout=10)` gives `201 101`. B: `requests.Request("POST", f"{PLACEHOLDER}/orders", json={"order_id": 1013, "amount": 1100}).prepare().body` is `b'{"order_id": 1013, "amount": 1100}'`.
- S4 Student try A: `dish_rows.groupby("restaurant.name")["qty"].sum()` gives Biryani House 2, Dosa Corner 5, Pizza Point 1. B: `pd.json_normalize(json.loads(SAMPLE_USERS))[["name", "address.city"]]`.
- S5 Student try: (a) OK, credit Open-Meteo under CC BY 4.0; (b) not OK, commercial use on the free tier; (c) not OK, different purpose and no consent.
- Room checks: S1 the timeout stops an endless wait; S2 server problem, retry later; S3 form-encoded, not JSON; S4 three rows, `meta` copies order fields; S5 no, free tier is non-commercial; live check: HTTP succeeded but the filter was ignored.

### Glossary

- **API:** A defined way for one program to request data or actions from another.
- **REST endpoint:** A URL that represents a resource and is used with HTTP methods such as GET and POST.
- **Request / response:** A message sent to a server, and the answer with status, headers and body.
- **GET / POST:** Read data; send a body to be created or processed.
- **Query parameter:** A `key=value` filter after `?` in a URL.
- **Status code:** A three-digit result: 2xx success, 4xx client must change, 5xx server problem.
- **JSON body / `json.loads`:** Data as text sent or received; the function turning JSON text into Python objects.
- **Flattening:** Turning nested records into one row per record or inner item, as `json_normalize` does.
- **Rate limit / `Retry-After`:** The allowed number of calls in a period; a header telling you how long to wait.
- **Terms of service, attribution, licence:** The rules for using a service; the duty to credit a source; the terms for reusing data (for example CC BY 4.0).
- **Purpose limitation:** Using personal data only for the purpose it was collected for.

### Recap Quiz (10 questions)

1. What three things does an HTTP response contain?
2. What does `r.json()` return for a JSON object, and what does it return for a JSON array?
3. Write the URL that `params={"userId": 2, "completed": "true"}` produces after `/todos`.
4. A request returns 404. Who must change something?
5. A request returns 503. What should the client do?
6. What does the 429 status mean and what is the polite response?
7. What does `json=` do in `requests.post`, and what status usually means success?
8. An order has four dishes. How many rows does `record_path="items"` give for it?
9. Name the three things to find on an API's terms page.
10. Customer phone numbers were collected for delivery. May you give them to a partner's marketing team without consent? Why?

### Quiz Answers

1. Status code, headers, body.
2. A dictionary for an object; a list for an array.
3. `/todos?userId=2&completed=true`.
4. The client: fix the URL or id.
5. Wait and retry later, or report it; it is the server's problem.
6. Too many requests; slow down and wait (honour `Retry-After` if present), then retry.
7. It sends the dictionary as a JSON body with the JSON content type; 201 (Created).
8. Four rows.
9. Usage limits, attribution rules, data-reuse terms (allowed purpose).
10. No: the purpose differs from delivery and there is no consent.
