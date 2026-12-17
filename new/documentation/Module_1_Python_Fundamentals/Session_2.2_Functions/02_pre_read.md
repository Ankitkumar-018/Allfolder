# Pre-Read — Session 2.2
## Functions: Reusable Building Blocks

Read before class (10–15 minutes).

---

### What is a function?

**Definition:** A function is a named, reusable block of code that performs a specific task. You define it once, then call it by name as many times as you need.

```python
def greet(name):
    print("Hello,", name + "!")

greet("Ananya")
greet("Rahul")
```

Syntax pieces:
- `def` starts a function definition
- `greet` is the function's name
- `name` inside the parentheses is a **parameter** — a placeholder for a value the function will receive
- `greet("Ananya")` is a **call**; `"Ananya"` here is the **argument** — the actual value passed in

---

### Return values

**Definition:** `return` sends a value back out of a function to wherever it was called, so it can be stored or used further.

```python
def add(a, b):
    return a + b

result = add(3, 4)
print(result)   # 7
```

**This is different from `print()`.** `print()` only displays something on screen for a human to see — it does not give your program a value to work with.

```python
def add_and_print(a, b):
    print(a + b)

x = add_and_print(3, 4)   # prints 7
print(x)                   # None -- nothing was returned!
```

A function also **stops running** the moment it hits a `return`:
```python
def check_sign(n):
    if n > 0:
        return "positive"
    if n < 0:
        return "negative"
    return "zero"
```

---

### Why functions matter

- **Reusability:** write the logic once, call it wherever needed, instead of copy-pasting.
- **Readability:** a good function name tells a reader *what* happens, without them needing to read *how* it works internally.
- **Easier fixes:** if a bug exists in the logic, you fix it in one place instead of hunting down every copy.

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

### Default parameter values

```python
def greet(name, greeting="Hello"):
    print(greeting + ",", name + "!")

greet("Sam")              # Hello, Sam!
greet("Sam", "Welcome")   # Welcome, Sam!
```

---

### Breaking a task into functions

Real problems are usually easier to solve as several small functions, each doing one job, rather than one long block of code.

```python
def calculate_total(amounts):
    return sum(amounts)

def apply_discount(total):
    if total > 5000:
        return total * 0.90
    return total

purchases = [1200, 3400, 2100]
total = calculate_total(purchases)
final_amount = apply_discount(total)
print("Amount to pay:", final_amount)
```

Notice: each function has one clear responsibility, and its name describes that responsibility. If the discount rule changes, only `apply_discount` needs to change.

---

### Come to class ready to answer:

1. In `add(3, 4)`, are `3` and `4` parameters or arguments?
2. What does a function return if it has no `return` statement at all?
3. Why might splitting a task into three small functions be better than writing one long function that does everything?
