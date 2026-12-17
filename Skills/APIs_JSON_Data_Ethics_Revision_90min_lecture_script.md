# Instructor Reference: Session 7.2 — APIs, JSON & Data Ethics (Revision Session, 90-minute version)

Duration: 80 min teaching + 2 × 5-min breaks = 90 min
Domain: Mixed (coding with a conceptual ethics component) | Tools: Python 3, `requests`, pandas, JSONPlaceholder (practice API), Open-Meteo (real weather API) | Prior: EDA Checklist in Practice | Next: Snack App: Ingest, Clean, Explore | Visual load: Medium
Program: IITP-AIML-TE-IV-2609 | Date: 19 November 2026 | Room: Virtual | Session type: Revision session

**Goal:** Revise, by doing, how to call a web API from Python, read the response, flatten nested JSON into rows, and judge whether a proposed use of data is allowed by the API's rules and by the purpose the data was collected for.

**Student profile:** Has already met requests, JSON and API terms in the main session, but is rusty and has not yet used them without a worked example in front of them.

**Key outcome:** By the end, every student has re-run a GET with query parameters, a POST with a JSON body, a status-code decision, a `json_normalize` flattening, and a terms-and-purpose check, each from a blank cell.

| Block | Minutes |
|---|---|
| Segment 1 — Recall: the GET request and query parameters | 15 |
| Segment 2 — Status codes and POST with a JSON body | 16 |
| Break 1 (at about 31 min) | 5 |
| Segment 3 — Nested JSON into flat rows | 18 |
| Break 2 (at about 54 min) | 5 |
| Segment 4 — Terms of service and data ethics | 17 |
| Segment 5 — Common Mistakes | 8 |
| Segment 6 — Session Recap | 6 |
| **Total** | **90** |

Pacing: this is a revision session, so each concept gets a 2-minute refresher and most of the time goes to doing. Students are expected to have seen all of this once; if a concept is genuinely new to someone, point them to the 120-minute main-session notes and keep moving.

**Setup:** `pip install requests pandas`, and check internet access to `jsonplaceholder.typicode.com`, `archive-api.open-meteo.com` and `open-meteo.com/en/terms`. JSONPlaceholder is a free fake API for practice: it accepts POST, PUT and DELETE and replies correctly but stores nothing. Open-Meteo is a real weather API that needs no key. Paste this at the top of the notebook:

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

## SEGMENT 1 — Recall: The GET Request and Query Parameters `(15 min)`

> Instructor note: `json.load` and nested dictionaries came from 3.1, and the EDA checklist from 7.1. Name them; do not reteach. Today the JSON arrives over the network instead of from a file.

**Hook-in** `(30 sec)`

"Last time you pulled data from a web service instead of a file. Before I show anything, type this into a blank cell from memory: the one line that fetches post number 1. Two minutes, then we compare."

**Concept** `(2 min)`

Analogy: A restaurant. You (the client) give the order to the waiter, who carries it to the kitchen (the server) and brings back a dish or an apology. The API is the menu and the ordering rules. Query parameters are the notes on the order: "no onions, extra spicy".

**A web API lets a client request data from a server with an HTTP method and a URL, and the server replies with a status code and a body, usually JSON; query parameters are `key=value` filters after `?` that make the server filter before it replies.**

Why it matters: Filtering on the server means you download 5 comments instead of 500, and every later API call, including language models in 15.1, follows this same request and response pattern.

**Visual** `(visual only, no extra time)`

```mermaid
sequenceDiagram
    participant C as Client (your Python)
    participant S as Server (the API)
    C->>S: GET /comments?postId=1
    S-->>C: 200 OK + JSON list of 5 comments
```

> **Say while pointing:** "The solid arrow is my request with the filter after the question mark, the dashed arrow is the server's answer, and nothing happens until I send the first one."

**Implementation / Demonstration** `(7 min)` — Learning Outcomes 1 and 2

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

