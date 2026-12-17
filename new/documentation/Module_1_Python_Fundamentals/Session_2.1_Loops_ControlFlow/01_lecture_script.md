# Lecture Script — Session 2.1
## Repeating Work: Loops and Control Flow
**Duration: 120 minutes**

---

### 0. Cold Open / Recap (10 min)

> "Imagine printing 'Happy Birthday' 100 times using only `print()` statements — one hundred lines of copy-paste. There has to be a better way. Today: loops."

Live open:
```python
for i in range(5):
    print("Happy Birthday!")
```
> "Five lines of output from two lines of code. That's the entire pitch for today."

Quick recap: cold-call a student to explain `if`/`elif`/`else` from last session in one sentence, since we'll combine it with loops today.

---

### 1. `for` Loops Over Ranges (25 min)

**Definition:** A `for` loop repeats a block of code once for each item in a sequence — here, a range of numbers.

```python
for i in range(5):
    print(i)
```
Output: `0 1 2 3 4`. Emphasize immediately: **`range(5)` produces 5 numbers starting at 0, and stops before 5.** This "starts at 0, stops one before the limit" behavior is the single biggest early confusion — spend real time here with a number line drawn on screen.

```python
for i in range(2, 8):     # start, stop
    print(i)               # 2 3 4 5 6 7

for i in range(0, 10, 2):  # start, stop, step
    print(i)               # 0 2 4 6 8
```

**Analogy:** `range(5)` is like counting on your fingers starting from your thumb (0) — you use 5 fingers total but the last one you touch is "4," not "5."

---

### 2. `for` Loops Over Sequences (15 min)

**Definition:** A `for` loop can also iterate directly over the items of a sequence (like a string or a list), without needing index numbers at all.

```python
name = "Data"
for letter in name:
    print(letter)

fruits = ["apple", "banana", "cherry"]
for fruit in fruits:
    print(fruit)
```
> "Notice we never wrote an index. Python hands you each item, one at a time, directly. Prefer this style whenever you don't actually need the position number."

---

### 3. `while` Loops (25 min)

**Definition:** A `while` loop repeats a block of code as long as a condition remains `True`. Unlike `for`, it doesn't have a built-in count — you control when it stops.

```python
count = 0
while count < 5:
    print(count)
    count = count + 1
```

**Critical warning, demonstrate live (and be ready to stop the runtime):**
```python
count = 0
while count < 5:
    print(count)
    # forgot to increment count!
```
> "This never stops — an infinite loop. In Colab, you'd click the stop button or Runtime → Interrupt execution. Always ask yourself: 'what in this loop eventually makes the condition False?' If you can't answer that, you have an infinite loop."

**When to choose `while` over `for`:** use `while` when you don't know in advance how many times you'll repeat — e.g., keep asking for input until the user types "quit":
```python
answer = ""
while answer != "quit":
    answer = input("Type 'quit' to stop: ")
print("Done!")
```

---

### 4. `break` and `continue` (25 min)

**Definition:** `break` immediately exits the loop entirely. `continue` skips the rest of the current iteration and jumps to the next one — the loop keeps going.

```python
for i in range(10):
    if i == 5:
        break
    print(i)
# prints 0 1 2 3 4, then stops entirely
```

```python
for i in range(10):
    if i % 2 == 0:
        continue
    print(i)
# skips even numbers, prints 1 3 5 7 9
```

**Analogy:** `break` is like leaving a queue entirely because you got what you needed. `continue` is like skipping your turn this round but staying in the queue for the next one.

**Common real use — search until found:**
```python
numbers = [4, 8, 15, 16, 23, 42]
target = 16
for n in numbers:
    if n == target:
        print("Found it!")
        break
else:
    print("Not found.")
```
(Mention the `for...else` briefly as a bonus fact — runs only if the loop completed without `break` — but don't dwell; it's not something to test heavily.)

---

### 5. Combining Loops with Conditionals (20 min)

Walk through building this up piece by piece, live:

> **Problem:** Print all numbers from 1 to 20. For multiples of 3, print "Fizz" instead. For multiples of 5, print "Buzz" instead. For multiples of both, print "FizzBuzz".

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
> "Notice the order of checks matters — we check 'both' before checking each individually, otherwise the multiples-of-15 case would only ever print 'Fizz' and never reach 'FizzBuzz'. This is the same 'stops at first True' rule from last session, now inside a loop."

---

### 6. In-Class Practice (10 min)

> **Problem:** Given a list of exam scores, count how many are passing (≥ 40) using a loop and a conditional.

```python
scores = [55, 32, 91, 40, 12, 78, 39]
pass_count = 0

for score in scores:
    if score >= 40:
        pass_count += 1

print("Passing count:", pass_count)
```
Introduce `+= 1` here as shorthand for `pass_count = pass_count + 1` — quick note, not a new topic.

---

### 7. Wrap-Up (10 min)

Recap explicitly:
- `for` loops: known number of repetitions, or iterating directly over a sequence.
- `while` loops: repeat until a condition becomes False — watch for infinite loops.
- `break` exits entirely; `continue` skips to the next iteration.
- Loops + conditionals together let you process and filter data — the pattern you'll use constantly going forward.

> "Next session: functions — instead of copy-pasting this FizzBuzz block every time you need it, you'll wrap it up once and call it by name."
