# Instructor Reference: Session 7.2 — APIs, JSON & Data Ethics (Revision Session, 60-minute version)

Duration: 55 min teaching + 1 × 5-min break = 60 min
Domain: Mixed (coding with a conceptual ethics component) | Tools: Python 3, `requests`, pandas, JSONPlaceholder (practice API), Open-Meteo (real weather API) | Prior: EDA Checklist in Practice | Next: Snack App: Ingest, Clean, Explore | Visual load: Medium
Program: IITP-AIML-TE-IV-2609 | Date: 19 November 2026 | Room: Virtual | Session type: Revision session

**Goal:** Revise, by doing, how to call a web API from Python, read the response, flatten nested JSON into rows, and judge whether a proposed use of data is allowed by the API's rules and by the purpose the data was collected for.

**Student profile:** Has already met requests, JSON and API terms in the main session, but is rusty and has not yet used them without a worked example in front of them.

**Key outcome:** By the end, every student has re-run a GET with query parameters, a status-code decision, a POST with a JSON body, a `json_normalize` flattening, and a terms-and-purpose check, each from a blank cell.

| Block | Minutes |
|---|---|
| Segment 1 — GET, query parameters and status codes | 15 |
| Segment 2 — POST with a JSON body, and nested JSON into flat rows | 15 |
| Break (at the 30-min mark) | 5 |
| Segment 3 — Terms of service, usage limits and the purpose check | 14 |
| Segment 4 — Common Mistakes | 6 |
| Segment 5 — Session Recap | 5 |
| **Total** | **60** |

Pacing: this is a compressed revision session. Each concept gets a 2-minute refresher and most of the time goes to doing. Students have seen all of this once; if a concept is genuinely new to someone, point them to the 120-minute main-session notes and keep moving. Break placement: Segments 1 and 2 end at exactly 30 minutes, so the break comes after Segment 2 without splitting any segment.

**Setup:** `pip install requests pandas`, and check internet access to `jsonplaceholder.typicode.com`, `archive-api.open-meteo.com` and `open-meteo.com/en/terms`. JSONPlaceholder is a free fake API for practice: it accepts POST and replies correctly but stores nothing. Open-Meteo is a real weather API that needs no key. Paste this at the top of the notebook:

```python
import json
import time

import pandas as pd
import requests

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

BASE = "https://jsonplaceholder.typicode.com"
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — GET, Query Parameters and Status Codes `(15 min)`

> Instructor note: `json.load` and nested dictionaries came from 3.1, and the EDA checklist from 7.1. Name them; do not reteach. Today the JSON arrives over the network instead of from a file.

**Hook-in** `(30 sec)`

"Last time you pulled data from a web service instead of a file. Before I show anything, type this into a blank cell from memory: the one line that fetches post number 1. Ninety seconds, then we compare. And as you do it, ask yourself: if it fails, how will the server tell me who is to blame?"

**Concept** `(2 min)`

Analogy: A restaurant. You (the client) give the order to the waiter, who carries it to the kitchen (the server) and brings back a dish or an apology. Query parameters are the notes on the order, such as "no onions". The apology comes with a number: a 4xx means you ordered something the kitchen does not have, a 5xx means the kitchen is on fire.

**A web API lets a client request data from a server with an HTTP method and a URL; query parameters are `key=value` filters after `?` that make the server filter before it replies, and the first digit of the status code says who must act: 2xx success, 4xx the client must change the request, 5xx the server has the problem.**

Why it matters: Filtering on the server means you download 5 comments instead of 500, and the status digit tells you whether to fix your code or wait and retry.

**Visual** `(visual only, no extra time)`

```mermaid
sequenceDiagram
    participant C as Client (your Python)
    participant S as Server (the API)
    C->>S: GET /comments?postId=1
    S-->>C: 200 OK + JSON list of 5 comments
    C->>S: GET /posts/9999
    S-->>C: 404 Not Found (client must change)
```

> **Say while pointing:** "The solid arrows are my requests, the dashed arrows are the server's answers, and the 404 at the bottom is the server telling me the mistake is mine."

**Implementation / Demonstration** `(7 min)` — Learning Outcomes 1, 2 and 3

```python
# LO 1: call a public REST endpoint and inspect the response
r = requests.get(f"{BASE}/posts/1", timeout=10)
print(r.status_code, r.ok, r.headers["Content-Type"])
print(r.json()["title"])
print(type(r.json()), list(r.json().keys()))

