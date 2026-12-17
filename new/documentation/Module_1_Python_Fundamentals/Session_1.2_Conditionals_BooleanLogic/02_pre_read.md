# Pre-Read — Session 1.2
## Making Decisions: Conditionals and Boolean Logic

Read before class (10–15 minutes).

---

### What is an `if` statement?

**Definition:** An `if` statement tells Python to run a block of code only when a condition is `True`.

```python
age = 20
if age >= 18:
    print("You can vote.")
```

Two rules that matter a lot in Python:
- The line with `if` ends in a colon `:`
- The code that belongs to the `if` is **indented** (usually 4 spaces). Indentation isn't decoration — it's how Python knows which lines are "inside" the `if`.

---

### `else` and `elif`

**Definition:** `else` runs when the `if` condition is False. `elif` (short for "else if") checks another condition, only if the previous ones were False.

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

print(grade)   # "C"
```

**Key idea:** Python checks conditions top to bottom and stops at the **first** one that's True. Even if a later condition would also be True, it never gets checked. This is different from writing several separate `if` statements, which *all* get checked independently.

---

### Boolean operators: `and`, `or`, `not`

**Definition:** These combine one or more `True`/`False` values into a single `True`/`False` result.

- `and` → True only if **both** sides are True
- `or` → True if **at least one** side is True
- `not` → flips True to False, or False to True

```python
age = 25
has_id = True

if age >= 18 and has_id:
    print("Entry allowed.")

is_weekend = True
is_holiday = False
if is_weekend or is_holiday:
    print("No school today!")

is_raining = False
if not is_raining:
    print("Let's go outside.")
```

**Truth table for `and` / `or`:**

| A | B | A and B | A or B |
|---|---|---|---|
| True | True | True | True |
| True | False | False | True |
| False | True | False | True |
| False | False | False | False |

---

### Combining several conditions

You can combine more than two at once, and use parentheses to make the logic unambiguous and easier to read:

```python
age = 20
has_ticket = True
is_banned = False

can_enter = (age >= 18 and has_ticket) or False
can_enter = age >= 18 and has_ticket and not is_banned
```

---

### A worked example to think about before class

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

**Try to trace this yourself before class:** which branch runs, and why does Python skip the rest once it finds one that's True? What would happen if `attendance` were `90` and `score` were `60`?

---

### Come to class ready to answer:

1. What's the difference between writing three separate `if` statements versus one `if` / `elif` / `elif`?
2. If `age = 16` and `has_id = False`, what does `age >= 18 and has_id` evaluate to?
3. Why does indentation matter in Python when it might not in other languages you've heard of?
