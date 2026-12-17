# Pre-Read — Session 3.1
## Strings and String Methods

Read before class (10–15 minutes).

---

### What is a string?

**Definition:** A string is an ordered sequence of characters. "Ordered" means each character sits at a specific position (an index), and you can access it directly.

```python
first = "Data"
last = "Science"
full = first + " " + last     # "Data Science"  -- concatenation
repeated = "ha" * 3            # "hahaha"
```

### Indexing

```python
word = "Python"
word[0]    # 'P'   -- indexing starts at 0
word[-1]   # 'n'   -- negative index counts from the end
```

**Strings are immutable:** once created, you can't change a character in place (`word[0] = "J"` raises an error). You can only build a *new* string out of pieces of the old one.

---

### Common string methods

**Definition:** a string method is a built-in function attached to a string, called with `.method_name()`. It returns a new value — it never modifies the original string.

```python
name = "raHUL Kumar"
name.upper()     # "RAHUL KUMAR"
name.lower()     # "rahul kumar"
name.title()     # "Rahul Kumar"

raw = "   hello world   "
raw.strip()      # "hello world" -- removes leading/trailing whitespace

email = "student@example.com"
email.startswith("student")   # True
email.endswith(".com")         # True
"@" in email                    # True

sentence = "I like cats"
sentence.replace("cats", "dogs")   # "I like dogs"
```

**`split` and `join` — used constantly with real data:**
```python
csv_row = "Rahul,22,Mumbai"
fields = csv_row.split(",")        # ['Rahul', '22', 'Mumbai']

words = ["Data", "Science", "Rocks"]
" ".join(words)                     # "Data Science Rocks"
```
`split` breaks a string apart into a list; `join` glues a list back into one string, using whatever separator you call it on.

---

### Slicing strings

**Definition:** Slicing extracts a *range* of characters using `string[start:stop]`. `start` is included, `stop` is excluded — the same rule as `range()`.

```python
word = "Programming"
word[0:4]    # "Prog"
word[4:]     # "ramming"   -- omit stop, goes to the end
word[:4]     # "Prog"      -- omit start, goes from the beginning
word[-4:]    # "ming"      -- last 4 characters
word[::-1]   # "gnimmargorP" -- reversed string
```

---

### Applying this to messy data

```python
responses = ["  Yes ", "NO", "yes", "Yes  ", " no", "YES"]

yes_count = 0
for response in responses:
    cleaned = response.strip().lower()
    if cleaned == "yes":
        yes_count += 1

print("Yes count:", yes_count)
```
This combines a loop, a conditional, and string methods — the shape of most real data-cleaning code.

---

### Come to class ready to answer:

1. What does `"hello"[1:4]` return?
2. Why can't you write `my_string[0] = "X"`?
3. If you have `"a,b,c,d"`, what does `.split(",")` give you, and how would you turn that back into a single string separated by spaces?
