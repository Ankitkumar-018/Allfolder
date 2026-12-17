# Lecture Script — Session 3.2
## Lists, Dictionaries, Tuples and Sets: Core Data Structures
**Duration: 120 minutes**

---

### 0. Cold Open (10 min)

> "So far, every variable has held exactly one value. Real data doesn't look like that — a class has 40 students, a spreadsheet has thousands of rows and several columns. Today we get four containers for holding many values at once, each suited to a different kind of problem. This is also the last stop before Pandas, which is built entirely on the ideas from today."

Live open:
```python
students = ["Ananya", "Rahul", "Priya"]
print(students[0])
print(len(students))
```
> "One variable, three values, each reachable by position. Let's build this up properly."

---

### 1. Lists — Creating, Modifying, Indexing (20 min)

**Definition:** A list is an ordered, changeable collection of values, written with square brackets.

```python
fruits = ["apple", "banana", "cherry"]
print(fruits[0])     # "apple"
print(fruits[-1])    # "cherry"
```

**Modifying — this is the key difference from strings:**
```python
fruits[1] = "blueberry"
print(fruits)   # ['apple', 'blueberry', 'cherry']

fruits.append("mango")     # add to the end
print(fruits)

fruits.remove("apple")      # remove by value
print(fruits)

print(len(fruits))           # number of items
```
> "Unlike strings, lists are **mutable** — you can change, add, or remove items after creation. This is the core reason lists exist as a separate type from strings."

---

### 2. Slicing a List (10 min)

Same rules as string slicing — reinforce the pattern, don't re-teach from scratch:
```python
numbers = [10, 20, 30, 40, 50]
print(numbers[1:3])    # [20, 30]
print(numbers[:2])      # [10, 20]
print(numbers[-2:])     # [40, 50]
```

---

### 3. 2D Lists — Rows and Columns (20 min)

**Definition:** A 2D list is a list where each item is itself a list — commonly used to represent a grid, table, or matrix.

```python
grid = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
]

print(grid[0])       # [1, 2, 3]        -- first row
print(grid[0][1])    # 2                -- row 0, column 1
print(grid[2][2])    # 9                -- row 2, column 2
```

**Live analogy:** "Think of `grid` as a spreadsheet. `grid[row]` picks a whole row; adding `[column]` picks one cell inside that row. This is *exactly* how you'll later select a cell in a Pandas DataFrame."

**Loop through a 2D list:**
```python
for row in grid:
    for value in row:
        print(value, end=" ")
    print()
```
> "A loop inside a loop — the outer loop walks row by row, the inner loop walks across each row's values."

---

### 4. Dictionaries — Key-Value Storage (25 min)

**Definition:** A dictionary stores data as key-value pairs, written with curly braces. Instead of looking something up by position (like a list), you look it up by a meaningful name — the key.

```python
student = {
    "name": "Rahul",
    "age": 22,
    "city": "Mumbai"
}

print(student["name"])    # "Rahul"
print(student["age"])      # 22
```

**Modifying:**
```python
student["age"] = 23              # update existing key
student["grade"] = "A"           # add a new key
print(student)

del student["city"]               # remove a key
print(student)
```

**Safe lookup with `.get()`** (avoids errors for missing keys):
```python
print(student.get("email"))            # None, no error
print(student.get("email", "N/A"))     # "N/A", custom default
```

**Looping through a dictionary:**
```python
for key, value in student.items():
    print(key, ":", value)
```

> "Point to the connection explicitly: a spreadsheet row with named columns — 'name', 'age', 'city' — is exactly what a dictionary represents. This maps directly onto how a single row in a Pandas DataFrame behaves."

---

### 5. Tuples — Fixed, Ordered Data (15 min)

**Definition:** A tuple is an ordered collection like a list, but immutable — once created, it cannot be changed.

```python
point = (4, 7)
print(point[0])    # 4
print(point[1])    # 7

# point[0] = 10   # TypeError -- tuples can't be modified
```

**Why use a tuple instead of a list?** Use it when the data represents a fixed, meaningful group that shouldn't change — coordinates, a date `(year, month, day)`, or a database record you don't want accidentally modified.

**Unpacking — a genuinely useful trick:**
```python
x, y = point
print(x, y)   # 4 7
```

---

### 6. Sets — Uniqueness and Membership (20 min)

**Definition:** A set is an unordered collection of unique values — duplicates are automatically removed.

```python
numbers = [1, 2, 2, 3, 3, 3, 4]
unique_numbers = set(numbers)
print(unique_numbers)   # {1, 2, 3, 4}
```

**Membership testing — very fast, a key reason to use sets:**
```python
allowed_users = {"admin", "manager", "editor"}
print("admin" in allowed_users)     # True
print("guest" in allowed_users)      # False
```

**Set operations — useful for comparing groups:**
```python
class_a = {"Rahul", "Priya", "Ananya"}
class_b = {"Priya", "Karan", "Ananya"}

print(class_a & class_b)   # intersection: {"Priya", "Ananya"}
print(class_a | class_b)   # union: all unique names from both
print(class_a - class_b)   # difference: in A but not B -> {"Rahul"}
```
> "Ask the room: how would you find students enrolled in *both* classes using plain lists and loops? Then show how one line with `&` does the same thing."

---

### 7. Choosing the Right Structure — Recap Table (10 min)

Put this comparison on screen and discuss when to reach for each:

| Structure | Ordered? | Changeable? | Duplicates? | Access by |
|---|---|---|---|---|
| List `[]` | Yes | Yes | Yes | position (index) |
| Tuple `()` | Yes | No | Yes | position (index) |
| Dictionary `{}` | Insertion order | Yes | Keys unique | key |
| Set `{}` | No | Yes | No | membership only |

---

### 8. In-Class Practice (10 min)

> **Problem:** You have a list of student records, each a dictionary with `name` and `marks`. Print the names of students who scored above 75, and build a set of all unique cities from the records.

```python
students = [
    {"name": "Rahul", "marks": 82, "city": "Mumbai"},
    {"name": "Priya", "marks": 68, "city": "Delhi"},
    {"name": "Ananya", "marks": 91, "city": "Mumbai"},
]

toppers = []
cities = set()

for record in students:
    if record["marks"] > 75:
        toppers.append(record["name"])
    cities.add(record["city"])

print("Toppers:", toppers)
print("Cities:", cities)
```

---

### 9. Wrap-Up (5 min)

Recap explicitly, and connect forward hard:
- Lists: ordered, changeable, indexed by position — your general-purpose container.
- 2D lists: rows and columns, `grid[row][col]` — the foundation for tables and matrices.
- Dictionaries: key-value pairs — the foundation for named columns and records.
- Tuples: fixed, ordered — for data that shouldn't change.
- Sets: unique values, fast membership checks, and comparison operations.

> "Every one of these ideas — indexing by position, looking up by a named key, rows and columns — is exactly what you'll be doing inside a Pandas DataFrame from the very next module onward. You haven't just learned four data structures; you've learned the vocabulary the rest of this course is written in."