# LO 2: query parameters that filter the data returned
r = requests.get(f"{BASE}/comments", params={"postId": 1}, timeout=10)
print(r.url)
print(len(r.json()), r.json()[0]["email"])

r = requests.get(f"{BASE}/todos", params={"userId": 1, "completed": "true"}, timeout=10)
print(r.url, len(r.json()))


# LO 3: interpret a status code - who must change?
def status_meaning(c):
    if 200 <= c < 300:
        return "success"
    if 300 <= c < 400:
        return "redirect"
    if 400 <= c < 500:
        return "client must change the request"
    return "server must fix: retry later or report"


for path in ["/posts/1", "/posts/9999", "/nope"]:
    r = requests.get(BASE + path, timeout=10)
    print(path, r.status_code, r.reason, "->", status_meaning(r.status_code))
print({c: status_meaning(c) for c in (401, 429, 503)})
```

Expected:
```
200 True application/json; charset=utf-8
sunt aut facere repellat provident occaecati excepturi optio reprehenderit
<class 'dict'> ['userId', 'id', 'title', 'body']
https://jsonplaceholder.typicode.com/comments?postId=1
5 Eliseo@gardner.biz
https://jsonplaceholder.typicode.com/todos?userId=1&completed=true 11
/posts/1 200 OK -> success
/posts/9999 404 Not Found -> client must change the request
/nope 404 Not Found -> client must change the request
{401: 'client must change the request', 429: 'client must change the request', 503: 'server must fix: retry later or report'}
```

Live-API values that may drift: JSONPlaceholder is a fixed practice dataset, so these are stable, but if the service is edited the counts (5 and 11) could change. Treat the shape as the lesson, not the numbers.

Offline fallback: if there is no internet, paste a saved response and run the same inspection on it. The status function needs no network, so run this after the block above has defined it.

```python
SAMPLE_POST = '{"userId": 1, "id": 1, "title": "sunt aut facere repellat provident occaecati excepturi optio reprehenderit", "body": "quia et suscipit"}'
post = json.loads(SAMPLE_POST)
print(type(post), list(post.keys()))
print(post["title"])
print(status_meaning(200), "|", status_meaning(404), "|", status_meaning(503))
```

Expected:
```
<class 'dict'> ['userId', 'id', 'title', 'body']
sunt aut facere repellat provident occaecati excepturi optio reprehenderit
success | client must change the request | server must fix: retry later or report
```

Say: "`requests.get` returns a Response object. Inspect three things: the status code (200 means success), the headers (the content type says JSON), and the body, which `.json()` parses into a dictionary, exactly what `json.load` gave you from a file. Always pass `timeout`, or the program can hang forever. For the filter, `params={'postId': 1}` becomes `?postId=1`; the printed `r.url` is your proof, and two parameters are joined with `&`. Parameter names are defined by each API's documentation, not by Python. Now the status table: 200 for a real post, 404 for an id that does not exist, 404 for a path that does not exist. Both 404s mean the client must change the request. 401 means you are not logged in, 429 means you sent too many requests: client problems. 503 is the server's: wait and retry, or report."

**Key point**

**An API call is a method plus a URL; put filters in `params` and confirm them in `r.url`, check the status code before parsing, and remember 4xx means you change the request while 5xx means the server must fix it.**

**Room check** `(30 sec)`

> **Ask:** "What type does `r.json()` return for `/posts/1`, and what does it return for `/comments?postId=1`? And a call returns 503: who must change something?"
>
> **Answer:** A dictionary for the single post, and a list of dictionaries for the comments. For 503 the server has the problem, so wait and retry or report it.

**Student try** `(3 min)`

Write from a blank cell: request the comments for `postId=2` using `params`, then print the URL and how many comments came back.

Success: Prints a URL ending `comments?postId=2` and `5`.

---

## SEGMENT 2 — POST with a JSON Body, and Nested JSON into Flat Rows `(15 min)`

**Hook-in** `(30 sec)`

"Segment 1 was all about asking for data. Two things we have not yet revised: handing data over, and what to do when the data that comes back has folders inside folders. Quick recall: what is the status code you expect when a POST creates something? Say it in the chat before we run it."

**Concept** `(2 min)`

Analogy: The post office and the filing cabinet. Reading the notice board is GET; dropping a letter in the box is POST, and the receipt is the status code. The reply then arrives in nested folders, but your analysis table is one flat sheet with a single row of column headings, so each inner folder must be unpacked into its own column.

**`requests.post(url, json=payload)` sends a Python dictionary as a JSON body, usually answered with 201 Created, and `pd.json_normalize` flattens nested JSON records into rows, naming inner columns with dots such as `address.city`, while `record_path` turns a list inside each record into one row per inner item.**

Why it matters: The same `json=` call is how you will send a question to a language model in 15.1, and pandas, SQL and charts all need flat tables, which is the grain question from the EDA session.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Order 1001 (nested)"] --> B["customer: id, name"]
    A --> C["items: list of dishes"]
    C --> D["Row: Biryani, 2"]
    C --> E["Row: Raita, 1"]
```

