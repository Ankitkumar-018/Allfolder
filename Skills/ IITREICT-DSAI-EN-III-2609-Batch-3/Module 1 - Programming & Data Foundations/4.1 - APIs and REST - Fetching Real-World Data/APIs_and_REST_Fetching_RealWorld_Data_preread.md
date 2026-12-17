# APIs and REST: Fetching Real-World Data

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>Working with CSV and JSON</b><br/><i>&#40;CSV, JSON&#41;</i><br/>You learned to read data files, navigate nested JSON with dictionaries and lists, and check data for problems."])
  end
  CS{{Current Session<br/><b>APIs and REST: Fetching Real-World Data</b><br/><i>Learn to request live data from a web service and turn the reply into a dataset</i><br/>APIs &middot; HTTP Methods &middot; Status Codes &middot; Request-Response}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>Data Beyond Files</b><br/>Pandas, SQL, and the GenAI module all start with getting data in, and later you will call LLM services through exactly this request-response pattern."])
    RV(["Real-Life Value<br/><b>Every App Talks to an API</b><br/>Weather apps, payment gateways, and food-delivery trackers all fetch their data through APIs, so this is how analysts pull fresh numbers instead of stale spreadsheets."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>Advanced Problem Solving with Python</b><br/><i>&#40;Slicing, Loops&#41;</i><br/>Sharpens your core Python logic on harder problems before large datasets arrive."])
    F2(["Upcoming Session<br/><b>NumPy Foundations: Arrays and Vectorised Operations</b><br/><i>&#40;NumPy, Arrays&#41;</i><br/>Introduces fast array computation, the engine underneath data analysis."])
    F3(["Upcoming Module<br/><b>Module 3 Part A: SQL</b><br/><i>&#40;Databases, Queries&#41;</i><br/>Teaches you to pull and filter data directly from relational databases."])
  end
  P1 ==>|&nbsp;Data Skills&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Sharpen Python&nbsp;| F1
  F1 ==>|&nbsp;Fast Arrays&nbsp;| F2
  F2 ==>|&nbsp;Query Data&nbsp;| F3
  classDef previous fill:#eef4ff,stroke:#4f7ccf,color:#111827,stroke-width:2px;
  classDef current fill:#fff4d6,stroke:#d9a321,color:#111827,stroke-width:3px;
  classDef value fill:#eaf8ef,stroke:#3f9f63,color:#111827,stroke-width:2px;
  classDef future fill:#f4ecff,stroke:#8a61d1,color:#111827,stroke-width:2px;
  class P1 previous;
  class CS current;
  class CV,RV value;
  class F1,F2,F3 future;
  linkStyle default stroke-width:3px
```

---

## What You'll Learn

In this pre-read, you'll discover:

- How a simple "waiter" model explains every web request, and why the same four verbs power almost everything on the internet
- How to read a URL like a sentence: where to go, what you want, and how to narrow it down with parameters
- What those three-digit status codes (200, 404, 500) are really telling you, and why the first digit is all you need at first
- How to fetch real data with a few lines of Python and look inside the response
- How to turn the JSON that comes back into a clean dataset you can save and analyse

---

## Detailed Explanation

### The waiter model: how a client asks a server for data

Think of a restaurant. You do not walk into the kitchen. You tell the waiter what you want, the waiter takes the order to the kitchen, and the waiter returns with the dish, or with an apology if it is not available. Web services work the same way.

```
Client (your Python code)  ----- request ----->  Server (the API)
Client (your Python code)  <---- response -----  Server (the API)
```

An **API** (Application Programming Interface) is a set of rules that lets one program ask another program for data or for an action. The **client** is the program that asks. The **server** is the program that answers. Each exchange is one **request** followed by one **response**, and the server never sends anything you did not ask for.

A useful analogy: an API is the menu. It lists what you can order and how to order it, without showing you how the kitchen works.

> **Key mental model:** Nothing happens until the client sends a request. A response is always an answer to a specific request, never a surprise.

---

### REST and the four verbs: what do you want to do?

**REST** is the most common style of web API. In REST, every thing you can ask for (a post, a user, a to-do item) has its own address, and the **HTTP method** you use says what you want to do with it.

```
GET     -> read data              (like looking at the menu)
POST    -> create something new   (like placing a new order)
PUT     -> replace something      (like changing your order)
DELETE  -> remove something       (like cancelling your order)
```

In this course you will mostly use **GET**, because analysts mostly read data. A GET request should never change anything on the server, which makes it safe to run again and again.

> **Habit worth building:** Before you send a request, finish the sentence "I want to ___ this resource." The blank is your HTTP method.

---

### Reading a URL: base, path, and parameters

A URL is a postal address with extra instructions on the parcel.

```
https://jsonplaceholder.typicode.com/todos?userId=1&completed=true
\_______________________________/\_____/ \______________________/
          base address             path        query parameters
        (who we are calling)   (what we want) (how to narrow it down)
```

- The **base address** says which server to call.
- The **path** names the resource, such as `/todos` for a list or `/todos/1` for one item.
- **Query parameters** come after `?` as `key=value` pairs joined by `&`. They filter the data on the server so you download only what you need.

In Python you rarely build this string by hand. You give `requests` a dictionary, and it assembles and escapes the URL for you:

```python
import requests

req = requests.Request(
    "GET",
    "https://jsonplaceholder.typicode.com/todos",
    params={"userId": 1, "completed": "true"},
)
print(req.prepare().url)
# https://jsonplaceholder.typicode.com/todos?userId=1&completed=true
```

> **Common misconception:** Parameters are not part of the path. `/todos/1` asks for the single to-do with id 1, while `/todos?userId=1` asks for the list of to-dos that belong to user 1.

---

### Status codes: the server's one-number answer

Every response starts with a **status code**, a three-digit number that tells you how it went. You can get surprisingly far knowing only the first digit.

```
2xx  Success         200 OK, 201 Created
3xx  Redirect        301 Moved Permanently
4xx  Your mistake    404 Not Found, 401 Unauthorized, 429 Too Many Requests
5xx  Server's fault  500 Internal Server Error, 503 Service Unavailable
```

A **404** means the address you asked for does not exist, usually a typo in the URL. A **500** means your request was fine but the server itself failed. The first digit also tells you what to do: for 4xx, fix your request; for 5xx, wait and try again later.

> **Rule of thumb:** 2 is fine, 4 is your fault, 5 is theirs. Always check the status code before you trust the body of the response.

---

### Making a GET request from Python and inspecting the response

The `requests` library turns the whole cycle into one line. The object it returns is a **Response**, and you inspect it the way you would inspect a delivery: the slip, the label, and the contents.

```python
import requests

r = requests.get("https://jsonplaceholder.typicode.com/todos/1", timeout=10)

print(r.status_code)              # 200
print(r.headers["Content-Type"])  # application/json; charset=utf-8
print(r.json())                   # {'userId': 1, 'id': 1, 'title': 'delectus aut autem', 'completed': False}
```

- `r.status_code` is the delivery slip: did it work?
- `r.headers` is the label on the box: extra facts such as the content type.
- `r.json()` is the content: the body converted into a Python dictionary or list.

Notice that `timeout=10` is included. It tells Python to give up after 10 seconds instead of waiting forever for a server that never answers.

> **Connection to what you know:** `r.json()` returns the same dictionaries and lists you used in the CSV and JSON session. Reading an API is just reading JSON that arrived over the network.

---

### Turning a JSON response into a dataset

One record is a toy; analysis needs many rows. When you ask for a list, the response is a list of dictionaries. A usable **dataset** keeps the same keys in every record and only the fields you care about.

```
Raw response (nested)                     Flat rows (dataset)
{"id": 1, "name": "Leanne Graham",        name            city
 "address": {"city": "Gwenborough"}}      Leanne Graham   Gwenborough
```

```python
import csv
import requests

todos = requests.get(
    "https://jsonplaceholder.typicode.com/todos",
    params={"userId": 1},
    timeout=10,
).json()

rows = [{"id": t["id"], "title": t["title"], "done": t["completed"]} for t in todos]

done = sum(1 for t in rows if t["done"])
print(f"{done} of {len(rows)} done")

with open("todos_user1.csv", "w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["id", "title", "done"])
    writer.writeheader()
    writer.writerows(rows)
```

For nested fields, walk down one key at a time, for example `user["address"]["city"]`.

> **Looking ahead:** In Module 2, Pandas will load a list of dictionaries like `rows` straight into a table in one line, so building clean rows now saves work later.

---

### Bringing it together: a safe fetch-and-save workflow

Real services fail sometimes, so a careful analyst follows the same steps every time.

```
1. Choose the endpoint and the method (GET to read)
2. Add parameters to narrow the data
3. Send the request with a timeout
4. Check the status code (raise_for_status)
5. Parse the body with .json()
6. Extract the fields into flat rows
7. Save or analyse
```

```python
import requests

def fetch_json(url, params=None):
    try:
        r = requests.get(url, params=params, timeout=10)
        r.raise_for_status()
        return r.json()
    except requests.exceptions.RequestException as e:
        print("Request failed:", type(e).__name__)
        return None
```

`raise_for_status()` raises an error for any 4xx or 5xx code, so a bad response stops you immediately instead of causing a confusing error ten lines later.

> **Forward connection:** In Module 6 you will call large language models through APIs. They use this same cycle: build a request, send it, check the status, and read the JSON that comes back.

---

## Practice Exercises

**1. Pattern Recognition — Which verb fits the job?**

Choose GET, POST, PUT, or DELETE for each task:

- A. Download the list of today's orders for a report
- B. Add a new customer to the customer list
- C. Remove a cancelled booking
- D. Replace an outdated address with a corrected one

---

**2. Spot The Error — The request that crashes**

A student wrote this code and gets `TypeError: 'Response' object is not subscriptable`:

```python
import requests

r = requests.get("https://jsonplaceholder.typicode.com/todos/1")
print(r["title"])
```

Find the bug and also name one other thing the code is missing that could make it hang or fail unexpectedly.

---

**3. Real-Life Application — A weather dashboard**

You are building a dashboard that shows temperature for three cities. Describe, in order, the steps your Python program takes: which method, how you pass the city, what you check in the response, and how you turn the result into rows.

---

**4. Concept Detective — The "successful" empty answer**

You request `https://jsonplaceholder.typicode.com/posts/9999` and print `r.json()`. You see `{}` and no error. Your colleague says "it worked, we got data." Explain why they are wrong and what you should have checked.

---

**5. Planning Ahead — Handling failures**

Your program must download 200 pages of data. Make a checklist of at least four defensive habits (for example, what to set on every request and what to do for 4xx versus 5xx codes) that will keep the whole job from crashing on one bad page.