r = requests.get(f"{BASE}/posts", params={"userId": 3, "_limit": 2}, timeout=10)
print(r.url, [p["id"] for p in r.json()])
```

Expected:
```
200 True application/json; charset=utf-8
sunt aut facere repellat provident occaecati excepturi optio reprehenderit
<class 'dict'> ['userId', 'id', 'title', 'body']
https://jsonplaceholder.typicode.com/comments?postId=1
5 Eliseo@gardner.biz
https://jsonplaceholder.typicode.com/todos?userId=1&completed=true 11
https://jsonplaceholder.typicode.com/posts?userId=3&_limit=2 [21, 22]
```

Live-API values that may drift: JSONPlaceholder is a fixed practice dataset, so these are stable, but if the service is edited the counts (5 and 11) and ids (21, 22) could change. Treat the shape as the lesson, not the numbers.

Offline fallback: if there is no internet, paste a saved response and run the same inspection on it.

```python
SAMPLE_POST = '{"userId": 1, "id": 1, "title": "sunt aut facere repellat provident occaecati excepturi optio reprehenderit", "body": "quia et suscipit"}'
post = json.loads(SAMPLE_POST)
print(type(post), list(post.keys()))
print(post["title"])
```

Expected:
```
<class 'dict'> ['userId', 'id', 'title', 'body']
sunt aut facere repellat provident occaecati excepturi optio reprehenderit
```

Say: "`requests.get` returns a Response object. Inspect three things: the status code (200 means success), the headers (the content type says JSON), and the body, which `.json()` parses into a dictionary, exactly what `json.load` gave you from a file. Always pass `timeout`, or the program can hang forever. For the filter, `params={'postId': 1}` becomes `?postId=1`; the printed `r.url` is your proof. Two parameters are joined with `&`. The `_limit` parameter is specific to this practice API: parameter names are defined by each API's documentation, not by Python."

**Key point**

**An API call is a method plus a URL; check the status, then parse the body with `.json()`, and put filters in `params` and confirm them in `r.url`.**

**Room check** `(30 sec)`

> **Ask:** "What type does `r.json()` return for `/posts/1`, and what does it return for `/comments?postId=1`?"
>
> **Answer:** A dictionary for the single post, and a list of dictionaries for the comments.

**Student try** `(3 min)`

Write from a blank cell: request the comments for `postId=2` using `params`, then print the URL and how many comments came back.

Success: Prints a URL ending `comments?postId=2` and `5`.

---

## SEGMENT 2 — Status Codes and POST with a JSON Body `(16 min)`

**Hook-in** `(30 sec)`

"Your request from Segment 1 worked. What happens when it does not? And what if, instead of asking for data, you want to hand data over? Both questions are answered by the response, and we will answer them with a status code each time."

**Concept** `(2 min)`

Analogy: The post office. Reading the notice board is GET; dropping a letter in the box is POST, and the receipt number is the status. A stamped "delivered" means success, "wrong address" is your mistake, and "sorting office on fire" is theirs.

**The first digit of a status code says who must act: 2xx success, 4xx the client must change the request, 5xx the server has the problem; and `requests.post(url, json=payload)` sends a Python dictionary as a JSON body, usually answered with 201 Created.**

Why it matters: The digit tells you whether to fix your code or wait and retry, and the same `json=` call is how you will send a question to a language model in 15.1.

**Implementation / Demonstration** `(8 min)` — Learning Outcome 3, plus POST

```python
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
print({c: status_meaning(c) for c in (401, 403, 429, 500, 503)})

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

