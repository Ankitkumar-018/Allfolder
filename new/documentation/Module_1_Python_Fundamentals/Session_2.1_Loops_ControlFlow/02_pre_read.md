# Pre-Read — Session 2.1
## Repeating Work: Loops and Control Flow

Read before class (10–15 minutes).

---

### What is a `for` loop?

**Definition:** A `for` loop repeats a block of code once for each item in a sequence.

```python
for i in range(5):
    print(i)
```
Output: `0 1 2 3 4`

**Important:** `range(5)` produces 5 numbers, starting at `0` and stopping **before** `5`. This "starts at 0, stops one short" pattern is the most common early mix-up — expect to spend time on it in class.

```python
for i in range(2, 8):      # start=2, stop=8 (exclusive)
    print(i)                # 2 3 4 5 6 7

for i in range(0, 10, 2):   # start, stop, step
    print(i)                # 0 2 4 6 8
```

A `for` loop can also go directly over the items of a sequence, no index needed:
```python
for fruit in ["apple", "banana", "cherry"]:
    print(fruit)
```

---

### What is a `while` loop?

**Definition:** A `while` loop repeats a block of code as long as a condition stays `True`. Unlike `for`, there's no automatic count — you're responsible for making the condition eventually become False.

```python
count = 0
while count < 5:
    print(count)
    count = count + 1
```

**Danger — the infinite loop:** if you forget to update the variable that the condition depends on, the loop never stops:
```python
count = 0
while count < 5:
    print(count)
    # forgot: count = count + 1
```
This runs forever until you manually interrupt it. Before writing any `while` loop, ask: "what makes this condition eventually False?"

**When to use which:** use `for` when you know how many times to repeat, or you're going through a known collection. Use `while` when you're repeating until some condition changes — e.g. "keep asking until the user types quit."

---

### `break` and `continue`

**Definition:** `break` exits a loop immediately and completely. `continue` skips the rest of the current pass and moves to the next one — the loop keeps running.

```python
for i in range(10):
    if i == 5:
        break
    print(i)
# 0 1 2 3 4, then the loop stops entirely
```

```python
for i in range(10):
    if i % 2 == 0:
        continue
    print(i)
# skips even numbers -> 1 3 5 7 9
```

**Analogy:** `break` is leaving a queue for good. `continue` is letting this round pass but staying in line for the next one.

---

### Combining loops with conditionals

Loops and `if`/`elif`/`else` are almost always used together — the loop repeats, and the conditional decides what happens on each pass.

```python
for num in range(1, 21):
    if num % 3 == 0 and num % 5 == 0:
        print("FizzBuzz")
    elif num % 3 == 0:
        print("Fizz")
    elif num % 5 == 0:
        print("Buzz")
    else:
        print(num)
```
Notice the order: the "both" case is checked **first**. If it were checked last, it would never be reached, because the `elif` for multiples of 3 would already have caught it.

---

### Come to class ready to answer:

1. Does `range(5)` include the number `5`? What's the last number it produces?
2. What's the risk with a `while` loop that a `for` loop doesn't really have?
3. If you wanted to skip processing negative numbers in a list but keep going through the rest, would you use `break` or `continue`?