> **Say while pointing:** "The order on the left is one record; the items list on the right fans out into one row per dish, and the customer fields travel along."

**Implementation / Demonstration** `(8 min)` — Learning Outcome 4, plus POST with a JSON body

```python
# POST with a JSON body (used again in 15.1)
r = requests.post(
    f"{BASE}/posts",
    json={"title": "Late delivery", "body": "Order 1013 took 52 minutes", "userId": 1},
    timeout=10,
)
print(r.status_code, r.json())
print(r.request.headers["Content-Type"])
print(r.request.body)

r = requests.post(f"{BASE}/posts", data={"title": "x"}, timeout=10)
print(r.status_code, r.request.headers["Content-Type"])

# LO 4: nested JSON records into flat rows
users = requests.get(f"{BASE}/users", timeout=10).json()
print(users[0]["address"]["geo"], users[0]["company"]["name"])
flat = pd.json_normalize(users)
print(flat.shape)
print(flat[["id", "name", "address.city", "address.geo.lat"]].head(3))

nested = [
    {"order_id": 1001, "customer": {"id": "C01", "name": "Asha"},
     "items": [{"dish": "Biryani", "qty": 2}, {"dish": "Raita", "qty": 1}]},
    {"order_id": 1002, "customer": {"id": "C05", "name": "Sana"},
     "items": [{"dish": "Pizza", "qty": 1}]},
]
print(pd.json_normalize(nested)[["order_id", "customer.id", "customer.name"]])
items = pd.json_normalize(nested, record_path="items", meta=["order_id", ["customer", "name"]])
print(items)
print(items.groupby("order_id")["qty"].sum().to_dict())
```

Expected:
```
201 {'title': 'Late delivery', 'body': 'Order 1013 took 52 minutes', 'userId': 1, 'id': 101}
application/json
b'{"title": "Late delivery", "body": "Order 1013 took 52 minutes", "userId": 1}'
201 application/x-www-form-urlencoded
{'lat': '-37.3159', 'lng': '81.1496'} Romaguera-Crona
(10, 15)
   id              name   address.city address.geo.lat
0   1     Leanne Graham    Gwenborough        -37.3159
1   2      Ervin Howell    Wisokyburgh        -43.9509
2   3  Clementine Bauch  McKenziehaven        -68.6102
   order_id customer.id customer.name
0      1001          C01          Asha
1      1002          C05          Sana
      dish  qty order_id customer.name
0  Biryani    2     1001          Asha
1    Raita    1     1001          Asha
2    Pizza    1     1002          Sana
{1001: 3, 1002: 1}
```

Live-API values that may drift: the new `id` (101) is the next number after the 100 seeded posts and is stable for this practice API; real APIs give back different ids. The users block is a fixed practice dataset. The orders example is typed in, so it never drifts.

Offline fallback: show the POST body locally and flatten a two-user sample.

```python
payload = {"title": "Late delivery", "body": "Order 1013 took 52 minutes", "userId": 1}
print(json.dumps(payload))

SAMPLE_USERS = """[
{"id": 1, "name": "Leanne Graham", "address": {"city": "Gwenborough", "geo": {"lat": "-37.3159", "lng": "81.1496"}}, "company": {"name": "Romaguera-Crona"}},
{"id": 2, "name": "Ervin Howell", "address": {"city": "Wisokyburgh", "geo": {"lat": "-43.9509", "lng": "-34.4618"}}, "company": {"name": "Deckow-Crist"}}
]"""
print(pd.json_normalize(json.loads(SAMPLE_USERS)).columns.tolist())
```

