# Instructor Reference: Session 7.2 — APIs, JSON & Data Ethics

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Mixed (coding with a conceptual ethics component) | Tools: Python 3, `requests`, pandas, JSONPlaceholder (practice API), Open-Meteo (real weather API) | Prior: EDA Checklist in Practice | Next: Snack App: Ingest, Clean, Explore | Visual load: Medium

**Goal:** Get students to call a web API from Python, read the response, flatten nested JSON into rows, and judge whether a proposed use of data is allowed by the API's rules and by the purpose the data was collected for.

**Student profile:** Has loaded data from CSV and JSON files and profiled it, and has used dictionaries and lists for nested JSON in 3.1, but has never fetched data over the network.

**Key outcome:** By the end, every student can send a GET request with query parameters, send a POST request with a JSON body, interpret a status code, turn nested JSON into a flat DataFrame, and state an API's usage limits, attribution rules, and reuse terms.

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

**Setup:** Install the libraries (`pip install requests pandas`) and check internet access to `jsonplaceholder.typicode.com` and `archive-api.open-meteo.com`. JSONPlaceholder is a free fake API for practice: it accepts POST, PUT, and DELETE requests and answers correctly but does not store anything. Open-Meteo is a real weather API that needs no key; historical values may be revised slightly, so small differences of 0.1 degrees are not student errors. Paste this at the top of the notebook:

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

## SEGMENT 1 — How a Web API Call Works: The First GET `(18 min)`

> Instructor note: `json.load` and nested dictionaries came from 3.1, and the EDA checklist from 7.1. Name them; today the JSON arrives over the network instead of from a file.

**Hook-in** `(30 sec)`

"So far every dataset was a file sitting on your laptop. Ratings, weather, and prices change every day, so that kind of fresh data comes from an API, and the answer arrives as the same JSON you already know how to read."

**Concept** `(4 min)`

Analogy: A restaurant. You (the client) tell the waiter what you want, the waiter carries the order to the kitchen (the server), and brings back a dish, or an apology. An API is the menu and the ordering rules: it says what you can ask for and in what form.

**A web API lets a client program request data from a server with an HTTP request made of a method and a URL, and the server returns a response with a status code and a body, usually JSON.**

Why it matters: APIs are how almost every modern service shares data, and later in the course you will call language models through this same request and response pattern.

**Visual** `(visual only, no extra time)`

```mermaid
sequenceDiagram
    participant C as Client (your Python)
    participant S as Server (the API)
    C->>S: Request: GET /posts/1
    S-->>C: Response: 200 OK + JSON body
```

> **Say while pointing:** "The solid arrow is my request, the dashed arrow is the server's answer, and nothing happens until I send the first one."

**Implementation / Demonstration** `(8 min)`

```python
r = requests.get(f"{BASE}/posts/1", timeout=10)
print(r.status_code, r.ok, r.headers["Content-Type"])
print(r.json()["title"])
print(type(r.json()))
print(r.url, r.request.method)
print(list(r.json().keys()))
```

Expected:
```
200 True application/json; charset=utf-8
sunt aut facere repellat provident occaecati excepturi optio reprehenderit
<class 'dict'>
https://jsonplaceholder.typicode.com/posts/1 GET
['userId', 'id', 'title', 'body']
```

Say: "`requests.get` sends the request and returns a Response object. Three things to inspect: the status code (200 means success), the headers (the content type is JSON), and the body, which `.json()` parses into a Python dictionary, exactly what `json.load` gave you from a file. Always pass `timeout`, so the program does not hang forever if the server does not answer."

**Key point**

**An API call is a request with a method and a URL, and the response has a status code, headers, and a JSON body.**

**Room check** `(30 sec)`

> **Ask:** "What does `r.json()` return for `/posts/1`, and how do you get the title?"
>
> **Answer:** A dictionary, and `r.json()["title"]`.

**Student try** `(3 min)`

Request `https://jsonplaceholder.typicode.com/users/1` and print the status code and the user's name.

Success: Prints `200` and `Leanne Graham`.

---

## SEGMENT 2 — Query Parameters and Status Codes `(18 min)`

**Hook-in** `(30 sec)`

"Asking for one post is easy. But how do I ask for only the comments on post 1, without downloading all 500? That is what query parameters are for, and the status code tells us whether it worked."

**Concept** `(4 min)`

Analogy: A shop shelf with a note on the parcel. The street address says which shelf (the path), and the sticky note says which items from that shelf you want (the parameters). The answer slip tells you whether the shop could help: 2xx yes, 4xx you asked wrongly, 5xx the shop has a problem.

