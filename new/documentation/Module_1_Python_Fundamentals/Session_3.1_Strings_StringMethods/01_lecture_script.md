# Lecture Script — Session 3.1
## Strings and String Methods
**Duration: 120 minutes**

---

### 0. Cold Open (10 min)

> "Almost no real-world data arrives clean. A customer types their name as 'RAHUL   ' with trailing spaces and shouting caps. A CSV column has 'yes', 'Yes', 'YES', 'y' mixed together. Today we get the tools to clean this up — strings are where almost every data problem starts."

Live open:
```python
messy = "   RAHUL kumar   "
clean = messy.strip().title()
print(clean)   # "Rahul Kumar"
```
> "One messy input, cleaned in one line. That's today's entire toolbox coming together immediately — let's build up to it."

---

### 1. Creating, Combining, and Indexing Strings (25 min)

**Definition:** A string is an ordered sequence of characters. "Ordered" means each character has a position, and you can access any character by that position.

```python
first = "Data"
last = "Science"
full = first + " " + last     # concatenation
print(full)                    # "Data Science"

repeated = "ha" * 3
print(repeated)                 # "hahaha"
```

**Indexing — access one character by position:**
```python
word = "Python"
print(word[0])    # 'P'   -- indexing starts at 0
print(word[5])    # 'n'
print(word[-1])   # 'n'   -- negative indexing counts from the end
print(word[-6])   # 'P'
```
> "Draw this on the board: `P y t h o n` with indices `0 1 2 3 4 5` above and `-6 -5 -4 -3 -2 -1` below. Negative indexing is just 'count from the end' — very useful when you don't know the exact length."

**Strings are immutable — demonstrate the error deliberately:**
```python
word = "Python"
word[0] = "J"   # TypeError: 'str' object does not support item assignment
```
> "You can't change a string in place. You can only build a *new* string from pieces of the old one."

---

### 2. Common String Methods (30 min)

**Definition:** A string method is a built-in function attached to a string (called with `.method_name()`) that returns a new, transformed string or piece of information — it never changes the original.

**Case methods:**
```python
name = "raHUL Kumar"
print(name.upper())       # "RAHUL KUMAR"
print(name.lower())       # "rahul kumar"
print(name.title())       # "Rahul Kumar"
```

**Cleaning whitespace:**
```python
raw = "   hello world   "
print(raw.strip())    # "hello world"      -- removes both ends
print(raw.lstrip())   # "hello world   "   -- left only
print(raw.rstrip())   # "   hello world"   -- right only
```

**Searching and checking:**
```python
email = "student@example.com"
print(email.startswith("student"))   # True
print(email.endswith(".com"))         # True
print("@" in email)                    # True
print(email.find("@"))                 # 7 -- index where "@" begins
```

**Replacing:**
```python
sentence = "I like cats"
print(sentence.replace("cats", "dogs"))   # "I like dogs"
```

**Splitting and joining — critically important, spend extra time:**
```python
csv_row = "Rahul,22,Mumbai"
fields = csv_row.split(",")
print(fields)   # ['Rahul', '22', 'Mumbai']

words = ["Data", "Science", "Rocks"]
sentence = " ".join(words)
print(sentence)   # "Data Science Rocks"
```
> "`split` breaks one string into a list of pieces. `join` does the reverse — glues a list of strings back together with a separator. You'll use `split` constantly when reading raw text data line by line."

**Checking content type:**
```python
print("123".isdigit())     # True
print("abc".isalpha())     # True
print("abc123".isalnum())  # True
```

---

### 3. Slicing Strings (25 min)

**Definition:** Slicing extracts a *range* of characters from a string using `string[start:stop]`, where `start` is included and `stop` is excluded — same "up to but not including" rule as `range()`.

```python
word = "Programming"
print(word[0:4])    # "Prog"
print(word[4:])     # "ramming"   -- omit stop, goes to the end
print(word[:4])     # "Prog"      -- omit start, goes from the beginning
print(word[-4:])    # "ming"      -- last 4 characters
```

**Step in slicing (brief, useful trick):**
```python
print(word[::2])    # "Pormig"  -- every 2nd character
print(word[::-1])   # "gnimmargorP" -- reversed string!
```
> "Reversing a string with `[::-1]` is a classic trick — worth remembering, even if the mechanism (negative step) feels like magic right now."

**Connect back to `range()`:** "Same rule as `range(4, 8)` — stop is exclusive. Once this clicks for one, it clicks for both."

---

### 4. Applying String Operations to Messy Data (25 min)

Walk through this live as a realistic mini-pipeline:

> **Problem:** You receive a list of raw survey responses about satisfaction. Clean each one — strip whitespace, lowercase it — and count how many say "yes".

```python
responses = ["  Yes ", "NO", "yes", "Yes  ", " no", "YES"]

yes_count = 0
for response in responses:
    cleaned = response.strip().lower()
    if cleaned == "yes":
        yes_count += 1

print("Yes count:", yes_count)
```
> "Notice this combines everything from Module 1 so far: a loop, an `if`, and now string methods. This is exactly the shape of real data-cleaning code you'll write throughout this course."

**Second example — parsing a structured line of text:**
```python
record = "Rahul Kumar, 22, Mumbai"
parts = record.split(",")
name = parts[0].strip()
age = int(parts[1].strip())
city = parts[2].strip()
print(f"{name} is {age} years old and lives in {city}.")
```

---

### 5. In-Class Practice (10 min)

> **Problem:** Given a full name as one string (e.g., `"ananya  SHARMA"`), produce a clean, properly capitalized version, and also print just the first name.

```python
full_name = "ananya  SHARMA"
clean_name = " ".join(full_name.split()).title()
first_name = clean_name.split()[0]
print(clean_name)
print(first_name)
```
> "`full_name.split()` with no argument splits on any amount of whitespace and drops extra spaces — a handy default worth pointing out."

---

### 6. Wrap-Up (5 min)

Recap explicitly:
- Strings are ordered, immutable sequences — index with `[]`, slice with `[start:stop]`.
- Methods like `.strip()`, `.lower()`, `.replace()`, `.split()`, `.join()` clean and transform text without changing the original.
- Slicing follows the same "stop is exclusive" rule as `range()`.

> "Strings gave us one flat sequence of characters. Next session, we scale up to sequences of *anything* — lists, dictionaries, tuples, and sets — the data structures that will carry us straight into Pandas."