Expected:
```
{"title": "Late delivery", "body": "Order 1013 took 52 minutes", "userId": 1}
['id', 'name', 'address.city', 'address.geo.lat', 'address.geo.lng', 'company.name']
```

Say: "For POST, 201 means Created and the answer carries the new id. The header and body printed from `r.request` prove what was sent: `json=` wrote the dictionary as JSON text and set the JSON content type. With `data=` the content type is a form instead, which an API expecting JSON would reject. The post we created is not stored, because this is a practice API. Now flattening: each user has an address and the address holds a `geo` dictionary, three levels. `json_normalize` makes 15 columns, so `address.geo.lat` is the latitude. The orders example has a list inside each record. Without `record_path` you get one row per order. With `record_path='items'` you get one row per dish, and `meta` carries the order id and customer name along so you can sum quantities per order. Which one is right depends on the question: one row per order, or one row per dish."

**Key point**

**Send JSON with `json=`, expect 201, and flatten with `json_normalize`, using `record_path` to decide what one row represents.**

**Room check** `(30 sec)`

> **Ask:** "An order has three dishes. After `record_path='items'`, how many rows does that order produce, and what does `meta` do?"
>
> **Answer:** Three rows, one per dish; `meta` copies chosen outer fields, such as the order id, onto each of those rows.

**Student try** `(3 min 30 sec)`

Run this after the demonstration cells. It POSTs a record, then adds a third order to `nested` with two dishes and re-runs the `record_path` flattening. Type it yourself first, then compare.

```python
r = requests.get(f"{BASE}/comments", params={"postId": 2}, timeout=10)
print(r.url, len(r.json()))
r = requests.post(f"{BASE}/posts", json={"title": "x", "body": "y", "userId": 2}, timeout=10)
print(r.status_code, r.json()["id"], status_meaning(r.status_code))
nested.append({"order_id": 1003, "customer": {"id": "C09", "name": "Ravi"},
               "items": [{"dish": "Dosa", "qty": 2}, {"dish": "Chai", "qty": 2}]})
items = pd.json_normalize(nested, record_path="items", meta=["order_id", ["customer", "name"]])
print(len(items), items.groupby("order_id")["qty"].sum().to_dict())
```

Expected:
```
https://jsonplaceholder.typicode.com/comments?postId=2 5
201 101 success
5 {1001: 3, 1002: 1, 1003: 4}
```

Success: The POST prints `201`, `101` and `success`; the `items` table has 5 rows in total and `groupby` prints one total per order, three orders in all.

---

## Break `(5 min)`

Re-entry hook: "After the break: the server will answer anyone, but that does not mean you may use the answer however you like. The rules and the ethics are part of the work."

---

## SEGMENT 3 — Terms of Service, Usage Limits and the Purpose Check `(14 min)`

> Instructor note: The Open-Meteo figures below were re-checked against the live terms page (open-meteo.com/en/terms) while preparing this script. Terms change, so still have students open the live page and confirm; reading the live page is the skill being revised, and any difference is a teaching moment, not an error. Mark the table "verify live" on screen.

**Hook-in** `(30 sec)`

"Every dataset you fetched today came with rules. Before I show them, write down from memory the three things you look for on any API terms page. Hold that thought, and keep your 429 from Segment 1 in mind: a rate limit is a rule you can break by accident."

**Concept** `(2 min)`

Analogy: A library book. You may borrow it, but there is a limit on how many, you must credit the author if you quote it, and you cannot photocopy and sell it. An API's terms of service are the library rules.

**An API's terms of service state its usage limits (how many calls), its attribution rules (how to credit the source) and its data-reuse terms (what you may do with the data); and ethical use means using data only for the purpose it was collected for.**

Why it matters: Ignoring limits gets you blocked, ignoring licence terms creates legal risk, and misusing personal data harms the people it describes.

**Implementation / Demonstration** `(8 min)` — Learning Outcomes 5 and 6

Open `https://open-meteo.com/en/terms` on screen and read the free-API section together. What the page said when this script was prepared (verify live):

