# Python Core Data Structures: Complete Guide

## 1. LISTS

### What are Lists?
- Ordered, mutable collection of items
- Can contain mixed data types
- Use square brackets `[]`
- Indexed starting from 0

```python
# Creating lists
my_list = [1, 2, 3, 4, 5]
mixed_list = [1, "hello", 3.14, True, None]
empty_list = []

# Accessing elements
my_list[0]      # 1
my_list[-1]     # 5 (last element)
my_list[1:3]    # [2, 3] (slicing)
```

### List Operations
```python
# Adding elements
my_list.append(6)          # Add at end: [1, 2, 3, 4, 5, 6]
my_list.insert(0, 0)       # Insert at position: [0, 1, 2, 3, 4, 5, 6]
my_list.extend([7, 8])     # Extend with iterable: [0, 1, 2, 3, 4, 5, 6, 7, 8]

# Removing elements
my_list.remove(3)          # Remove by value
my_list.pop()              # Remove last element
my_list.pop(0)             # Remove by index

# Other operations
my_list.sort()             # Sort in place
my_list.reverse()          # Reverse in place
len(my_list)               # Length
sum(my_list)               # Sum (if numeric)
max(my_list), min(my_list) # Max and min
```

### Mutability
```python
# Lists are MUTABLE - you can change them after creation
original = [1, 2, 3]
original[0] = 99           # Changes the list: [99, 2, 3]

# But assignment creates references, not copies!
list_a = [1, 2, 3]
list_b = list_a
list_b[0] = 99             # Changes both! list_a is also [99, 2, 3]

# To create a true copy:
list_c = list_a.copy()     # Shallow copy
list_d = list_a[:]         # Shallow copy with slicing
```

### Slicing
```python
my_list = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

# Basic slicing: list[start:end:step]
my_list[2:5]       # [2, 3, 4] (start to end-1)
my_list[:5]        # [0, 1, 2, 3, 4] (from beginning)
my_list[5:]        # [5, 6, 7, 8, 9] (to end)
my_list[::2]       # [0, 2, 4, 6, 8] (every 2nd element)
my_list[::-1]      # [9, 8, 7, 6, 5, 4, 3, 2, 1, 0] (reverse)
my_list[-3:]       # [7, 8, 9] (last 3 elements)
```

### Nesting
```python
nested_list = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
]

nested_list[0]      # [1, 2, 3]
nested_list[0][1]   # 2
nested_list[2][2]   # 9

# Iterating through nested lists
for row in nested_list:
    for item in row:
        print(item)
```

---

## 2. TUPLES

### What are Tuples?
- Ordered, **immutable** collection
- Use parentheses `()`
- Cannot be changed after creation
- Slightly faster than lists for lookups
- Can be used as dictionary keys

```python
# Creating tuples
my_tuple = (1, 2, 3, 4, 5)
single_element = (1,)    # Note the comma!
empty_tuple = ()
mixed_tuple = (1, "hello", 3.14)

# Accessing elements (like lists)
my_tuple[0]         # 1
my_tuple[-1]        # 5
my_tuple[1:3]       # (2, 3)
```

### Tuple Operations
```python
my_tuple = (1, 2, 3, 4, 5)

# Read-only operations
len(my_tuple)       # 5
max(my_tuple)       # 5
min(my_tuple)       # 1
sum(my_tuple)       # 15
my_tuple.count(2)   # 1
my_tuple.index(3)   # 2

# These DON'T work with tuples:
# my_tuple[0] = 99          # ERROR: tuples are immutable
# my_tuple.append(6)        # ERROR
```

### Immutability
```python
# Tuples cannot be changed
my_tuple = (1, 2, 3)
# my_tuple[0] = 99  # TypeError: 'tuple' object does not support item assignment

# But if a tuple contains a list, the list can be modified
my_tuple = (1, [2, 3], 4)
my_tuple[1][0] = 99      # Changes to (1, [99, 3], 4)  <- list inside is mutable
```