r = requests.get(f"{BASE}/posts/101", timeout=10)
print(r.status_code)
```

Expected:
```
/posts/1 200 OK -> success
/posts/9999 404 Not Found -> client must change the request
/nope 404 Not Found -> client must change the request
{401: 'client must change the request', 403: 'client must change the request', 429: 'client must change the request', 500: 'server must fix: retry later or report', 503: 'server must fix: retry later or report'}
201 {'title': 'Late delivery', 'body': 'Order 1013 took 52 minutes', 'userId': 1, 'id': 101}
application/json
b'{"title": "Late delivery", "body": "Order 1013 took 52 minutes", "userId": 1}'
201 application/x-www-form-urlencoded
404
```

Live-API values that may drift: the new `id` (101) is the next number after the 100 seeded posts; it is stable for this practice API. Real APIs give back different ids.

Offline fallback: the status function needs no network. For POST, show the body locally:

```python
payload = {"title": "Late delivery", "body": "Order 1013 took 52 minutes", "userId": 1}
print(json.dumps(payload))
print(status_meaning(201), "|", status_meaning(404), "|", status_meaning(503))
```

Expected:
```
{"title": "Late delivery", "body": "Order 1013 took 52 minutes", "userId": 1}
success | client must change the request | server must fix: retry later or report
```

Say: "Three requests, three answers: 200 for a real post, 404 for an id that does not exist, 404 for a path that does not exist. Both 404s mean the client must change the request. 401 means you are not logged in, 403 means you are not allowed, 429 means you sent too many requests: all client problems. 500 and 503 are the server's: wait and retry, or report. For POST, 201 means Created and the answer carries the new id. The header and body printed from `r.request` prove what was sent: `json=` wrote the dictionary as JSON text and set the JSON content type. With `data=` the content type is a form instead, which an API expecting JSON would reject. Finally, the post we created is not there on a later GET, because this is a practice API that stores nothing."

**Key point**

**4xx means change your request, 5xx means the server must fix it, and `json=` is how you send a JSON body.**

**Room check** `(30 sec)`

> **Ask:** "You POST a record and the answer is 201. Then you get a 503 on the next call. Who must change something in each case?"
>
> **Answer:** Nobody for 201 (it worked); for 503 the server has the problem, so wait and retry or report it.

**Student try** `(3 min)`

POST `{"title": "x", "body": "y", "userId": 2}` to `/posts`, then print the status code, the new id, and `status_meaning` of the status code.

Success: Prints `201`, `101`, and `success`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: the server sends us nested JSON, a user with an address with a location inside it. Analysis tools need flat rows, so that is the next skill to revise."

---

## SEGMENT 3 — Nested JSON into Flat Rows `(18 min)`

**Hook-in** `(30 sec)`

"Before the break we fetched dictionaries and lists. Now take one user from `/users`: it has an address, and the address has a `geo` dictionary inside it. Try printing the city and the latitude with indexing and tell me how many square brackets you needed."

**Concept** `(2 min)`

Analogy: Nested folders versus a spreadsheet. JSON puts a folder inside a folder; a table has one row of column headings. Flattening unpacks every inner folder into its own column.

**Flattening nested JSON means turning each record into one row with a column for every inner field; `pd.json_normalize` does this and names inner columns with dots such as `address.city`, and `record_path` lets a list inside each record become one row per inner item.**

Why it matters: pandas, SQL and charts all need flat tables, and choosing what one row means is the grain question from the EDA session.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Order 1001 (nested)"] --> B["customer: id, name"]
    A --> C["items: list of dishes"]
    C --> D["Row: Biryani, 2"]
    C --> E["Row: Raita, 1"]
```

> **Say while pointing:** "The order on the left is one record; the items list on the right fans out into one row per dish, and the customer fields travel along."

**Implementation / Demonstration** `(9 min)` — Learning Outcome 4

