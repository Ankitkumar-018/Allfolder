# Lecture Script — Session 1.1
## Python and Colab: Variables, Data Types, and Expressions
**Duration: 120 minutes**

---

### 0. Cold Open (5 min)

> "Every app on your phone, every website you use, every model that recommends your next video — underneath, it's all just a program storing values and doing something with them. Today we write our first ones. By the end of these two hours, you'll be able to open a blank notebook and make Python calculate, compare, and print things for you."

Show a one-line example running live before explaining anything:
```python
price = 499
discount = 0.20
final_price = price * (1 - discount)
print("You pay:", final_price)
```
> "Don't worry about the syntax yet — just watch that this runs and gives a real answer. That's the whole game today: store things, do math on them, get an answer."

---

### 1. Getting Oriented in Google Colab (15 min)

**Definition:** Google Colab is a free, browser-based notebook environment that runs Python code on Google's servers — no install required.

Live-demo, narrating each click:
- Open colab.research.google.com → New notebook.
- Point out a **cell** — a box you type code or text into.
- Run a cell: Shift+Enter. Show the `[1]` execution counter appear — explain it tracks *order run*, not order on the page (common source of confusion later).
- Add a **text cell** (Markdown) vs a **code cell** — Colab notebooks mix both, which is why they're great for teaching/reports, not just this course.
- Runtime menu → "Restart runtime" — explain this wipes all variables; a fresh start when things get confusing.
- Files pane, and that Colab sessions are temporary (nothing saved to disk unless you download/save to Drive).

**Comprehension check (ask the room):** "If I run cell 3, then cell 1, then cell 2 — in what order did Python actually execute them?" (Answer: 3, 1, 2 — the numbers in brackets tell you.)

---

### 2. Variables (15 min)

**Definition:** A variable is a named label that points to a value stored in memory. Think of it as a labeled box — the label is the name, the contents are the value.

```python
age = 21
name = "Ananya"
```

> "Reading `age = 21` out loud: 'age *becomes* 21.' Not 'age equals 21' the way you'd say it in a math class — in Python `=` is assignment, not equality. That distinction will matter a lot next session."

Rules and conventions to state explicitly:
- Names: letters, digits, underscores; can't start with a digit; case-sensitive (`Age` ≠ `age`).
- Convention: `snake_case` for variable names (`first_name`, not `FirstName`).
- Reassignment: a variable can point to a new value any time, overwriting the old one.

```python
score = 10
score = score + 5   # score is now 15
```

**Example — everyday analogy:** A variable is like a locker with a name tag. You can put something in, take a look, replace it with something else — the locker (name) stays, the contents (value) can change.

---

### 3. Core Data Types (25 min)

**Definition:** A data type tells Python what *kind* of value something is, and therefore what you're allowed to do with it.

| Type | Meaning | Example |
|---|---|---|
| `int` | whole number | `42` |
| `float` | decimal number | `3.14` |
| `str` | text, in quotes | `"hello"` |
| `bool` | True/False | `True` |

```python
age = 21          # int
price = 19.99     # float
city = "Mumbai"   # str
is_student = True # bool

print(type(age), type(price), type(city), type(is_student))
```

> "`type()` is your best friend when you're not sure what you're holding. Use it constantly while learning."

**Example — why the type matters:**
```python
print("3" + "3")   # "33"  -> string concatenation
print(3 + 3)        # 6     -> arithmetic addition
```
Same-looking `+`, completely different behavior, because the *types* differ. This is the single most common beginner surprise — flag it clearly.

**Booleans in context:**
```python
is_raining = True
print(is_raining)
```
Explain booleans now only as a value type; the *logic* (and/or/not, if/else) is next session's topic — don't over-teach it here.

---

### 4. Building Expressions (25 min)

**Definition:** An expression is any combination of values, variables, and operators that Python evaluates down to a single value.

**Arithmetic operators:**
```python
a, b = 7, 2
print(a + b)   # 9
print(a - b)   # 5
print(a * b)   # 14
print(a / b)   # 3.5   -> true division, always returns float
print(a // b)  # 3     -> floor division, drops remainder
print(a % b)   # 1     -> modulo, the remainder
print(a ** b)  # 49    -> exponent
```
Spend real time on `/` vs `//` vs `%` — these three trip up almost everyone. Use a concrete example:
> "You have 7 candies, 2 friends. `7 // 2` = 3 candies each. `7 % 2` = 1 candy left over. `7 / 2` = 3.5, which makes no sense if you can't cut a candy — but is exactly right for, say, average price."

**Comparison operators** (produce booleans):
```python
print(5 > 3)    # True
print(5 == 5)   # True
print(5 != 4)   # True
print(5 >= 10)  # False
```
> "`==` checks equality and gives you a `bool`. `=` assigns. Mixing these up is the #1 bug beginners hit — Python will even let you write `if x = 5:` incorrectly and throw an error, which is actually Python protecting you."

**Order of operations:** Python follows standard math precedence (PEMDAS). Use parentheses to be explicit and readable even when not strictly required.

---

### 5. Type Conversion and Common Errors (20 min)

**Definition:** Type conversion (casting) means explicitly turning a value of one type into another, using `int()`, `float()`, `str()`, `bool()`.

```python
age_text = "21"
age_number = int(age_text)
print(age_number + 5)   # 26

pi_text = str(3.14)
print("Pi is " + pi_text)
```

**The classic error, live on screen:**
```python
age = input("Enter your age: ")   # input() always returns a string!
print(age + 1)   # TypeError: can only concatenate str (not "int") to str
```
Fix it together with the class:
```python
age = int(input("Enter your age: "))
print(age + 1)
```

**Other common beginner errors to show deliberately (break it on purpose):**
- `NameError`: using a variable before defining it.
- `SyntaxError`: missing colon, mismatched quotes.
- `ZeroDivisionError`: `5 / 0`.

> "Reading the last line of an error message first is usually enough to know what went wrong. Errors are not scary — they're Python telling you exactly where to look."

---

### 6. Print and Inspect (10 min)

**Definition:** `print()` displays output to the screen; it's how you *see* what your program is doing.

```python
name = "Rahul"
score = 88.5
print("Name:", name, "Score:", score)
print(f"{name} scored {score} marks.")   # f-string, preview for later sessions
```

> "Get in the habit of printing intermediate values while you build something — it's the fastest way to catch a mistake before it snowballs."

---

### 7. Wrap-Up and In-Class Practice (10 min)

Give students 8–10 minutes to solve, then walk through the solution:

> **Problem:** A movie ticket costs ₹250. Store the price and the number of tickets someone wants to buy in variables. Calculate and print the total cost, and print whether the total is more than ₹1000.

```python
ticket_price = 250
num_tickets = 5
total_cost = ticket_price * num_tickets
is_expensive = total_cost > 1000
print("Total cost:", total_cost)
print("Is it over ₹1000?", is_expensive)
```

**Close:** "Next session, we use that `bool` you just printed to actually make decisions — `if` this is expensive, do X, else do Y."