---

## 3. SETS

### What are Sets?
- Unordered, mutable collection
- Contains **unique** elements only
- Use curly braces `{}`
- No duplicates allowed
- Very fast for membership testing

```python
# Creating sets
my_set = {1, 2, 3, 4, 5}
my_set = {1, 1, 2, 2, 3}  # Duplicates removed: {1, 2, 3}
empty_set = set()          # Note: {} creates a dict, not a set!

# Sets are unordered
my_set[0]                  # ERROR: cannot index sets
```

### Set Operations
```python
set_a = {1, 2, 3, 4}
set_b = {3, 4, 5, 6}

# Adding/Removing
set_a.add(5)               # {1, 2, 3, 4, 5}
set_a.remove(2)            # {1, 3, 4, 5} - raises error if not found
set_a.discard(2)           # {1, 3, 4, 5} - no error if not found
set_a.pop()                # Removes and returns arbitrary element

# Set operations
set_a.union(set_b)         # {1, 2, 3, 4, 5, 6} or set_a | set_b
set_a.intersection(set_b)  # {3, 4} or set_a & set_b
set_a.difference(set_b)    # {1, 2} or set_a - set_b
set_a.symmetric_difference(set_b)  # {1, 2, 5, 6} or set_a ^ set_b

# Membership
3 in set_a                 # True
10 in set_a                # False
```

### Use Cases for Sets
```python
# Remove duplicates
numbers = [1, 2, 2, 3, 3, 3, 4]
unique_numbers = set(numbers)  # {1, 2, 3, 4}
unique_numbers = list(unique_numbers)  # Back to list

# Check if element exists (faster than in list)
if 3 in my_set:
    print("Found!")
```

---

## 4. DICTIONARIES

### What are Dictionaries?
- Unordered, mutable collection of **key-value pairs**
- Keys must be unique and immutable
- Values can be any type
- Use curly braces `{}`
- Extremely fast for lookups

```python
# Creating dictionaries
my_dict = {"name": "Alice", "age": 25, "city": "NYC"}
my_dict = {1: "one", 2: "two", 3: "three"}

# Accessing values
my_dict["name"]            # "Alice"
my_dict.get("name")        # "Alice"
my_dict.get("country", "Unknown")  # "Unknown" (default if not found)

# Accessing keys and values
my_dict.keys()             # dict_keys(['name', 'age', 'city'])
my_dict.values()           # dict_values(['Alice', 25, 'NYC'])
my_dict.items()            # dict_items([('name', 'Alice'), ('age', 25), ('city', 'NYC')])
```

### Dictionary Operations
```python
my_dict = {"name": "Alice", "age": 25}

# Adding/Updating
my_dict["city"] = "NYC"                    # Add new key
my_dict["age"] = 26                        # Update existing
my_dict.update({"country": "USA", "age": 27})  # Update multiple

# Removing
del my_dict["city"]                        # Delete (raises error if not found)
my_dict.pop("name")                        # Remove and return value
my_dict.pop("name", "Unknown")             # With default value
my_dict.clear()                            # Remove all items

# Checking
"name" in my_dict                          # True (checks keys only)
"Alice" in my_dict.values()                # True (checks values)
```

### Nesting
```python
# Dictionary with nested structures
student = {
    "name": "Alice",
    "grades": [95, 87, 92],              # List as value
    "address": {                          # Dict as value
        "street": "123 Main St",
        "city": "NYC"
    }
}

# Accessing nested data
student["grades"][0]                   # 95
student["address"]["city"]             # "NYC"
```

### Dictionary Comprehension
```python
# Create dictionaries efficiently
squares = {x: x**2 for x in range(5)}  # {0: 0, 1: 1, 2: 4, 3: 9, 4: 16}
```

---

## 5. UNPACKING

