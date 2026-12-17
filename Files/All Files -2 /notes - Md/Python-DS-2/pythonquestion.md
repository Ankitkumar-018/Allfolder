

**Question : 1**
You have a list of customer ratings. What Python function would you use to find the average?

**Options:**
(a) `sum(ratings) / len(ratings)`
(b) `average(ratings)`
(c) `ratings.mean()`
(d) `mean(ratings)`

**Answer:**
(a) `sum(ratings) / len(ratings)`

**Explanation:**
`sum(ratings) / len(ratings)` is the correct way to calculate average using built-in Python functions. The other options require external libraries or are invalid.


--------

**Question: 2**
You want to loop through each element of a list named `prices`. Which is correct?

**Options:**
(a) `for price in prices:`
(b) `for prices in price:`
(c) `each price in prices`
(d) `loop prices:`

**Answer:**
(a) `for price in prices:`

**Explanation:**
Option (a) uses correct Python syntax for iterating through each element in a list. Other options are syntactically incorrect.

------

**Question: 3**
A list of monthly sales is stored in `sales = [1200, 1300, 1100, 1500]`. Which code calculates total sales?

**Options:**
(a) `sales.sum()`
(b) `sum(sales)`
(c) `total(sales)`
(d) `add(sales)`

**Answer:**
(b) `sum(sales)`

**Explanation:**
`sum(sales)` is the correct built-in Python function to calculate the total of all values in a list. Other options are either incorrect or not built-in functions.

-----

**Question: 4**
Which Python data type is most appropriate to store employee details like ID, name, and department?

**Options:**
(a) List
(b) Dictionary
(c) Tuple
(d) Set

**Answer:**
(b) Dictionary

**Explanation:**
A dictionary allows you to store key-value pairs, making it ideal for structured data like employee details (`{"id": 101, "name": "Alice", "department": "HR"}`).

------
**Question: 5**
What will be the output of the following Python code snippet?

```python
for i in [1, 2, 3, 4][::-1]:
    print(i, end=' ')
```

**Options:**
(a) `4 3 2 1`
(b) `error`
(c) `1 2 3 4`
(d) `none of the mentioned`

**Answer:**
(a) `4 3 2 1`

**Explanation:**
The slicing `[::-1]` reverses the list `[1, 2, 3, 4]`, so the loop prints the elements in reverse order.

-----

**Question: 6**
What will be the output of the following Python program?

```python
z = set('abc')
z.add('san')
z.update(set(['p', 'q']))
print(z)
```

**Options:**
(a) `{'a', 'c', 'c', 'p', 'q', 's', 'a', 'n'}`
(b) `{'abc', 'p', 'q', 'san'}`
(c) `{'a', 'b', 'c', 'p', 'q', 'san'}`
(d) `{'a', 'b', 'c', ['p', 'q'], 'san'}`

**Answer:**
(c) `{'a', 'b', 'c', 'p', 'q', 'san'}`

**Explanation:**

* `set('abc')` creates `{'a', 'b', 'c'}`
* `.add('san')` adds the whole string `'san'` as a single element
* `.update(set(['p', 'q']))` adds `'p'` and `'q'` to the set
  So the final set contains: `'a', 'b', 'c', 'p', 'q', 'san'`
  Note: Sets do not allow duplicates and do not maintain order.

-----
**Question: 7**
What will be the output of the following Python program?

```python
i = 0  
while i < 5:  
    print(i)  
    i += 1  
    if i == 3:  
        break  
else:  
    print(0)
```

**Options:**
(a) `error`
(b)

```
0  
1  
2  
3  
0  
```

(c)

```
0  
1  
2  
```

(d) `none of the mentioned`

**Answer:**
(c)

```
0  
1  
2
```

**Explanation:**
The loop prints `0`, `1`, `2`. When `i` becomes `3`, the `break` statement is executed.
**The `else` block in a `while` loop runs only if the loop is not exited by `break`,** so in this case, `else: print(0)` is **skipped**.

-------
**Question: 8**
What will be the output of the following Python code snippet?

```python
print(['hello', 'morning'][bool('')])
```

**Options:**
(a) `error`
(b) `no output`
(c) `hello`
(d) `morning`

**Answer:**
(c) `hello`

**Explanation:**

* `bool('')` returns `False`, which is equivalent to `0`
* So the expression becomes: `['hello', 'morning'][0]`
* This accesses the first element: `'hello'`

-----

**Question: 9**
What will be the output of the following Python code snippet?

```python
print(not(10 < 20) and not(10 > 30))
```

**Options:**
(a) True
(b) False
(c) Error
(d) No output

**Answer:**
**(b) False**

**Explanation:**

* `10 < 20` is **True**, so `not(10 < 20)` → **False**
* `10 > 30` is **False**, so `not(10 > 30)` → **True**
* Final expression: `False and True` → **False**

-----
**Question: 10**
What will be the output of the `"hello" + 1 + 2 + 3`?

**Options:**
(a) `hello123`
(b) `hello`
(c) `Error`
(d) `hello6`

**Answer:**
**(c) Error**

**Explanation:**
You cannot directly add a string (`"hello"`) with integers (`1`, `2`, `3`) in Python. It will raise a `TypeError`.
To concatenate numbers with a string, you must explicitly convert them using `str()`.


-----


### **Coding question - 1 :**

 **Check If a Sentence is a Pangram**



Write a function that checks whether a given sentence is a **pangram**.
A pangram is a sentence that contains **every letter of the English alphabet at least once**, regardless of case.

---

### **Input:**

* A single string `s` (the sentence to check)

---

### **Output:**

* Return `"Pangram"` if the sentence contains all 26 letters
* Otherwise, return `"Not Pangram"`

---

### **Example:**

```python
Input: "The quick brown fox jumps over the lazy dog"
Output: "Pangram"

Input: "Hello world"
Output: "Not Pangram"
```



---

### **Coding question - 2 :**

 **Find Maximum Difference Between Two Elements in a List**



Write a Python program to find the **maximum difference** between **any two elements** in a list such that the **larger element appears after the smaller one**.

---

### **Input:**

* A list of integers `nums`

---

### **Output:**

* Return an integer representing the **maximum difference**
* If no such pair exists (e.g., list is empty or has one element), return `0`

---

### **Example:**

```python
Input: [2, 3, 10, 6, 4, 8, 1]
Output: 8   # (10 - 2)

Input: [7, 9, 5, 6, 3, 2]
Output: 2   # (9 - 7)

Input: [10, 9, 8, 7]
Output: 0   # No larger element after a smaller one
```

