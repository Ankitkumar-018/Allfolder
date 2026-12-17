# Pre-Read — Session 3.2
## Lists, Dictionaries, Tuples and Sets: Core Data Structures

Read before class (10–15 minutes). This is the last stop before Pandas — the ideas here are the direct foundation for it.

---

### Lists — ordered and changeable

**Definition:** A list is an ordered, changeable collection of values, written with square brackets.

```python
fruits = ["apple", "banana", "cherry"]
fruits[0]     # "apple"
fruits[-1]    # "cherry"

fruits[1] = "blueberry"   # modify in place
fruits.append("mango")     # add to the end
fruits.remove("apple")      # remove by value
len(fruits)                  # number of items
```
**Key difference from strings:** lists are **mutable** — you can change them after creation.

**Slicing** works the same way as with strings:
```python
numbers = [10, 20, 30, 40, 50]
numbers[1:3]   # [20, 30]
```

---

### 2D lists — rows and columns

**Definition:** A 2D list is a list where each item is itself a list — used for grids, tables, and matrices.

```python
grid = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
]

grid[0]       # [1, 2, 3]  -- first row
grid[0][1]    # 2           -- row 0, column 1
```
Think of `grid` as a spreadsheet: `grid[row]` picks a whole row, adding `[column]` picks one cell. **This is exactly how selecting a cell works in a Pandas DataFrame later in the course.**

---

### Dictionaries — key-value storage

**Definition:** A dictionary stores data as key-value pairs, written with curly braces. You look up a value by a meaningful key instead of a position.

```python
student = {"name": "Rahul", "age": 22, "city": "Mumbai"}
student["name"]     # "Rahul"

student["age"] = 23        # update
student["grade"] = "A"     # add new key
del student["city"]         # remove

student.get("email", "N/A")   # safe lookup with a default

for key, value in student.items():
    print(key, ":", value)
```
A dictionary is like one spreadsheet row with named columns — this is exactly what a row in a Pandas DataFrame looks like.

---

### Tuples — fixed, ordered data

**Definition:** A tuple is an ordered collection like a list, but immutable — it can't be changed after creation.

```python
point = (4, 7)
point[0]    # 4
# point[0] = 10   # TypeError

x, y = point   # unpacking
```
Use a tuple when data represents a fixed group that shouldn't change — coordinates, a `(year, month, day)` date, a record you don't want accidentally modified.

---

### Sets — uniqueness and membership

**Definition:** A set is an unordered collection of unique values — duplicates are automatically removed.

```python
numbers = [1, 2, 2, 3, 3, 3, 4]
set(numbers)   # {1, 2, 3, 4}

allowed_users = {"admin", "manager", "editor"}
"admin" in allowed_users   # True -- very fast check

class_a = {"Rahul", "Priya", "Ananya"}
class_b = {"Priya", "Karan", "Ananya"}
class_a & class_b   # intersection: {"Priya", "Ananya"}
class_a | class_b   # union: all unique names
class_a - class_b   # difference: in A but not B
```

---

### Choosing the right structure

| Structure | Ordered? | Changeable? | Duplicates? | Access by |
|---|---|---|---|---|
| List `[]` | Yes | Yes | Yes | position |
| Tuple `()` | Yes | No | Yes | position |
| Dictionary `{}` | Insertion order | Yes | Keys unique | key |
| Set `{}` | No | Yes | No | membership only |

---

### Come to class ready to answer:

1. What's the main difference between a list and a tuple?
2. If `grid = [[1,2],[3,4]]`, what does `grid[1][0]` give you?
3. If you have two lists of names with some overlap, how would a set help you find the names common to both?