**Query parameters are `key=value` filters added after `?` in the URL (passed in Python as a `params` dictionary), and the status code's first digit tells you who must act: 2xx success, 4xx the client must change the request, 5xx the server has the problem.**

Why it matters: Parameters let the server filter before sending, and the status code decides whether to trust, fix, or retry.

**Implementation / Demonstration** `(8 min)`

```python
r = requests.get(f"{BASE}/comments", params={"postId": 1}, timeout=10)
print(r.url)
print(len(r.json()))
print(r.json()[0]["email"])

r = requests.get(f"{BASE}/todos", params={"userId": 1, "completed": "true"}, timeout=10)
print(r.url, len(r.json()))

for url in [f"{BASE}/posts/1", f"{BASE}/posts/9999", f"{BASE}/nope"]:
    r = requests.get(url, timeout=10)
    print(r.status_code, r.reason)


def status_meaning(c):
    if 200 <= c < 300:
        return "success"
    if 300 <= c < 400:
        return "redirect"
    if 400 <= c < 500:
        return "client must change the request"
    return "server problem: retry later or report"


print([(c, status_meaning(c)) for c in (200, 201, 301, 400, 401, 403, 404, 429, 500, 503)])
```

Expected:
```
https://jsonplaceholder.typicode.com/comments?postId=1
5
Eliseo@gardner.biz
https://jsonplaceholder.typicode.com/todos?userId=1&completed=true 11
200 OK
404 Not Found
404 Not Found
[(200, 'success'), (201, 'success'), (301, 'redirect'), (400, 'client must change the request'), (401, 'client must change the request'), (403, 'client must change the request'), (404, 'client must change the request'), (429, 'client must change the request'), (500, 'server problem: retry later or report'), (503, 'server problem: retry later or report')]
```

Say: "`params={'postId': 1}` is turned into `?postId=1` for us: the printed URL proves it. The server returned 5 comments, not all 500. Two parameters are joined with `&`. Next, three requests give three statuses: 200 for a real post, 404 for a post that does not exist, and 404 for a path that does not exist: both are 'client must change the request'. The `status_meaning` function uses the first digit. In practice, 401 means you are not logged in or your key is missing, 403 means you are not allowed, and 429 means you made too many requests and must slow down: that is the client's problem to fix, not the server's. 500 and 503 mean the server is failing, so the right action is to wait and retry, or report it."

**Key point**

**Use `params` to filter on the server, and read the first digit of the status code: 4xx means change your request, 5xx means retry later.**

**Room check** `(30 sec)`

> **Ask:** "You get a 429. Who must change what?"
>
> **Answer:** The client: it sent too many requests and must slow down or wait.

**Student try** `(3 min)`

Request the comments for `postId=2` using `params`, and print the URL and the number of comments.

Success: Prints a URL ending `comments?postId=2` and `5`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: so far we only read data. APIs also let you send data, and the body of that request is JSON."

---

## SEGMENT 3 — POST with a JSON Body `(18 min)`

**Hook-in** `(30 sec)`

"GET is 'give me data'. POST is 'here is some data, please store it'. In 15.1 you will POST a question to a model, so get the shape of it right now."

**Concept** `(4 min)`

Analogy: Posting a letter versus reading a notice board. GET reads the board. POST drops a letter in the box: the letter's contents are the body, and the post office stamps it with a receipt number if it was accepted.

**A POST request sends a body to the server, and `requests.post(url, json=payload)` converts a Python dictionary to JSON, sets the `Content-Type: application/json` header, and returns a response, usually with status 201 when something was created.**

Why it matters: Creating records, submitting forms, and calling language models all use POST with a JSON body.

**Implementation / Demonstration** `(8 min)`

```python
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

r = requests.put(f"{BASE}/posts/1", json={"id": 1, "title": "updated", "body": "b", "userId": 1}, timeout=10)
print(r.status_code, r.json()["title"])

r = requests.delete(f"{BASE}/posts/1", timeout=10)
print(r.status_code, r.json())

payload = {"order_id": 1013, "amount": 1100}
print(json.dumps(payload))
```

Expected:
```
201 {'title': 'Late delivery', 'body': 'Order 1013 took 52 minutes', 'userId': 1, 'id': 101}
application/json
b'{"title": "Late delivery", "body": "Order 1013 took 52 minutes", "userId": 1}'
201 application/x-www-form-urlencoded
200 updated
200 {}
{"order_id": 1013, "amount": 1100}
```

