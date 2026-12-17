# Lecture Script — Session 2.2
## Functions: Reusable Building Blocks
**Duration: 120 minutes**

---

### 0. Cold Open / Recap (10 min)

> "Last class we wrote FizzBuzz. If I now asked you to run that same logic on three different ranges of numbers, you'd copy-paste the block three times, changing one number each time. That's fragile — if you find a bug, you have to fix it in three places. Today we fix that."

Live open:
```python
def greet(name):
    print("Hello,", name + "!")

greet("Ananya")
greet("Rahul")
greet("Priya")
```
> "One definition, called three times with different data. That's the whole idea of a function: define once, use everywhere."

---

### 1. Defining and Calling a Function (25 min)

**Definition:** A function is a named, reusable block of code that performs a specific task. You define it once with `def`, then call it by name whenever you need that task done.

```python
def greet(name):
    print("Hello,", name + "!")

greet("Ananya")   # this is "calling" the function
```

Break down the syntax piece by piece on screen:
- `def` keyword starts a function definition
- `greet` is the function's name (same naming rules as variables)
- `(name)` is a **parameter** — a placeholder for a value the function needs
- `:` and indented body — same rule as `if` and loops
- `greet("Ananya")` is a **call** — `"Ananya"` here is called an **argument**, the actual value passed in

**Terminology check, ask the room:** "In `greet("Ananya")`, is `"Ananya"` a parameter or an argument?" (Argument — the parameter is `name`, defined in the function signature; the argument is the real value supplied at call time.)

**Multiple parameters:**
```python
def introduce(name, age):
    print(name, "is", age, "years old.")

introduce("Rahul", 22)
```

---

### 2. Return Values (25 min)

**Definition:** `return` sends a value back out of the function to wherever it was called, so it can be stored or used further. This is different from `print()`, which only displays something — it doesn't hand a value back to your code.

```python
def add(a, b):
    return a + b

result = add(3, 4)
print(result)   # 7
```

**Live demonstration of the print-vs-return trap:**
```python
def add_and_print(a, b):
    print(a + b)

x = add_and_print(3, 4)   # prints 7
print(x)                   # None!
```
> "The function printed 7 — but it didn't `return` anything, so `x` holds `None`. `print()` shows a human something on screen; `return` gives your *program* a value to keep working with. These solve different problems and are easy to conflate as a beginner."

**A function stops executing at `return`:**
```python
def check_sign(n):
    if n > 0:
        return "positive"
    if n < 0:
        return "negative"
    return "zero"

print(check_sign(-5))
```

---

### 3. Why Functions Matter (20 min)

**Definition (conceptual):** Functions make code reusable (write once, use many times) and readable (a well-named function tells the reader *what* happens without them needing to read *how*).

Illustrate with the FizzBuzz example from last session, wrapped in a function:
```python
def fizzbuzz(n):
    if n % 3 == 0 and n % 5 == 0:
        return "FizzBuzz"
    elif n % 3 == 0:
        return "Fizz"
    elif n % 5 == 0:
        return "Buzz"
    else:
        return str(n)

for i in range(1, 21):
    print(fizzbuzz(i))
```
> "Now if I want FizzBuzz for numbers 50 to 60, I don't copy the logic — I just call `fizzbuzz(i)` in a new loop. One place to fix bugs, one place to improve it."

**Default parameter values** (useful, not overwhelming):
```python
def greet(name, greeting="Hello"):
    print(greeting + ",", name + "!")

greet("Sam")              # Hello, Sam!
greet("Sam", "Welcome")   # Welcome, Sam!
```

**Naming and readability convention:** function names should be verbs or verb phrases (`calculate_total`, `is_valid`, `fizzbuzz`) — the name alone should hint at what it does.

---

### 4. Breaking a Task into Functions (30 min)

Walk through this build live, thinking out loud about *why* each piece becomes its own function:

> **Problem:** Given a list of purchase amounts, calculate the total, apply a 10% discount if the total exceeds ₹5000, and print a formatted receipt.

Build it step by step, resisting the urge to write it all in one block — narrate the decomposition:

```python
def calculate_total(amounts):
    return sum(amounts)

def apply_discount(total):
    if total > 5000:
        return total * 0.90
    return total

def print_receipt(total, final_amount):
    print("Subtotal:", total)
    print("Amount to pay:", final_amount)

purchases = [1200, 3400, 2100]
total = calculate_total(purchases)
final_amount = apply_discount(total)
print_receipt(total, final_amount)
```

> "Notice each function does exactly one job, and its name says what that job is. If the discount rule changes next month, I edit `apply_discount` and nothing else. This habit — one function, one responsibility — is one of the most valuable things you'll carry forward into every language you ever learn."

**Have students attempt a variation themselves (8 min):** add a function `apply_tax(amount)` that adds 5% tax after the discount, and wire it into the pipeline.

---

### 5. In-Class Practice (10 min)

> **Problem:** Write a function `is_even(n)` that returns `True` if `n` is even, `False` otherwise. Then use it inside a loop to print only the even numbers from 1 to 20.

```python
def is_even(n):
    return n % 2 == 0

for i in range(1, 21):
    if is_even(i):
        print(i)
```

---

### 6. Wrap-Up (5 min)

Recap explicitly:
- `def name(parameters):` defines a function; call it with `name(arguments)`.
- `return` hands a value back to the caller; `print()` only displays it — they are not interchangeable.
- Functions make code reusable and readable — one job, one name, one place to fix or improve.
- Breaking a larger task into small functions makes each piece easier to write, test, and reason about.

> "You now have every flow-control tool from Module 1: conditionals, loops, and functions. Next session, we start applying these to real data — starting with strings, since almost all real-world data begins life as messy text."
