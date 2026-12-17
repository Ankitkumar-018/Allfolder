# Pre-Read — Session 1.1
## Python and Colab: Variables, Data Types, and Expressions

Read this before class (10–15 minutes). No need to memorize anything — just get familiar with the words and ideas so class moves faster.

---

### What is Google Colab?

**Definition:** Google Colab is a free website where you can write and run Python code in your browser, with nothing to install. A Colab file is called a **notebook**, and it's made of **cells** — small blocks you run one at a time.

Example of what a code cell looks like:
```python
print("Hello, world!")
```
Running this cell shows `Hello, world!` right below it. That's the entire loop you'll use all course: write code in a cell → run it → read the output.

---

### What is a variable?

**Definition:** A variable is a name that stores a value so you can use it later.

```python
age = 21
```
Think of it like a labeled storage box: `age` is the label on the box, `21` is what's inside. You can look inside the box any time by using its name, and you can replace what's inside whenever you want:

```python
age = 21
age = 22   # the box now holds 22 instead
```

---

### What is a data type?

**Definition:** A data type describes what *kind* of value a variable holds — a whole number, a decimal, text, or a true/false value. Python has four you'll use constantly:

| Type | What it holds | Example |
|---|---|---|
| `int` | whole numbers | `10`, `-3`, `0` |
| `float` | decimal numbers | `3.14`, `-0.5` |
| `str` | text (in quotes) | `"hello"`, `'Mumbai'` |
| `bool` | true or false | `True`, `False` |

You can check any value's type with the built-in `type()` function:
```python
print(type(10))       # <class 'int'>
print(type("hello"))  # <class 'str'>
```

**Why this matters:** the type decides what operations make sense. You can add two numbers, but "adding" two pieces of text does something different — it joins them together (`"Py" + "thon"` gives `"Python"`).

---

### What is an expression?

**Definition:** An expression is anything Python can evaluate to produce a single value — usually a combination of numbers/variables and operators.

**Arithmetic operators:**
```python
7 + 2   # 9   addition
7 - 2   # 5   subtraction
7 * 2   # 14  multiplication
7 / 2   # 3.5 division (always gives a float)
7 // 2  # 3   floor division (whole number result, drops remainder)
7 % 2   # 1   modulo (just the remainder)
7 ** 2  # 49  exponent (power)
```

**Comparison operators** — these don't do math, they ask a true/false question, and the answer is always a `bool`:
```python
5 > 3    # True
5 == 5   # True  (equality check — different from = !)
5 != 4   # True  (not equal)
```

> **Important distinction:** `=` assigns a value to a variable. `==` checks if two things are equal. These look similar but do completely different jobs — this is the single most common mix-up for beginners.

---

### Converting between types

**Definition:** Type conversion (or "casting") means turning a value from one type into another, using functions like `int()`, `float()`, and `str()`.

```python
int("21")      # 21   (string -> int)
str(21)        # "21" (int -> string)
float("3.14")  # 3.14 (string -> float)
```

This matters because some things in Python — like text typed into an `input()` box — always come in as strings, even if they look like numbers. If you try to do math on them without converting first, Python will complain.

---

### Printing and checking your work

**Definition:** `print()` is the function you use to display a value on the screen so you can see what your code is doing.

```python
name = "Priya"
marks = 92
print(name, marks)          # Priya 92
print("Marks:", marks)      # Marks: 92
```

Printing things as you go is the easiest way to catch mistakes early — if a value isn't what you expect, you'll see it immediately instead of guessing later.

---

### Come to class ready to answer:

1. What's the difference between `=` and `==`?
2. What type of value does `7 / 2` return? What about `7 // 2`?
3. Why might `"5" + "5"` **not** give you `10`?

We'll build on these ideas immediately, so if any of the above feels unclear, that's exactly what class is for.