Say: "Status 201 means 'Created', and the server's answer includes the new `id`, 101. We can verify what was sent: the header says `application/json` and the body is the dictionary written as JSON text. Compare with `data=` instead of `json=`: that sends a form-encoded body and a different content type, so APIs that expect JSON would reject it. This is why modern APIs, including language model APIs, are called with `json=`. PUT replaces an existing record and DELETE removes one. Remember this is a practice API: nothing is really stored, so a later GET will not show the new post."

**Key point**

**Use `requests.post(url, json=payload)` to send a JSON body; 201 means created.**

**Room check** `(30 sec)`

> **Ask:** "What is the difference between `json=payload` and `data=payload` in `requests.post`?"
>
> **Answer:** `json=` sends a JSON body with the JSON content type; `data=` sends a form-encoded body.

**Student try** `(3 min)`

POST `{"title": "x", "body": "y", "userId": 2}` to `/posts` and print the status code and the new id.

Success: Prints `201` and `101`.

---

## SEGMENT 4 — Turning Nested JSON into Rows `(18 min)`

**Hook-in** `(30 sec)`

"API responses nest: a user has an address, and the address has a location. An analysis needs flat rows, one per record, one column per fact."

**Concept** `(4 min)`

Analogy: Nested folders versus a spreadsheet. JSON puts a folder inside a folder, while a table has all the labels in one row of column headings. Flattening is unpacking every inner folder into its own column.

**Flattening nested JSON means turning each record into one row with a column for every inner field, and `pd.json_normalize` does this automatically, naming inner columns with dots such as `address.city`.**

Why it matters: Analysis tools such as pandas, SQL, and charts need flat tables.

**Implementation / Demonstration** `(8 min)`

```python
users = requests.get(f"{BASE}/users", timeout=10).json()
print(len(users), list(users[0].keys()))
print(users[0]["address"]["geo"], users[0]["company"]["name"])

flat = pd.json_normalize(users)
print(flat.shape)
print(flat.columns.tolist()[:12])
print(flat[["id", "name", "address.city", "company.name"]].head(3))

manual = [{"id": u["id"], "name": u["name"], "city": u["address"]["city"],
           "company": u["company"]["name"]} for u in users]
print(pd.DataFrame(manual).head(2).values.tolist())

w = requests.get(
    "https://archive-api.open-meteo.com/v1/archive",
    params={"latitude": 18.52, "longitude": 73.86, "start_date": "2024-01-01",
            "end_date": "2024-01-03", "daily": "temperature_2m_max,precipitation_sum",
            "timezone": "Asia/Kolkata"},
    timeout=20,
).json()
print(list(w["daily"].keys()), w["daily_units"])
wd = pd.DataFrame(w["daily"])
print(wd)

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
['id', 'name', 'username', 'email', 'phone', 'website', 'address.street', 'address.suite', 'address.city', 'address.zipcode', 'address.geo.lat', 'address.geo.lng']
   id              name   address.city        company.name
0   1     Leanne Graham    Gwenborough     Romaguera-Crona
1   2      Ervin Howell    Wisokyburgh        Deckow-Crist
2   3  Clementine Bauch  McKenziehaven  Romaguera-Jacobson
[[1, 'Leanne Graham', 'Gwenborough', 'Romaguera-Crona'], [2, 'Ervin Howell', 'Wisokyburgh', 'Deckow-Crist']]
['time', 'temperature_2m_max', 'precipitation_sum'] {'time': 'iso8601', 'temperature_2m_max': '°C', 'precipitation_sum': 'mm'}
         time  temperature_2m_max  precipitation_sum
0  2024-01-01                29.5                0.0
1  2024-01-02                30.0                0.0
2  2024-01-03                29.8                0.0
   order_id customer.id customer.name
0         1001          C01          Asha
1         1002          C05          Sana
      dish  qty order_id customer.name
0  Biryani    2     1001          Asha
1    Raita    1     1001          Asha
2    Pizza    1     1002          Sana
{1001: 3, 1002: 1}
```

Say: "Each user is a dictionary with `address` and `company` dictionaries inside it, and `address` contains a `geo` dictionary: three levels deep. `json_normalize` flattens all of it into 15 columns, and names the inner ones with dots, so `address.geo.lat` is the latitude. The manual list comprehension is the same idea and gives full control: use it when you want only a few fields. Open-Meteo returns a different shape: parallel lists under `daily`, one list per measurement, and `pd.DataFrame(w['daily'])` turns them into columns directly; the units come separately in `daily_units`, so we keep them in mind (degrees Celsius and millimetres). The orders example has a list inside each record, the dishes: `record_path='items'` creates one row per dish, and `meta` carries the order id and customer name along, so we can sum dishes per order. Which shape to use depends on the question: one row per order, or one row per dish. That is the grain question from the EDA session again."

