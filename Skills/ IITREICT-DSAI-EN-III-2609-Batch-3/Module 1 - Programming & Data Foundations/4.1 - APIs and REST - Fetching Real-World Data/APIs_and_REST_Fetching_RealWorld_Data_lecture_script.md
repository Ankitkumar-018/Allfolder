# Instructor Reference: Session 4.1 — APIs and REST: Fetching Real-World Data

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, `requests`, `csv`, JSONPlaceholder (free practice API) | Prior: Working with CSV and JSON | Next: Advanced Problem Solving with Python | Visual load: Medium

**Goal:** Get students to request data from a web service with Python, read what comes back, and turn it into a dataset they can use.

**Student profile:** Comfortable with variables, loops, functions, lists, dictionaries, and has read/written CSV and JSON files, but has never talked to a web service from code.

**Key outcome:** By the end, every student can run a `GET` request, check its status code, and convert the JSON response into a list of dictionaries saved as CSV.

| Block | Minutes |
|---|---|
| Segment 1 — The request-response cycle and HTTP methods | 18 |
| Segment 2 — URLs, parameters, and status codes | 18 |
| Break 1 | 5 |
| Segment 3 — Your first GET request in Python | 18 |
| Segment 4 — From JSON response to usable dataset | 18 |
| Break 2 | 5 |
| Segment 5 — Failing gracefully and other HTTP methods | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

---

## SEGMENT 1 — The Request-Response Cycle and HTTP Methods `(18 min)`

> Instructor note: Students met JSON in Working with CSV and JSON. Name it, do not reteach it. Today JSON is the payload that arrives over the network.

**Hook-in** `(30 sec)`

"Last session you opened a JSON file that was already sitting on your laptop. Today the file lives on someone else's computer, and we are going to ask for it politely, from code."

**Concept** `(4 min)`

Analogy: You sit in a restaurant. You do not walk into the kitchen. You tell the waiter what you want, the waiter carries the order to the kitchen, and the waiter brings back the dish or an apology if the kitchen is out of it. Your order is a request, the dish is a response, and the waiter is the network.

**An API (Application Programming Interface) is a set of rules that lets one program ask another program for data or actions, and REST is the most common style, where every thing you can ask for has its own URL and the verb you use (GET, POST, PUT, DELETE) says what you want to do with it.**

Why it matters: Weather, maps, payments, and company databases are all exposed through APIs, so this one skill unlocks real-world data for the rest of the course.

**Visual** `(visual only, no extra time)`

```mermaid
sequenceDiagram
    participant C as Client (your Python code)
    participant S as Server (the API)
    C->>S: Request: GET /todos/1
    S-->>C: Response: 200 OK + JSON body
```

> **Say while pointing:** "The solid arrow on top is my request, the dashed arrow underneath is the server's response, and nothing happens until I send the top one."

**Implementation / Demonstration** `(8 min)`

Share your screen. First, show the four verbs as a lookup table students can reason about, then build a request object without sending it so nothing depends on the network yet.

```python
import requests

verbs = {
    "GET": "Read data (nothing changes on the server)",
    "POST": "Create something new",
    "PUT": "Replace something that exists",
    "DELETE": "Remove something",
}
for verb, meaning in verbs.items():
    print(f"{verb:<7}-> {meaning}")

req = requests.Request(
    "GET",
    "https://jsonplaceholder.typicode.com/posts/1",
    headers={"Accept": "application/json"},
)
prepared = req.prepare()
print(prepared.method)
print(prepared.url)
print(prepared.headers["Accept"])
```

Expected:
```
GET    -> Read data (nothing changes on the server)
POST   -> Create something new
PUT    -> Replace something that exists
DELETE -> Remove something
GET
https://jsonplaceholder.typicode.com/posts/1
application/json
```

Say: "A request has a method, an address, and headers. That is the whole envelope. We have written it, not mailed it."

**Key point**

**Every API call is a request with a method and a URL, and the server always answers with a response.**

**Room check** `(30 sec)`

> **Ask:** "I want to download a list of restaurants without changing anything. Which HTTP method do I use?"
>
> **Answer:** GET, because it only reads data.