| Question to ask of any API | What Open-Meteo's free API said (verify live) |
|---|---|
| Usage limits | Less than 10,000 calls per day, 5,000 per hour, 600 per minute |
| Allowed purpose | Non-commercial use only on the free API |
| Licence and attribution | CC BY 4.0 licence, which requires crediting the source |
| If you break the rules | The provider may block applications and IP addresses that misuse the service, without prior notice |

Then code that respects the limits and fetches weather with attribution:

```python
def fetch(url, params=None, retries=3, pause=1):
    for attempt in range(1, retries + 1):
        try:
            r = requests.get(url, params=params, timeout=10)
        except requests.exceptions.RequestException as e:
            print("network error:", type(e).__name__)
            return None
        if r.status_code == 200:
            return r.json()
        if r.status_code == 429:
            wait = int(r.headers.get("Retry-After", pause))
            print("rate limited, waiting", wait)
            time.sleep(wait)
            continue
        if 400 <= r.status_code < 500:
            print("client error", r.status_code, "- fix the request")
            return None
        print("server error", r.status_code, "- retry", attempt)
        time.sleep(pause)
    return None


print(fetch(f"{BASE}/posts/1")["id"], fetch(f"{BASE}/posts/9999"))
print(fetch("https://jsonplaceholder.typicode.invalid/x"))

w = fetch(
    "https://archive-api.open-meteo.com/v1/archive",
    params={"latitude": 18.52, "longitude": 73.86, "start_date": "2024-01-01",
            "end_date": "2024-01-03", "daily": "temperature_2m_max,precipitation_sum",
            "timezone": "Asia/Kolkata"},
)
print(pd.DataFrame(w["daily"]))
print(w["daily_units"])
print("Weather data: Open-Meteo.com (CC BY 4.0)")
```

Expected:
```
client error 404 - fix the request
1 None
network error: ConnectionError
None
         time  temperature_2m_max  precipitation_sum
0  2024-01-01                29.5                0.0
1  2024-01-02                30.0                0.0
2  2024-01-03                29.8                0.0
{'time': 'iso8601', 'temperature_2m_max': '°C', 'precipitation_sum': 'mm'}
Weather data: Open-Meteo.com (CC BY 4.0)
```

Live-API values that may drift: the temperatures and rainfall come from Open-Meteo's archive and may be revised by about 0.1 degrees, which is not a student error. The terms table can also change, which is why it is marked "verify live".

Offline fallback: the terms table and the 404 and network-error branches need no real data. For the weather table, paste the response:

```python
SAMPLE_W = '{"daily": {"time": ["2024-01-01", "2024-01-02"], "temperature_2m_max": [29.5, 30.0], "precipitation_sum": [0.0, 0.0]}}'
print(pd.DataFrame(json.loads(SAMPLE_W)["daily"]))
```

Expected:
```
         time  temperature_2m_max  precipitation_sum
0  2024-01-01                29.5                0.0
1  2024-01-02                30.0                0.0
```

Say: "`fetch` turns the status table into behaviour: success returns the data, 429 waits and retries honouring `Retry-After`, other 4xx stop because retrying a bad request is pointless, 5xx retries a few times. The weather call shows attribution: we print the credit the licence requires."

Now LO 6, checking a use against the collected purpose. The food-delivery orders were collected so restaurants could fulfil and deliver them:

| Proposed use | Matches the collected purpose? | Verdict |
|---|---|---|
| Average delivery time per restaurant | Yes, improves the same service | Fine, with names removed |
| Customer addresses used for another business's marketing | No, addresses were given to deliver food | Not allowed without consent |
| Selling customer-level order history to a third party | No, customers did not agree to resale | Not allowed |
| Weather joined to orders to explain delays | Yes, understands the service | Fine, credit the weather source |

Also worth knowing: keep only the fields the analysis needs, and never publish keys or personal data.

Say: "Three questions every time. What was this data collected for? Does my new use serve that purpose or a different one? If different, did the people agree, or do the law and the terms allow it?"

**Key point**

**Read the terms for limits, attribution and reuse, and use data only for the purpose it was collected for.**

**Room check** `(30 sec)`