**Key point**

**Flatten nested JSON with `json_normalize`, and choose `record_path` to decide what one row represents.**

**Room check** `(30 sec)`

> **Ask:** "An order has a list of three dishes. If you flatten with `record_path='items'`, how many rows does that order produce?"
>
> **Answer:** Three, one per dish.

**Student try** `(3 min)`

Flatten the users with `pd.json_normalize(users)` and print `name` and `company.name` for the first two users.

Success: Leanne Graham (Romaguera-Crona) and Ervin Howell (Deckow-Crist).

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: just because an API will answer you does not mean you may use the answer however you like. The rules, and the ethics, are part of the work."

---

## SEGMENT 5 — Terms of Service, Usage Limits, and Data Ethics `(18 min)`

> Instructor note: The Open-Meteo figures below were read from its terms page when this script was written. Ask students to open the live page and confirm them, as terms change.

**Hook-in** `(30 sec)`

"Every API that gives you data does so under rules. Break them and you can be blocked, or worse, harm the people the data describes."

**Concept** `(4 min)`

Analogy: A library book. You may borrow it, but there are limits on how many you can take, you must credit the author if you quote it, and you cannot photocopy it and sell the copies. An API's terms of service are the library rules.

**An API's terms of service state its usage limits (how many calls), its attribution rules (how to credit the source), and its data-reuse terms (what you may do with the data, such as non-commercial only); ethical use also means using personal data only for the purpose it was collected for.**

Why it matters: Ignoring limits gets you blocked, ignoring licence terms creates legal risk, and misusing personal data harms people.

**Implementation / Demonstration** `(8 min)`

Show the real terms. On screen, open `https://open-meteo.com/en/terms` and read the free-API section together. As of this script's writing it says, in summary:

| Question to ask of any API | What Open-Meteo's free API says |
|---|---|
| Usage limits | Less than 10,000 calls per day, 5,000 per hour, 600 per minute |
| Allowed purpose | Non-commercial use only on the free tier |
| Licence and attribution | Data under CC BY 4.0, which requires crediting the source |
| What happens if you break the rules | The provider may block the application |

Then show code that respects limits, and a way to check a proposed use:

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


print(fetch(f"{BASE}/posts/1")["id"], fetch(f"{BASE}/posts/9999"), fetch(f"{BASE}/nope"))
print(fetch("https://jsonplaceholder.typicode.invalid/x"))