### Basic Unpacking
```python
# List unpacking
numbers = [1, 2, 3]
a, b, c = numbers          # a=1, b=2, c=3

# Tuple unpacking
coordinates = (10, 20)
x, y = coordinates         # x=10, y=20

# Extended unpacking
numbers = [1, 2, 3, 4, 5]
first, *middle, last = numbers  # first=1, middle=[2,3,4], last=5
```

### Dictionary Unpacking
```python
dict1 = {"a": 1, "b": 2}
dict2 = {"c": 3, "d": 4}

# Merge dictionaries (Python 3.9+)
merged = {**dict1, **dict2}  # {"a": 1, "b": 2, "c": 3, "d": 4}

# Unpack in function calls
def greet(name, age):
    print(f"{name} is {age} years old")

person = {"name": "Alice", "age": 25}
greet(**person)  # Alice is 25 years old
```

### Tuple Unpacking in Loops
```python
pairs = [(1, 'a'), (2, 'b'), (3, 'c')]
for num, letter in pairs:
    print(f"{num}: {letter}")
```

---

## 6. ENUMERATE & ZIP

### Enumerate
Returns index and value pairs

```python
fruits = ["apple", "banana", "cherry"]

# Get both index and value
for i, fruit in enumerate(fruits):
    print(f"{i}: {fruit}")
# Output:
# 0: apple
# 1: banana
# 2: cherry

# Custom starting index
for i, fruit in enumerate(fruits, start=1):
    print(f"{i}: {fruit}")
# Output:
# 1: apple
# 2: banana
# 3: cherry

# Create a dictionary from enumerated list
fruit_dict = {i: fruit for i, fruit in enumerate(fruits)}
# {0: 'apple', 1: 'banana', 2: 'cherry'}
```

### Zip
Combines multiple iterables element-wise

```python
numbers = [1, 2, 3]
letters = ['a', 'b', 'c']

# Combine two lists
for num, letter in zip(numbers, letters):
    print(f"{num}: {letter}")
# Output:
# 1: a
# 2: b
# 3: c

# Create dictionary from two lists
my_dict = dict(zip(keys, values))

# Zip with different lengths (stops at shortest)
numbers = [1, 2, 3, 4, 5]
letters = ['a', 'b', 'c']
zipped = list(zip(numbers, letters))  # [(1, 'a'), (2, 'b'), (3, 'c')]

# Unzip (transpose)
pairs = [(1, 'a'), (2, 'b'), (3, 'c')]
numbers, letters = zip(*pairs)  # numbers=(1,2,3), letters=('a','b','c')
```

---

## COMPARISON TABLE

| Feature | List | Tuple | Set | Dict |
|---------|------|-------|-----|------|
| Ordered | ✓ | ✓ | ✗ | ✓ (Python 3.7+) |
| Mutable | ✓ | ✗ | ✓ | ✓ |
| Duplicates | ✓ | ✓ | ✗ | Keys unique |
| Indexed | ✓ | ✓ | ✗ | By key |
| Speed (lookup) | Slow | Slow | Fast | Fast |
| Use as dict key | ✗ | ✓ | ✗ | ✗ |

---

# 15 PRACTICE PROBLEMS

## Problem 1: Average of a List
**Difficulty:** Easy

Find the average of all numbers in a list.

```python
def avg_list(numbers):
    """Return the average of a list of numbers."""
    pass

# Test
print(avg_list([1, 2, 3, 4, 5]))  # 3.0
print(avg_list([10, 20, 30]))     # 20.0
```

**Solution:**
```python
def avg_list(numbers):
    return sum(numbers) / len(numbers) if numbers else 0
```

---

## Problem 2: List Slicing
**Difficulty:** Easy

Reverse a list using slicing.

```python
def reverse_list(items):
    """Return reversed list."""
    pass

# Test
print(reverse_list([1, 2, 3, 4, 5]))  # [5, 4, 3, 2, 1]
```