> **Ask:** "Your script gets a 429. What should it do, and what should it not do?"
>
> **Answer:** Wait (use `Retry-After` if given) and retry slowly; do not hammer the API with immediate repeated requests.

**Student try** `(3 min)`

For each use, say fine or not fine and why: (a) plotting average delivery time per restaurant; (b) texting customers' phone numbers about another company's offer; (c) using Open-Meteo free-API data inside a paid product. Then name the three things you look for on a terms page.

Success: (a) Fine; (b) Not fine, the numbers were collected for delivery; (c) Not fine, the free API is for non-commercial use; the three things are usage limits, attribution rules and data-reuse terms.

---

## SEGMENT 4 — Common Mistakes `(6 min)`

### Mistake 1: Using the Response object as if it were the data

**Wrong:**
```python
r = requests.get(f"{BASE}/posts/1", timeout=10)
print(r["title"])
```

**Right:**
```python
print(r.json()["title"])
```

**Why it matters:** `r` is a Response object, not a dictionary, so the wrong version raises a `TypeError`.

### Mistake 2: Ignoring the status code

**Wrong:**
```python
data = requests.get(f"{BASE}/posts/9999", timeout=10).json()   # {}
print(data["title"])
```

**Right:**
```python
r = requests.get(f"{BASE}/posts/9999", timeout=10)
r.raise_for_status()
```

**Why it matters:** A 404 returns an empty body, so the wrong version fails later with a confusing `KeyError`.

### Mistake 3: Sending a form body when the API expects JSON

**Wrong:**
```python
requests.post(url, data={"title": "x"})
```

**Right:**
```python
requests.post(url, json={"title": "x"})
```

**Why it matters:** `data=` sends a form-encoded body with a different content type, and many APIs reject it.

### Mistake 4: Hammering an API in a loop

**Wrong:**
```python
for i in range(10000):
    requests.get(url)
```

**Right:**
```python
for i in range(100):
    fetch(url)
    time.sleep(0.2)
```

**Why it matters:** Ignoring usage limits earns a 429 and eventually a block.

### Mistake 5: Using data for a purpose it was not collected for

**Wrong:**
```python
# customer addresses collected for delivery, now used for third-party marketing
```

**Right:**
```python
# use only fields the analysis needs, for the stated purpose, with identifiers removed
```

**Why it matters:** It breaks people's trust and can break the law and the API's terms.

**Live room check** (run this, do not just ask it):

```python
r = requests.get(f"{BASE}/posts/9999", timeout=10)
try:
    r.raise_for_status()
except requests.HTTPError as e:
    print(type(e).__name__, e)
```

Expected:
```
HTTPError 404 Client Error: Not Found for url: https://jsonplaceholder.typicode.com/posts/9999
```

> **Ask:** "Read the message: who must change something, and should we retry the same request?"
>
> **Answer:** The client must change the request (fix the id or URL); retrying the same request fails again.

---

## SEGMENT 5 — Session Recap `(5 min)`

| Learning Outcome | What to Remember |
|---|---|
| Call a public REST endpoint from Python and inspect the response | `requests.get(url, timeout=10)`, then check `.status_code`, `.headers` and `.json()`. |
| Construct a request with query parameters that filter the data returned | Pass `params={...}` and confirm the printed `r.url`. |
| Interpret an HTTP status code to state whether the client or the server must change | 2xx success; 4xx the client must change the request; 5xx the server has the problem. |
| Transform a list of nested JSON records into flat rows ready for analysis | `pd.json_normalize`, with `record_path` and `meta` to choose one row per record or per inner item. |
| Identify the usage limits, attribution rules and data-reuse terms in an API's terms of service | Read the terms for call limits, attribution such as CC BY 4.0, and allowed purposes such as non-commercial only. |
| Validate a proposed use of data against the purpose it was collected for | Ask what it was collected for, whether the new use serves that purpose, and whether people agreed. |

Also worth remembering: POST with `json=` is used again in 15.1 to send a question to a language model.

Quick fire (2 min, cold-call): "What does 404 mean and who must change? What does `json=` do in a POST? What does `record_path` choose? Which three things do you look for on a terms page?"