**Student try** `(3 min)`

Build (but do not send) a `DELETE` request to `https://jsonplaceholder.typicode.com/posts/5` using `requests.Request(...).prepare()` and print its method and url.

Success: It prints `DELETE` and `https://jsonplaceholder.typicode.com/posts/5`.

---

## SEGMENT 2 — URLs, Parameters, and Status Codes `(18 min)`

**Hook-in** `(30 sec)`

"In Segment 1 the address was `/posts/1`. What if I want only the posts written by user 3, not all hundred? That is what parameters are for, and the server's reply code tells us whether it worked."

**Concept** `(4 min)`

Analogy: A URL is like a postal address with extra instructions on the parcel. The street address (`/todos`) says where to go, and the sticky note (`?userId=1`) says which items from that shelf you want.

**A URL has a base address, a path to the resource, and optional query parameters after a `?`, written as `key=value` pairs joined with `&`.**

Why it matters: Parameters let you filter on the server, so you download only what you need instead of everything.

**A status code is a three-digit number in the response that tells you the outcome: 2xx means success, 3xx means redirect, 4xx means your request was wrong, 5xx means the server failed.**

Why it matters: Your code must check the status code before trusting the body.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["https://jsonplaceholder.typicode.com"] --> B["/todos"] --> C["?userId=1&completed=true"]
```

> **Say while pointing:** "The first box is who we call, the middle box is what we want, and the last box is how we narrow it down."

**Implementation / Demonstration** `(8 min)`

```python
import requests

req = requests.Request(
    "GET",
    "https://jsonplaceholder.typicode.com/todos",
    params={"userId": 1, "completed": "true"},
)
print(req.prepare().url)


def classify(code):
    if 200 <= code < 300:
        return "Success"
    if 300 <= code < 400:
        return "Redirect"
    if 400 <= code < 500:
        return "Client error (your request)"
    if 500 <= code < 600:
        return "Server error (their problem)"
    return "Unknown"


for c in [200, 201, 301, 404, 429, 500]:
    print(c, "->", classify(c))
```

Expected:
```
https://jsonplaceholder.typicode.com/todos?userId=1&completed=true
200 -> Success
201 -> Success
301 -> Redirect
404 -> Client error (your request)
429 -> Client error (your request)
500 -> Server error (their problem)
```

Say: "Notice I never typed the `?` or the `&`. Passing a `params` dictionary lets `requests` build and escape the URL for me, which is safer than gluing strings together."

Also worth knowing: `401` (not logged in), `403` (not allowed), and `429` (too many requests) are the codes you meet most with real APIs.

**Key point**

**Read the first digit of the status code first: 2 is fine, 4 is your fault, 5 is theirs.**

**Room check** `(30 sec)`

> **Ask:** "Your code gets a 404. Whose problem is it, yours or the server's?"
>
> **Answer:** Yours. 4xx means the request was wrong (bad URL or missing resource).

**Student try** `(3 min)`

Prepare a GET request to `https://jsonplaceholder.typicode.com/posts` with params `userId=2`, print the URL, then call `classify(503)` and print the result.

Success: URL ends with `/posts?userId=2` and `classify(503)` prints `Server error (their problem)`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break we stop preparing envelopes and actually mail one. Keep your laptop open with `requests` installed (`pip install requests` if needed)."

---

## SEGMENT 3 — Your First GET Request in Python `(18 min)`

**Hook-in** `(30 sec)`

"Before the break we built a request and printed its URL. Now we send one and read the answer."

**Concept** `(4 min)`

Analogy: Mailing the envelope is `requests.get(...)`. What lands back on your desk is a response object, like an opened parcel with a delivery slip (status code), a label on the box (headers), and the contents (body).

**`requests.get(url)` sends a GET request and returns a Response object whose `.status_code`, `.headers`, and `.json()` let you inspect the outcome and read the body as Python data.**

Why it matters: `.json()` turns the text that came over the network into dictionaries and lists, which you already know how to use.

**Implementation / Demonstration** `(8 min)`