```python
users = requests.get(f"{BASE}/users", timeout=10).json()
print(len(users), list(users[0].keys()))
print(users[0]["address"]["geo"], users[0]["company"]["name"])

flat = pd.json_normalize(users)
print(flat.shape)
print(flat.columns.tolist())
print(flat[["id", "name", "address.city", "company.name"]].head(3))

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
10 ['id', 'name', 'username', 'email', 'address', 'phone', 'website', 'company']
{'lat': '-37.3159', 'lng': '81.1496'} Romaguera-Crona
(10, 15)
['id', 'name', 'username', 'email', 'phone', 'website', 'address.street', 'address.suite', 'address.city', 'address.zipcode', 'address.geo.lat', 'address.geo.lng', 'company.name', 'company.catchPhrase', 'company.bs']
   id              name   address.city        company.name
0   1     Leanne Graham    Gwenborough     Romaguera-Crona
1   2      Ervin Howell    Wisokyburgh        Deckow-Crist
2   3  Clementine Bauch  McKenziehaven  Romaguera-Jacobson
   order_id customer.id customer.name
0      1001          C01          Asha
1      1002          C05          Sana
      dish  qty order_id customer.name
0  Biryani    2     1001          Asha
1    Raita    1     1001          Asha
2    Pizza    1     1002          Sana
{1001: 3, 1002: 1}
```

Live-API values that may drift: only the first block (users) is fetched live and is a fixed practice dataset. The orders example is typed in, so it never drifts.

Offline fallback: paste a two-user sample and flatten it.

```python
SAMPLE_USERS = """[
{"id": 1, "name": "Leanne Graham", "address": {"city": "Gwenborough", "geo": {"lat": "-37.3159", "lng": "81.1496"}}, "company": {"name": "Romaguera-Crona"}},
{"id": 2, "name": "Ervin Howell", "address": {"city": "Wisokyburgh", "geo": {"lat": "-43.9509", "lng": "-34.4618"}}, "company": {"name": "Deckow-Crist"}}
]"""
print(pd.json_normalize(json.loads(SAMPLE_USERS)).columns.tolist())
```

Expected:
```
['id', 'name', 'address.city', 'address.geo.lat', 'address.geo.lng', 'company.name']
```

Say: "Each user is a dictionary with an address and a company inside it, and the address holds a geo dictionary: three levels. `json_normalize` makes 15 columns and names inner fields with dots, so `address.geo.lat` is the latitude. The orders example has a list inside each record. Without `record_path` you get one row per order. With `record_path='items'` you get one row per dish, and `meta` carries the order id and customer name along so you can sum quantities per order. Which one is right depends on the question: one row per order, or one row per dish."

**Key point**

**Flatten with `json_normalize`, and use `record_path` to decide what one row represents.**

**Room check** `(30 sec)`

> **Ask:** "An order has three dishes. After `record_path='items'`, how many rows does that order produce, and what does `meta` do?"
>
> **Answer:** Three rows, one per dish; `meta` copies chosen outer fields, such as the order id, onto each of those rows.

**Student try** `(4 min)`

Add a third order to `nested` with two dishes (any names), re-run the `record_path` flattening, and print the total quantity per order.

Success: The `items` table has 5 rows in total and `groupby` prints one total per order, three orders in all.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the server will answer anyone, but that does not mean you may use the answer however you like. The rules and the ethics are part of the work."

---

## SEGMENT 4 — Terms of Service and Data Ethics `(17 min)`

> Instructor note: The Open-Meteo figures below are the ones recorded in the main-session notes. Terms change, so have students open the live page and confirm; reading the live page is the skill being revised, and any difference is a teaching moment, not an error.

**Hook-in** `(30 sec)`

"Every dataset you have fetched today came with rules. Before I show them, write down from memory the three things you look for on any API terms page. Hold that thought."

**Concept** `(2 min)`

Analogy: A library book. You may borrow it, but there is a limit on how many, you must credit the author if you quote it, and you cannot photocopy and sell it. An API's terms of service are the library rules.

**An API's terms of service state its usage limits (how many calls), its attribution rules (how to credit the source) and its data-reuse terms (what you may do with the data); and ethical use means using data only for the purpose it was collected for.**