**Solution:**
```python
def reverse_list(items):
    return items[::-1]
```

---

## Problem 3: Remove Duplicates
**Difficulty:** Easy

Remove duplicates from a list while preserving order.

```python
def remove_duplicates(items):
    """Remove duplicates while preserving order."""
    pass

# Test
print(remove_duplicates([1, 2, 2, 3, 3, 3, 4]))  # [1, 2, 3, 4]
```

**Solution:**
```python
def remove_duplicates(items):
    seen = set()
    result = []
    for item in items:
        if item not in seen:
            seen.add(item)
            result.append(item)
    return result
```

---

## Problem 4: Find Common Elements
**Difficulty:** Easy

Find common elements between two lists.

```python
def find_common(list1, list2):
    """Find elements common to both lists."""
    pass

# Test
print(find_common([1, 2, 3, 4], [3, 4, 5, 6]))  # {3, 4} or [3, 4]
```

**Solution:**
```python
def find_common(list1, list2):
    return list(set(list1) & set(list2))
```

---

## Problem 5: Dictionary from Lists
**Difficulty:** Easy

Create a dictionary from two lists (keys and values).

```python
def make_dict(keys, values):
    """Create dict from two lists."""
    pass

# Test
print(make_dict(['a', 'b', 'c'], [1, 2, 3]))  # {'a': 1, 'b': 2, 'c': 3}
```

**Solution:**
```python
def make_dict(keys, values):
    return dict(zip(keys, values))
```

---

## Problem 6: Count Word Frequency
**Difficulty:** Easy

Count frequency of each word in a list.

```python
def word_freq(words):
    """Count frequency of each word."""
    pass

# Test
print(word_freq(['apple', 'banana', 'apple', 'cherry', 'banana', 'banana']))
# {'apple': 2, 'banana': 3, 'cherry': 1}
```

**Solution:**
```python
def word_freq(words):
    freq = {}
    for word in words:
        freq[word] = freq.get(word, 0) + 1
    return freq
```

---

## Problem 7: Nested List Sum
**Difficulty:** Easy

Sum all numbers in a nested list.

```python
def nested_sum(nested_list):
    """Sum all numbers in nested list."""
    pass

# Test
print(nested_sum([[1, 2], [3, 4], [5, 6]]))  # 21
```

**Solution:**
```python
def nested_sum(nested_list):
    total = 0
    for sublist in nested_list:
        for num in sublist:
            total += num
    return total
```

---

## Problem 8: Tuple to Dictionary
**Difficulty:** Easy

Convert list of tuples to dictionary.

```python
def tuples_to_dict(tuple_list):
    """Convert list of (key, value) tuples to dict."""
    pass

# Test
print(tuples_to_dict([('a', 1), ('b', 2), ('c', 3)]))
# {'a': 1, 'b': 2, 'c': 3}
```

**Solution:**
```python
def tuples_to_dict(tuple_list):
    return dict(tuple_list)
```

---

## Problem 9: Merge Dictionaries
**Difficulty:** Easy

Merge two dictionaries.

```python
def merge_dicts(dict1, dict2):
    """Merge two dictionaries."""
    pass

# Test
print(merge_dicts({'a': 1, 'b': 2}, {'c': 3, 'd': 4}))
# {'a': 1, 'b': 2, 'c': 3, 'd': 4}
```

**Solution:**
```python
def merge_dicts(dict1, dict2):
    return {**dict1, **dict2}
    # or: return dict1 | dict2  (Python 3.9+)
```

---

## Problem 10: Enumerate with Index
**Difficulty:** Easy

Print each element with its index.

```python
def print_with_index(items):
    """Print each item with its index."""
    pass

# Test
print_with_index(['a', 'b', 'c'])
# Output:
# 0: a
# 1: b
# 2: c
```

**Solution:**
```python
def print_with_index(items):
    for i, item in enumerate(items):
        print(f"{i}: {item}")
```

