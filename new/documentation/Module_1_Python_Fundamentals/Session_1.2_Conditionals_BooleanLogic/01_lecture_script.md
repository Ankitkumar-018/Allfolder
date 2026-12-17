# Lecture Script — Session 1.2
## Making Decisions: Conditionals and Boolean Logic
**Duration: 120 minutes**

---

### 0. Cold Open / Recap (10 min)

> "Last session, we ended by printing a `bool`: `is_expensive = total_cost > 1000`. We got the answer, but we couldn't yet *do* anything with it — no branching, no 'if this, then that.' Today that changes."

Quick recap check: ask 2-3 students to explain `==` vs `=` from last session before moving on.

Live open:
```python
temperature = 40
if temperature > 35:
    print("It's a hot day!")
```
> "Watch — the print only happens because the condition was True. Change 40 to 20 and run again — nothing prints. That's the entire idea of today: code that only runs *sometimes*, based on a condition."

---

### 1. The `if` Statement (20 min)

**Definition:** An `if` statement runs a block of code only when a specified condition evaluates to `True`.

```python
age = 20
if age >= 18:
    print("You can vote.")
```

Point out syntax precisely, since this is where beginners lose marks:
- The condition ends with a colon `:`
- The next line(s) must be **indented** (4 spaces, consistently) — indentation is not style in Python, it's how Python knows what's inside the `if` block.
- No parentheses required around the condition (unlike some other languages), though you may add them for clarity in complex conditions.

**Live demo — break it on purpose:**
```python
if age >= 18
    print("You can vote.")
```
Show the `SyntaxError: expected ':'`. Then show an indentation error by misaligning a line. Normalize these errors — "This is Python enforcing readable code structure, not being difficult."

---

### 2. `else` and `elif` (25 min)

**Definition:** `else` runs when the `if` condition is False. `elif` ("else if") lets you check additional conditions in sequence, stopping at the first one that's True.

```python
age = 15
if age >= 18:
    print("You can vote.")
else:
    print("Not yet old enough.")
```

Now scale it up with `elif` — use a grading example, since it's intuitive and reused often:
```python
marks = 72

if marks >= 90:
    grade = "A"
elif marks >= 75:
    grade = "B"
elif marks >= 60:
    grade = "C"
else:
    grade = "F"

print("Grade:", grade)
```

**Trace it live, step by step on the board/screen:** "Python checks `marks >= 90` → False. Moves to `marks >= 75` → False. Moves to `marks >= 60` → True → sets grade to 'C' → **skips every remaining branch**, even if they'd also be True." This "stops at first True" behavior is the most important mental model for today — repeat it.

**Common mistake to flag:** writing multiple independent `if` statements when you meant `elif` — show how that can incorrectly match *multiple* branches instead of just one.

---

### 3. Combining Conditions: Boolean Logic (30 min)

**Definition:** Boolean operators (`and`, `or`, `not`) combine multiple `True`/`False` conditions into a single result.

```python
age = 25
has_id = True

if age >= 18 and has_id:
    print("Entry allowed.")
```
> "`and` requires **both** sides to be True. If either is False, the whole thing is False."

```python
is_weekend = True
is_holiday = False

if is_weekend or is_holiday:
    print("No school today!")
```
> "`or` needs **at least one** side True."

```python
is_raining = False
if not is_raining:
    print("Let's go outside.")
```
> "`not` simply flips True to False and vice versa."

**Truth table — put this on screen and walk through every row:**

| A | B | A and B | A or B |
|---|---|---|---|
| True | True | True | True |
| True | False | False | True |
| False | True | False | True |
| False | False | False | False |

**Combining multiple conditions — realistic example:**
```python
age = 20
has_ticket = True
is_banned = False

can_enter = age >= 18 and has_ticket and not is_banned
print(can_enter)
```

**Operator precedence:** `not` binds tighter than `and`, which binds tighter than `or`. Recommend using parentheses for clarity rather than relying on memorized precedence:
```python
if (age >= 18 and has_ticket) or is_vip:
    print("Allowed")
```

---

### 4. Tracing Execution Step-by-Step (20 min)

Take a slightly denser example and trace it live, line by line, asking the class to predict output before running:

```python
score = 85
attendance = 70

if score >= 90 and attendance >= 75:
    result = "Excellent"
elif score >= 75 or attendance >= 80:
    result = "Good"
elif score >= 50:
    result = "Pass"
else:
    result = "Fail"

print(result)
```
Walk through: `score >= 90` → False, so the `and` is already False, Python doesn't even bother checking attendance for that branch (short-circuit intuition, mention briefly without overteaching the term). Move to `elif`: `score >= 75` → True → `or` short-circuits to True → result = "Good". Ask class: "What if attendance had been 90 but score was 60?" Have them predict, then run it.

---

### 5. Real-World Decision Problem (15 min)

Give this as a guided in-class exercise, students write it themselves first (5 min), then walk through together:

> **Problem:** A store gives a discount: 20% off if the purchase is above ₹2000 AND the customer has a loyalty card, otherwise 10% off if the purchase is above ₹2000 alone, otherwise no discount. Write code to compute the final price for a purchase of ₹2500 with `has_card = True`.

```python
purchase = 2500
has_card = True

if purchase > 2000 and has_card:
    discount = 0.20
elif purchase > 2000:
    discount = 0.10
else:
    discount = 0.0

final_price = purchase * (1 - discount)
print("Final price:", final_price)
```

---

### 6. Wrap-Up (10 min)

Recap the mental model explicitly:
- `if` / `elif` / `else` — Python checks top to bottom, runs the **first** True branch, then stops.
- `and` / `or` / `not` — combine conditions; `and` needs both, `or` needs one, `not` flips.
- Indentation defines the block — not optional.

> "Next session, we stop writing the same check once and start repeating actions — loops. Everything you just learned about conditions comes back immediately, because loops usually stop *based on* a condition."