Why it matters: Ignoring limits gets you blocked, ignoring licence terms creates legal risk, and misusing personal data harms the people it describes.

**Implementation / Demonstration** `(9 min)` — Learning Outcomes 5 and 6

Open `https://open-meteo.com/en/terms` on screen and read the free-API section together. Recorded in the main-session notes, in summary (mark as "verify live"):

| Question to ask of any API | What Open-Meteo's free API said when last recorded |
|---|---|
| Usage limits | Under 10,000 calls per day, 5,000 per hour, 600 per minute |
| Allowed purpose | Non-commercial use only on the free tier |
| Licence and attribution | CC BY 4.0, which requires crediting the source |
| If you break the rules | The provider may block the application |

Then code that respects the limits, and fetches weather with attribution:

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

r = requests.get(f"{BASE}/posts/1", timeout=10)
print([h for h in r.headers if "ratelimit" in h.lower() or "retry" in h.lower()])

w = requests.get(
    "https://archive-api.open-meteo.com/v1/archive",
    params={"latitude": 18.52, "longitude": 73.86, "start_date": "2024-01-01",
            "end_date": "2024-01-03", "daily": "temperature_2m_max,precipitation_sum",
            "timezone": "Asia/Kolkata"},
    timeout=20,
).json()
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
['x-ratelimit-limit', 'x-ratelimit-remaining', 'x-ratelimit-reset']
         time  temperature_2m_max  precipitation_sum