---

## Problem 11: Find Pairs with Sum
**Difficulty:** Medium

Find all pairs in a list that sum to a target value.

```python
def find_pairs(numbers, target):
    """Find all pairs that sum to target."""
    pass

# Test
print(find_pairs([1, 5, 7, -1, 5], 6))  # [(1, 5), (7, -1)] or similar
```

**Solution:**
```python
def find_pairs(numbers, target):
    pairs = []
    seen = set()
    for num in numbers:
        complement = target - num
        if complement in seen:
            pairs.append((complement, num))
        seen.add(num)
    return pairs
```

---

## Problem 12: Transpose Matrix
**Difficulty:** Medium

Transpose a 2D list (matrix).

```python
def transpose(matrix):
    """Transpose a matrix."""
    pass

# Test
matrix = [[1, 2, 3], [4, 5, 6]]
print(transpose(matrix))  # [[1, 4], [2, 5], [3, 6]]
```

**Solution:**
```python
def transpose(matrix):
    return [list(row) for row in zip(*matrix)]
```

---

## Problem 13: Most Frequent Element
**Difficulty:** Medium

Find the most frequently occurring element in a list.

```python
def most_frequent(items):
    """Find most frequent element."""
    pass

# Test
print(most_frequent([1, 1, 1, 2, 2, 3]))  # 1
```

**Solution:**
```python
def most_frequent(items):
    return max(set(items), key=items.count)
    # or using dict:
    # freq = {}
    # for item in items:
    #     freq[item] = freq.get(item, 0) + 1
    # return max(freq, key=freq.get)
```

---

## Problem 14: List Unpacking
**Difficulty:** Medium

Unpack a list into individual variables and a remainder.

```python
def unpack_list(items):
    """Unpack list: first, *middle, last"""
    pass

# Test
result = unpack_list([1, 2, 3, 4, 5])
print(result)  # (1, [2, 3, 4], 5)
```

**Solution:**
```python
def unpack_list(items):
    first, *middle, last = items
    return (first, middle, last)
```

---

## Problem 15: Dictionary Filtering
**Difficulty:** Medium

Filter a dictionary by values (keep only values > threshold).

```python
def filter_dict(dictionary, threshold):
    """Keep only key-value pairs where value > threshold."""
    pass

# Test
print(filter_dict({'a': 10, 'b': 5, 'c': 15, 'd': 3}, 7))
# {'a': 10, 'c': 15}
```

**Solution:**
```python
def filter_dict(dictionary, threshold):
    return {k: v for k, v in dictionary.items() if v > threshold}
```

---

## BONUS: Quick Reference Cheat Sheet

```python
# LISTS
my_list = [1, 2, 3]
my_list.append(4)
my_list[0] = 99
my_list[1:3]  # Slicing
len(my_list)

# TUPLES
my_tuple = (1, 2, 3)
my_tuple[0]
# my_tuple[0] = 99  # ERROR - immutable

# SETS
my_set = {1, 2, 3}
my_set.add(4)
my_set.remove(1)
my_set & {2, 3, 4}  # Intersection

# DICTIONARIES
my_dict = {"a": 1, "b": 2}
my_dict["a"]
my_dict["c"] = 3
del my_dict["a"]
my_dict.get("a", "default")

# UNPACKING
a, b, c = [1, 2, 3]
first, *rest, last = [1, 2, 3, 4, 5]

# ENUMERATE
for i, item in enumerate(items):
    print(i, item)

# ZIP
for a, b in zip(list1, list2):
    print(a, b)
```

---

## Next Steps

1. **Understand** each concept thoroughly
2. **Type out** all the examples yourself
3. **Modify** examples to explore edge cases
4. **Solve** all 15 problems without looking at solutions
5. **Practice** on [HackerRank Python](https://www.hackerrank.com/domains/python)
6. **Challenge yourself** by creating variations

Good luck with your learning! 🚀