```python
import requests

r = requests.get("https://jsonplaceholder.typicode.com/todos/1", timeout=10)

print(r.status_code)
print(r.headers["Content-Type"])
print(r.json())
print(type(r.json()))
print(r.json()["title"])
```

Expected:
```
200
application/json; charset=utf-8
{'userId': 1, 'id': 1, 'title': 'delectus aut autem', 'completed': False}
<class 'dict'>
delectus aut autem
```

Say: "The body arrived as text. `.json()` parsed it into a dictionary, so `['title']` works exactly like the dictionaries from Session 3.1. Also, always pass `timeout`, or your program can hang forever if the server never answers."

Also worth knowing: `r.text` gives the raw string, and `r.url` shows the final address that was called.

**Key point**

**A response has three things to inspect: the status code, the headers, and the body.**

**Room check** `(30 sec)`

> **Ask:** "What data type does `r.json()` return for `/todos/1`, and how do you get the title out of it?"
>
> **Answer:** A dictionary, and you use the key: `r.json()["title"]`.

**Student try** `(3 min)`

Request `https://jsonplaceholder.typicode.com/posts/2` and print its status code and its `title`.

Success: Prints `200` followed by `qui est esse`.

---

## SEGMENT 4 — From JSON Response to Usable Dataset `(18 min)`

**Hook-in** `(30 sec)`

"One todo is a toy. Real analysis needs many rows, so now we ask for a whole list and shape it into a table we can save."

**Concept** `(4 min)`

Analogy: An API response is like a messy delivery of loose receipts. A dataset is the same receipts sorted into a tidy spreadsheet where each row is one receipt and each column is one field.

**A usable dataset from an API is a list of flat dictionaries, one per record, with the same keys in every record, which can be saved to CSV or analysed directly.**

Why it matters: In the Pandas module you will load exactly this shape into a DataFrame in one line.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["JSON text from server"] --> B["list of dicts"] --> C["flat rows: id, title, done"] --> D["CSV file"]
```

> **Say while pointing:** "Raw JSON on the left becomes tidy rows in the middle, and the CSV on the right is what we hand to analysis."

**Implementation / Demonstration** `(8 min)`

```python
import csv
import requests

r = requests.get(
    "https://jsonplaceholder.typicode.com/todos",
    params={"userId": 1},
    timeout=10,
)
todos = r.json()
print(len(todos))
print(todos[0])

rows = [{"id": t["id"], "title": t["title"], "done": t["completed"]} for t in todos]
done = sum(1 for t in rows if t["done"])
print(f"{done} of {len(rows)} done ({done / len(rows):.0%})")