0  2024-01-01                29.5                0.0
1  2024-01-02                30.0                0.0
2  2024-01-03                29.8                0.0
{'time': 'iso8601', 'temperature_2m_max': '°C', 'precipitation_sum': 'mm'}
Weather data: Open-Meteo.com (CC BY 4.0)
```

Live-API values that may drift: the temperatures and rainfall come from Open-Meteo's archive and may be revised by about 0.1 degrees, which is not a student error. The terms table can also change. The `x-ratelimit` header names depend on JSONPlaceholder's hosting and may differ or be absent.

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

Say: "Three questions every time. What was this data collected for? Does my new use serve that purpose or a different one? If different, did the people agree, or do the law and the terms allow it? Keep only the fields the analysis needs, and never publish keys or personal data."

**Key point**

**Read the terms for limits, attribution and reuse, and use data only for the purpose it was collected for.**

**Room check** `(30 sec)`

> **Ask:** "Your script gets a 429. What should it do, and what should it not do?"
>
> **Answer:** Wait (use `Retry-After` if given) and retry slowly; do not hammer the API with immediate repeated requests.

**Student try** `(4 min)`

For each use, say fine or not fine and why: (a) plotting average delivery time per restaurant; (b) texting customers' phone numbers about another company's offer; (c) using Open-Meteo free-tier data inside a paid product. Then name the three things you look for on a terms page.

Success: (a) Fine; (b) Not fine, the numbers were collected for delivery; (c) Not fine, the free tier is non-commercial; the three things are usage limits, attribution rules and data-reuse terms.

---

## SEGMENT 5 — Common Mistakes `(8 min)`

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

## SEGMENT 6 — Session Recap `(6 min)`

| Learning Outcome | What to Remember |
|---|---|
| Call a public REST endpoint from Python and inspect the response | `requests.get(url, timeout=10)`, then check `.status_code`, `.headers` and `.json()`. |
| Construct a request with query parameters that filter the data returned | Pass `params={...}` and confirm the printed `r.url`. |
| Interpret an HTTP status code to state whether the client or the server must change | 2xx success; 4xx the client must change the request; 5xx the server has the problem. |
| Transform a list of nested JSON records into flat rows ready for analysis | `pd.json_normalize`, with `record_path` and `meta` to choose one row per record or per inner item. |
| Identify the usage limits, attribution rules and data-reuse terms in an API's terms of service | Read the terms for call limits, attribution such as CC BY 4.0, and allowed purposes such as non-commercial only. |
| Validate a proposed use of data against the purpose it was collected for | Ask what it was collected for, whether the new use serves that purpose, and whether people agreed. |

Quick fire (2 min, cold-call): "What does 404 mean and who must change? What does `json=` do in a POST? What does `record_path` choose? Which three things do you look for on a terms page?"

**Path forward:**
Snack App: Ingest, Clean, Explore — This closes Module 1 with one small app that joins every step so far: ingest data from an API or CSV, clean it, explore it, and share it on GitHub, handling a failed API call with the try/except from 3.1.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- This is a revision session: start each segment by making students write from memory before you reveal the code. The hook-ins are written for that.
- Break 2 falls at about 54 minutes rather than 60 because Segment 3 is the last segment boundary before the ethics block; moving it would split a segment.
- If the internet is slow or blocked, use the offline fallback blocks and say so; the structures are identical to live responses.
- The Open-Meteo terms were recorded earlier and not re-checked for this script. Ask students to compare them with the live page; that comparison is the LO 5 skill.
- Keep `status_meaning` visible; students refer back to it.

### Materials Checklist

- [ ] Python 3.10+ and a notebook
- [ ] `pip install requests pandas`
- [ ] Internet access to `jsonplaceholder.typicode.com`, `archive-api.open-meteo.com` and `open-meteo.com/en/terms`
- [ ] No API key needed for either service
- [ ] The three offline JSON sample blocks copied into a file students can open
- [ ] The setup cell pasted into the shared notebook before the session

### Timing Contingencies

- Running short (cut in this order): the `_limit` example, the second student task in Segment 3, the rate-limit header check, the `data=` comparison.
- Running ahead: fetch a week of weather and join it to a small table of daily orders on the date; or ask students to write a `fetch` that also honours a maximum number of calls.
- If Segment 3 overruns, give the Segment 4 table as a handout and run only the three-question check.

### Answer Key

- S1 Student try: `r = requests.get(f"{BASE}/comments", params={"postId": 2}, timeout=10); print(r.url, len(r.json()))`.
- S2 Student try: `r = requests.post(f"{BASE}/posts", json={"title": "x", "body": "y", "userId": 2}, timeout=10); print(r.status_code, r.json()["id"], status_meaning(r.status_code))` prints `201 101 success`.
- S3 Student try: append a dictionary with `order_id` 1003, a `customer`, and two items to `nested`; the items table then has 5 rows and `groupby` gives totals for three orders.
- S4 Student try: (a) fine; (b) not fine, purpose mismatch and no consent; (c) not fine, free tier is non-commercial; three things: usage limits, attribution rules, data-reuse terms.
- Room checks: S1 dict then list; S2 nobody for 201, the server for 503; S3 three rows, `meta` copies outer fields; S4 wait and retry slowly, never hammer; Mistakes live check: the client changes the request, do not retry unchanged.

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

1. Which attribute of a Response object gives the parsed JSON body? (Answer: `.json()`.)
2. How does `params={"postId": 1}` appear in the URL? (Answer: `?postId=1`; check `r.url`.)
3. A request returns 404. Who must change something? (Answer: the client.)
4. A request returns 503. Who has the problem, and what should you do? (Answer: the server; wait and retry or report.)
5. What does a 429 mean? (Answer: too many requests; the client must slow down.)
6. What status code usually follows a successful POST that creates something? (Answer: 201.)
7. What is the difference between `json=` and `data=` in `requests.post`? (Answer: `json=` sends a JSON body with the JSON content type; `data=` sends a form-encoded body.)
8. What column name does `json_normalize` give the city inside `address`? (Answer: `address.city`.)
9. Which argument makes an inner list become one row per item? (Answer: `record_path`.)
10. Name the three things to find in an API's terms of service, and give an example of a use that fails the purpose test. (Answer: usage limits, attribution rules, data-reuse terms; for example using delivery addresses for another company's marketing.)