**Path forward:**
Snack App: Ingest, Clean, Explore — This closes Module 1 with one small app that joins every step so far: ingest data from an API or CSV, clean it, explore it, and share it on GitHub, handling a failed API call with the try/except from 3.1.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- This is a revision session: start each segment by making students write from memory before you reveal the code. The hook-ins are written for that.
- The break sits at the 30-minute mark because Segments 1 and 2 end exactly there; no segment is split.
- If the internet is slow or blocked, use the offline fallback blocks and say so; the structures are identical to live responses. Run the Segment 1 demonstration block first so `status_meaning` exists for its fallback.
- The Open-Meteo terms were re-read on the live page when this script was prepared and matched the table. Ask students to compare them with the live page again; that comparison is the LO 5 skill.
- Keep `status_meaning` visible; students refer back to it.
- Segment 2 is the densest. If the room is slow on POST, spend the time on `json_normalize`, because flattening is what Snack App needs most.

### Materials Checklist

- [ ] Python 3.10+ and a notebook
- [ ] `pip install requests pandas`
- [ ] Internet access to `jsonplaceholder.typicode.com`, `archive-api.open-meteo.com` and `open-meteo.com/en/terms`
- [ ] No API key needed for either service
- [ ] The three offline JSON sample blocks copied into a file students can open
- [ ] The setup cell pasted into the shared notebook before the session
- [ ] The terms table and the purpose table ready to paste into chat

### Timing Contingencies

- Running short (cut in this order): the `/todos` example, the `data=` comparison, the user-table printout in Segment 2, the weather call in Segment 3 (keep the `fetch` function and the attribution line).
- Running ahead: fetch a week of weather and join it to a small table of daily orders on the date; or ask students to write a `fetch` that also honours a maximum number of calls.
- If Segment 2 overruns, give the Segment 3 purpose table as a handout and run only the three-question check.
- Never cut the terms page or the purpose check: they are LOs 5 and 6.

### Answer Key

- S1 Student try: `r = requests.get(f"{BASE}/comments", params={"postId": 2}, timeout=10); print(r.url, len(r.json()))` prints the URL and `5`.
- S2 Student try: the POST prints `201 101 success`; after appending order 1003 with two items, the items table has 5 rows and `groupby` gives `{1001: 3, 1002: 1, 1003: 4}` with the sample dishes.
- S3 Student try: (a) fine; (b) not fine, purpose mismatch and no consent; (c) not fine, free API is non-commercial; three things: usage limits, attribution rules, data-reuse terms.
- Room checks: S1 dict then list, and the server for 503; S2 three rows, `meta` copies outer fields; S3 wait and retry slowly, never hammer; Mistakes live check: the client changes the request, do not retry unchanged.

### Glossary

- **API:** Rules that let one program request data or actions from another.
- **REST:** A common API style where each resource has its own URL and HTTP methods describe actions.
- **GET / POST:** Read data, and send data to be created.
- **Status code:** A three-digit result: 2xx success, 4xx client error, 5xx server error.
- **Query parameter:** A `key=value` filter added to a URL after `?`.
- **JSON body:** Data sent with a request, written as JSON text.
- **Flattening:** Turning nested records into one row per record with one column per field.
- **Rate limit:** The maximum number of requests allowed in a period.
- **Attribution / licence:** The rule to credit a source and the terms under which data may be reused.
- **Purpose limitation:** The principle that data is used only for the purpose it was collected for.

### Quiz (10 questions)

1. Which method of a Response object gives the parsed JSON body? (Answer: `.json()`.)
2. How does `params={"postId": 1}` appear in the URL? (Answer: `?postId=1`; check `r.url`.)
3. A request returns 404. Who must change something? (Answer: the client.)
4. A request returns 503. Who has the problem, and what should you do? (Answer: the server; wait and retry or report.)
5. What does a 429 mean? (Answer: too many requests; the client must slow down.)
6. What status code usually follows a successful POST that creates something? (Answer: 201.)
7. What is the difference between `json=` and `data=` in `requests.post`? (Answer: `json=` sends a JSON body with the JSON content type; `data=` sends a form-encoded body.)
8. What column name does `json_normalize` give the city inside `address`? (Answer: `address.city`.)
9. Which argument makes an inner list become one row per item? (Answer: `record_path`.)
10. Name the three things to find in an API's terms of service, and give an example of a use that fails the purpose test. (Answer: usage limits, attribution rules, data-reuse terms; for example using delivery addresses for another company's marketing.)