with open("todos_user1.csv", "w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["id", "title", "done"])
    writer.writeheader()
    writer.writerows(rows)

print(open("todos_user1.csv").read().splitlines()[:3])

users = requests.get("https://jsonplaceholder.typicode.com/users", timeout=10).json()
print(users[0]["name"], users[0]["address"]["city"], users[0]["company"]["name"])
table = [{"name": u["name"], "city": u["address"]["city"]} for u in users]
for row in table[:3]:
    print(row)
```

Expected:
```
20
{'userId': 1, 'id': 1, 'title': 'delectus aut autem', 'completed': False}
11 of 20 done (55%)
['id,title,done', '1,delectus aut autem,False', '2,quis ut nam facilis et officia qui,False']
Leanne Graham Gwenborough Romaguera-Crona
{'name': 'Leanne Graham', 'city': 'Gwenborough'}
{'name': 'Ervin Howell', 'city': 'Wisokyburgh'}
{'name': 'Clementine Bauch', 'city': 'McKenziehaven'}
```

Say: "Users are nested: city lives inside `address`. Flattening means walking down with keys, `u['address']['city']`, exactly as in the nested JSON practice from last session."

Also worth knowing: Pandas can flatten nested JSON for us with `pd.json_normalize`, which you will see in Module 2.

**Key point**

**To turn an API response into a dataset, loop over the records and pull out only the fields you need into flat dictionaries.**

**Room check** `(30 sec)`

> **Ask:** "Where do I find the city of a user, given `u` is one user dictionary?"
>
> **Answer:** `u["address"]["city"]`, going one level at a time.

**Student try** `(3 min)`

Fetch todos for `userId=2`, compute how many are completed, and print `"X of 20 done"` using your own numbers.

Success: Your program prints a line like `9 of 20 done` without errors (the exact count is whatever the API returns).

---

## Break 2 `(5 min)`

Re-entry hook: "So far every request worked. Real services do not always. After the break we make them fail on purpose and handle it."

---

## SEGMENT 5 — Failing Gracefully and Other HTTP Methods `(18 min)`

**Hook-in** `(30 sec)`

"In Segment 2 you learned 4xx means your fault. Now we write code that notices a 404 instead of crashing on it, and we try POST and DELETE too."

**Concept** `(4 min)`

Analogy: A good delivery driver checks the address before leaving and has a plan if nobody answers the door. Your code should check the status code and have a plan when the request fails.

**Defensive fetching means setting a timeout, checking the status with `raise_for_status()`, and catching request errors so one bad call does not crash the whole program.**

Why it matters: A pipeline that downloads 500 pages must survive the one page that returns 404.

**Implementation / Demonstration** `(8 min)`

```python
import requests

r = requests.get("https://jsonplaceholder.typicode.com/posts/9999", timeout=10)
print(r.status_code, r.ok, r.json())
try:
    r.raise_for_status()
except requests.exceptions.HTTPError as e:
    print("HTTPError:", e)


def fetch_json(url, params=None):
    try:
        r = requests.get(url, params=params, timeout=10)
        r.raise_for_status()
        return r.json()
    except requests.exceptions.HTTPError:
        print("Bad status:", r.status_code)
        return None
    except requests.exceptions.RequestException as e:
        print("Network problem:", type(e).__name__)
        return None


print(fetch_json("https://jsonplaceholder.typicode.com/posts/1")["id"])
print(fetch_json("https://jsonplaceholder.typicode.com/posts/9999"))

r = requests.post(
    "https://jsonplaceholder.typicode.com/posts",
    json={"title": "hello", "body": "first post", "userId": 1},
    timeout=10,
)
print(r.status_code)
print(r.json())

r = requests.delete("https://jsonplaceholder.typicode.com/posts/1", timeout=10)
print(r.status_code)
```

Expected:
```
404 False {}
HTTPError: 404 Client Error: Not Found for url: https://jsonplaceholder.typicode.com/posts/9999
1
Bad status: 404
None
201
{'title': 'hello', 'body': 'first post', 'userId': 1, 'id': 101}
200
```

Say: "`r.ok` is True for anything below 400. POST returned 201, 'Created', and the server assigned the new `id` 101. This practice API only pretends to save it, so a later GET will not find it. That is normal for JSONPlaceholder."

**Key point**

**Never trust a response until you have checked its status code.**

**Room check** `(30 sec)`

> **Ask:** "`fetch_json` returns `None` for a 404. What must the calling code do before using the result?"
>
> **Answer:** Check whether the result is `None` before indexing into it.

**Student try** `(3 min)`

Call `fetch_json` on `https://jsonplaceholder.typicode.com/users/3` and print the user's name; then call it on `/users/999` and print the result.

Success: Prints `Clementine Bauch`, then `Bad status: 404` and `None`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Using the response object as if it were the data

**Wrong:**
```python
r = requests.get("https://jsonplaceholder.typicode.com/todos/1", timeout=10)
print(r["title"])
```

**Right:**
```python
print(r.json()["title"])
```

**Why it matters:** `r` is a Response object, not a dictionary, so indexing it raises `TypeError`.

### Mistake 2: Skipping the status check

**Wrong:**
```python
data = requests.get(url, timeout=10).json()
print(data["title"])
```

**Right:**
```python
r = requests.get(url, timeout=10)
r.raise_for_status()
print(r.json()["title"])
```

**Why it matters:** A 404 body like `{}` has no `title`, so you get a confusing `KeyError` far from the real cause.

### Mistake 3: Building query strings by hand

**Wrong:**
```python
url = "https://jsonplaceholder.typicode.com/todos?userId=" + 1
```

**Right:**
```python
requests.get("https://jsonplaceholder.typicode.com/todos", params={"userId": 1}, timeout=10)
```

**Why it matters:** String gluing breaks on numbers and special characters; `params` handles both.

### Mistake 4: Forgetting the timeout

**Wrong:**
```python
requests.get(url)
```

**Right:**
```python
requests.get(url, timeout=10)
```

**Why it matters:** Without a timeout your program can wait forever on a stuck server.

### Mistake 5: Assuming every record has every field

**Wrong:**
```python
rows = [{"city": u["address"]["city"]} for u in users]
```

**Right:**
```python
rows = [{"city": u.get("address", {}).get("city")} for u in users]
```

**Why it matters:** Real APIs return records with missing fields, and `.get()` returns `None` instead of crashing.

**Live room check:**

> **Ask:** "A teammate writes `data = requests.get(url).json()` and the script prints `KeyError: 'title'`. Name two things they skipped."
>
> **Answer:** Checking the status code (`raise_for_status`) and setting a `timeout`. The request probably returned an error body.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Explain how a client requests data from a web service with HTTP methods | A client sends a request (method plus URL) and the server returns a response; GET reads, POST creates, PUT replaces, DELETE removes. |
| Read the request-response cycle: URLs, parameters, and status codes | A URL is base plus path plus `?key=value` parameters, and the first digit of the status code tells you who is responsible for success or failure. |
| Make GET requests from Python and inspect the response | `requests.get(url, timeout=10)` returns a Response whose `.status_code`, `.headers`, and `.json()` you inspect. |
| Convert a JSON API response into a usable dataset | Loop over the list of records, extract fields into flat dictionaries, and save with `csv.DictWriter`. |

Quick fire (2 min, cold-call): "What does 404 mean? Which method creates data? What does `params=` do? What does `.json()` return?"

**Path forward:**
Advanced Problem Solving with Python — You can now bring data into Python from the outside world. Next, we sharpen the Python itself: slicing, indexing, and loops on trickier problems, so that when the datasets get large, your logic holds up.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- JSONPlaceholder is a fake API: POST, PUT, and DELETE return the right status codes but nothing is stored. Say this out loud, or students will be confused when the new post is not found later.
- Expect `ModuleNotFoundError: requests` from a few students. Have `pip install requests` in the chat.
- Public APIs can be slow in a full room. If requests hang, move to the saved copies listed in Timing Contingencies.
- Counts like "11 of 20 done" come from the live API; tell students that tiny differences mean the practice data changed, not that their code is wrong.

### Materials Checklist

- [ ] Python 3.10+ and a notebook or editor
- [ ] `requests` installed (`pip install requests`)
- [ ] Internet access to `jsonplaceholder.typicode.com`
- [ ] Saved copies of `todos_user1.json` and `users.json` as an offline fallback
- [ ] Segment 1 and 2 demos work without internet (they only prepare requests)

### Timing Contingencies

- Running short: Cut Segment 5's POST and DELETE demo and only keep `fetch_json`.
- Running ahead: Add pagination with `params={"_limit": 5, "_page": 2}` on `/posts`.

### Answer Key

- S1 Student try: `requests.Request("DELETE", "https://jsonplaceholder.typicode.com/posts/5").prepare()` then print `.method` and `.url`.
- S2 Student try: `params={"userId": 2}`; `classify(503)` returns `Server error (their problem)`.
- S3 Student try: `r = requests.get(".../posts/2", timeout=10)`; print `r.status_code` and `r.json()["title"]` which is `qui est esse`.
- S4 Student try: same code with `{"userId": 2}`; count with `sum(1 for t in todos if t["completed"])`.
- S5 Student try: `fetch_json(".../users/3")["name"]` is `Clementine Bauch`; `/users/999` prints `Bad status: 404` and `None`.

### Glossary

- **API:** Rules that let programs talk to each other.
- **REST:** An API style where each resource has its own URL and HTTP verbs describe actions.
- **Endpoint:** One specific URL of an API, such as `/todos`.
- **Query parameter:** A `key=value` filter after `?` in a URL.
- **Status code:** Three-digit result code in a response.
- **Timeout:** Maximum seconds to wait for a response.
- **Payload / body:** The data carried inside a request or response.