r = requests.get(f"{BASE}/posts/1", timeout=10)
print([h for h in r.headers if "ratelimit" in h.lower() or "retry" in h.lower()])
```

Expected:
```
client error 404 - fix the request
client error 404 - fix the request
1 None None
network error: ConnectionError
None
['x-ratelimit-limit', 'x-ratelimit-remaining', 'x-ratelimit-reset']
```

Say: "`fetch` turns the status code table into behaviour: success returns the data, 429 waits and tries again (honouring a `Retry-After` header if the server sends one), other 4xx stop because retrying a bad request is pointless, and 5xx retries a few times. Many APIs also report your remaining quota in response headers, as these `x-ratelimit` headers do, so a polite program checks them."

Now the ethics half. Show this table of proposed uses of the food-delivery orders, collected so that restaurants could fulfil and deliver them:

| Proposed use | Matches the collected purpose? | Verdict |
|---|---|---|
| Average delivery time per restaurant to improve service | Yes, it improves the same service | Fine, with names removed |
| Customer ratings summarised per restaurant | Yes, ratings were given to rate service | Fine |
| Using customers' addresses to send marketing for a different business | No, addresses were given to deliver food | Not allowed without consent |
| Selling customer-level order history to a third party | No, customers did not agree to resale | Not allowed |
| Using order data to train a model that predicts late deliveries | Close to the original purpose | Acceptable if personal identifiers are removed and the policy allows it |
| Combining weather data with orders to explain delays | Yes, using public data to understand service | Fine, credit the weather source |

Say: "The test has three questions. One: what was this data collected for? Two: does my new use serve that purpose, or a different one? Three: if it is different, did the people involved agree, or does the law and the API's terms allow it? Weather data and orders can be combined to explain delays, but we must credit the weather source and stay within the call limits. Customer addresses were handed over so food could arrive, not so a third party could advertise. Minimise what you keep: if the analysis does not need names, drop them. And never publish API keys or personal data: that connects back to the `.gitignore` lesson from the Git pre-work."

**Key point**

**Read the terms for limits, attribution, and reuse; and use data only for the purpose it was collected for.**

**Room check** `(30 sec)`

> **Ask:** "Your script gets a 429 from an API. What should it do, and what should it not do?"
>
> **Answer:** Wait (use the `Retry-After` header if given) and retry slowly; it should not hammer the API with immediate repeated requests.

**Student try** `(3 min)`

For each use, say fine or not fine and why: (a) plotting average delivery time per restaurant; (b) texting customers' phone numbers about another company's offer; (c) using Open-Meteo data in a paid product on the free tier.

Success: (a) Fine; (b) Not fine: the numbers were collected for delivery, not marketing; (c) Not fine: the free tier is for non-commercial use only.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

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

**Why it matters:** Ignoring usage limits gets you a 429 and eventually a block.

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

**Live room check:**

> **Ask:** "An API returns a 404. Who must change something, and should you retry the same request?"
>
> **Answer:** The client must change the request (fix the URL or id); retrying the same request will fail again.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Call a public REST endpoint from Python and inspect the response | `requests.get(url, timeout=10)`, then check `.status_code`, `.headers`, and `.json()`. |
| Construct a request with query parameters that filter the data returned | Pass `params={...}` and confirm the printed `r.url`. |
| Interpret an HTTP status code to state whether the client or the server must change | 2xx success; 4xx the client must change the request; 5xx the server has the problem. |
| Transform a list of nested JSON records into flat rows ready for analysis | `pd.json_normalize`, with `record_path` and `meta` to pick one row per record or per inner item. |
| Identify the usage limits, attribution rules and data-reuse terms in an API's terms of service | Read the terms for call limits, attribution (such as CC BY 4.0), and allowed purposes (such as non-commercial only). |
| Validate a proposed use of data against the purpose it was collected for | Ask what the data was collected for, whether the new use serves that purpose, and whether people agreed. |

Quick fire (2 min, cold-call): "What does 404 mean, and who must change something? What does `json=` do in a POST? What does `record_path` choose? What three things do you look for in a terms page?"

**Path forward:**
Snack App: Ingest, Clean, Explore — This closes Module 1 with one small app that joins every step so far: ingest data from an API or CSV, clean it, explore it, and share it on GitHub, handling a failed API call with the try/except from 3.1.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- If the internet is slow or blocked, run the first four segments on saved JSON files copied from a working run and say so; the structures are identical.
- Keep the `status_meaning` function visible during the session; students refer back to it.
- The Open-Meteo terms were read on the day this script was written. Ask students to read the live terms page themselves and compare, which is the skill being taught.

### Materials Checklist

- [ ] Python 3.10+ and a notebook
- [ ] `pip install requests pandas`
- [ ] Internet access to `jsonplaceholder.typicode.com`, `archive-api.open-meteo.com`, and `open-meteo.com/en/terms`
- [ ] No API key is needed for either service

### Timing Contingencies

- Running short: Skip PUT and DELETE, the manual flattening, and the rate-limit headers.
- Running ahead: Fetch a week of weather and join it to a table of daily orders on the date.

### Answer Key

- S1 Student try: `r = requests.get(f"{BASE}/users/1", timeout=10); print(r.status_code, r.json()["name"])`.
- S2 Student try: `r = requests.get(f"{BASE}/comments", params={"postId": 2}, timeout=10); print(r.url, len(r.json()))`.
- S3 Student try: `r = requests.post(f"{BASE}/posts", json={"title": "x", "body": "y", "userId": 2}, timeout=10); print(r.status_code, r.json()["id"])`.
- S4 Student try: `pd.json_normalize(users)[["name", "company.name"]].head(2)`.
- S5 Student try: (a) fine; (b) not fine: purpose mismatch and no consent; (c) not fine: free tier is non-commercial.

### Glossary

- **API:** Rules that let one program request data or actions from another.
- **REST:** A common API style where each resource has its own URL and HTTP methods describe actions.
- **GET / POST:** Read data, and send data to be created.
- **Status code:** A three-digit result: 2xx success, 4xx client error, 5xx server error.
- **Query parameter:** A `key=value` filter added to a URL after `?`.
- **Rate limit:** The maximum number of requests allowed in a period.
- **Attribution / licence:** The rule to credit a source and the terms under which data may be reused.
