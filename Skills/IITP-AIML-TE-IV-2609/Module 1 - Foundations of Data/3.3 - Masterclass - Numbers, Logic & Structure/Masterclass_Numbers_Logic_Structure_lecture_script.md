# Instructor Reference: Session 3.3 — Master class: Numbers, Logic & Structure - The Mathematical Language of Data

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Mixed (conceptual mathematics with short Python checks) | Tools: Python 3, a notebook | Prior: SQL: Querying & Aggregating | Next: SQL Joins in Depth | Visual load: Medium

**Goal:** Give students the mathematical vocabulary behind code they already write: binary numbers, boolean logic, sets, and functions.

**Student profile:** Has written `if`/`and`/`or`, lists, dictionaries, sets, JSON, and SQL `WHERE` clauses, without a name for the mathematics underneath them.

**Key outcome:** By the end, every student can convert small numbers to binary, build a truth table, apply De Morgan's laws, compare two sets with union, intersection, and difference, and decide whether a mapping is a function.

| Block | Minutes |
|---|---|
| Segment 1 — Binary numbers: how computers represent whole numbers | 18 |
| Segment 2 — Boolean logic and truth tables | 18 |
| Break 1 | 5 |
| Segment 3 — De Morgan's laws and simplifying conditions | 18 |
| Segment 4 — Sets: union, intersection, difference, complement | 18 |
| Break 2 | 5 |
| Segment 5 — Mappings and functions: domain, codomain, range | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap and 10-question quiz | 8 |
| **Total** | **120** |

**Setup:** Use a notebook and the Python standard library only. Whiteboard or a shared drawing canvas is helpful for the truth tables and Venn diagrams; every idea here is also checked with a few lines of Python so students see the maths and the code agree.

---

## SEGMENT 1 — Binary Numbers: How Computers Represent Whole Numbers `(18 min)`

> Instructor note: The `bool` type came up in 1.2 and `if` conditions are in daily use. Name them; today we look underneath.

**Hook-in** `(30 sec)`

"Every `if` you have written produced `True` or `False`, and every number you have stored lives in the computer as a row of on/off switches. Today is about that language."

**Concept** `(4 min)`

Analogy: Our everyday numbers use ten digits and each place is worth ten times the one to its right (ones, tens, hundreds). A computer has only two digits, 0 and 1, so each place is worth two times the one to its right: 1, 2, 4, 8, 16. A row of light switches with each switch worth double the previous one can display any whole number.

**A binary number writes a whole number using only the digits 0 and 1, where each position from right to left is worth 1, 2, 4, 8, and so on, and a single bit can also stand for the true or false outcome of a condition.**

Why it matters: Every data type, from integers to booleans, is stored as bits, so knowing binary explains limits such as why 8 bits hold values up to 255.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["128"] --- B["64"] --- C["32"] --- D["16"] --- E["8"] --- F["4"] --- G["2"] --- H["1"]
```

> **Say while pointing:** "These are the place values, each double the one to its right. To write 13, switch on 8, 4, and 1: that is 1101."

**Implementation / Demonstration** `(8 min)`

```python
for n in [0, 1, 2, 5, 10, 13, 255]:
    print(n, bin(n)[2:], format(n, "08b"))

print(int("1101", 2), int("101", 2), int("11111111", 2))


def to_binary(n):
    bits = ""
    while n > 0:
        bits = str(n % 2) + bits
        n //= 2
    return bits or "0"


print(to_binary(13), to_binary(0), to_binary(40))
print(2 ** 3, 2 ** 8, 2 ** 8 - 1, 2 ** 10)
print(True + True, int(True), int(False), bool(0), bool(5), bool(""), bool("a"))
print(5 > 3, type(5 > 3))
print((13).bit_length(), (255).bit_length(), (256).bit_length())
```

Expected:
```
0 0 00000000
1 1 00000001
2 10 00000010
5 101 00000101
10 1010 00001010
13 1101 00001101
255 11111111 11111111
13 5 255
1101 0 101000
8 256 255 1024
2 1 0 False True False True
True <class 'bool'>
4 8 9
```

Say: "`bin(13)` gives `'0b1101'`, and `[2:]` removes the `0b` prefix. Check 1101 by place value: 8 + 4 + 0 + 1 = 13. `to_binary` shows the method: divide by 2 repeatedly and collect the remainders, last remainder first. With 8 bits the largest number is 255, because all eight switches on is 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1, which is 2 to the power 8 minus 1. In Python, `True` behaves as 1 and `False` as 0, which is why `True + True` is 2, and why non-zero numbers and non-empty strings count as true while `0` and `''` count as false."

**Key point**

**Binary is place value with base 2, and `True` and `False` are just the bits 1 and 0.**

**Room check** `(30 sec)`

> **Ask:** "What is 1010 in binary as a normal number?"
>
> **Answer:** 10 (8 + 0 + 2 + 0).

**Student try** `(3 min)`

Convert 37 to binary by hand using the place values, then check with `bin(37)[2:]`, and convert `"1010"` back with `int("1010", 2)`.

Success: 37 is `100101` (32 + 4 + 1), and `int("1010", 2)` is `10`.

---

## SEGMENT 2 — Boolean Logic and Truth Tables `(18 min)`

**Hook-in** `(30 sec)`

"In Segment 1 a condition became one bit. Now we combine bits: AND, OR, and NOT are the three operators behind every filter you wrote in Python and in SQL."

**Concept** `(4 min)`

Analogy: Two light switches wired in series (AND): the lamp lights only if both are on. Wired in parallel (OR): the lamp lights if either is on. NOT is a switch that flips whatever it receives.

**AND is true only when both inputs are true, OR is true when at least one input is true, NOT flips its input, and a truth table lists the output for every possible combination of inputs.**

Why it matters: A truth table is the proof that a condition does what you think, before it filters your data.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["A"] --> C["AND"]
    B["B"] --> C
    C --> D["A and B"]
```

> **Say while pointing:** "Two inputs go into the AND gate and a single output comes out, true only when both inputs were true."

**Implementation / Demonstration** `(8 min)`

```python
from itertools import product

print("A     B     A and B   A or B   not A")
for a, b in product([True, False], repeat=2):
    print(f"{str(a):<5} {str(b):<5} {str(a and b):<9} {str(a or b):<8} {not a}")

print(True and False or True, True or False and False, (True or False) and False)
print(not True and False, not (True and False))

amount, status = 1250, "delivered"
print(amount > 1000 and status == "delivered")
print(amount > 1000 and status == "cancelled")
print(amount > 1000 or status == "cancelled")

for a, b, c in product([True, False], repeat=3):
    print(a, b, c, (a and b) or c)

x = None
print(x or "default", 0 or "fallback", "" or "empty", 5 and 7, 0 and 7)
```

Expected:
```
A     B     A and B   A or B   not A
True  True  True      True     False
True  False False     True     False
False True  False     True     True
False False False     False    True
True True False
False True
True False True
True True True True
True True False True
True False True True
True False False False
False True True True
False True False False
False False True True
False False False False
default fallback empty 7 0
```

Say: "Two inputs give 4 rows; three inputs give 8, because each extra input doubles the rows: 2 to the power of the number of inputs. Priority matters: NOT first, then AND, then OR, so `True or False and False` is `True`, while with brackets `(True or False) and False` is `False`. Our order check `amount > 1000 and status == 'delivered'` is exactly the `WHERE` clause from 3.2. The last line shows a Python quirk: `x or 'default'` returns the first true-looking value, which is why `or` is used to supply defaults."

**Key point**

**A truth table lists every case: n inputs give 2 to the power n rows, and NOT, AND, OR are evaluated in that order.**

**Room check** `(30 sec)`

> **Ask:** "`True or False and False`: what is the result and why?"
>
> **Answer:** `True`, because AND is done first (`False and False` is `False`), then `True or False` is `True`.

**Student try** `(3 min)`

Build the truth table of `(A or B) and not (A and B)` for all four combinations of A and B.

Success: The output is `False` for (T, T), `True` for (T, F), `True` for (F, T), and `False` for (F, F): true when exactly one input is true.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: two laws that let you rewrite a negative condition into a positive one, which is how real filters get simplified."

---

## SEGMENT 3 — De Morgan's Laws and Simplifying Conditions `(18 min)`

**Hook-in** `(30 sec)`

"In Segment 2 you saw that `not (A and B)` is tricky to read. De Morgan's laws turn it into something you can say out loud."

**Concept** `(4 min)`

Analogy: "It is not true that I am both hungry and tired" does not mean "I am not hungry and not tired". It means "I am either not hungry or not tired (or both)". Pushing the NOT inside flips the AND to an OR.

**De Morgan's laws state that `not (A and B)` equals `(not A) or (not B)`, and `not (A or B)` equals `(not A) and (not B)`: negating a group flips each part and swaps AND with OR.**

Why it matters: These laws let you rewrite filters, check that two conditions are equivalent, and understand why `!=` with `or` is a common bug.

**Implementation / Demonstration** `(8 min)`

```python
from itertools import product

ok = True
for a, b in product([True, False], repeat=2):
    law1 = (not (a and b)) == ((not a) or (not b))
    law2 = (not (a or b)) == ((not a) and (not b))
    ok = ok and law1 and law2
    print(a, b, law1, law2)
print(ok)

rows = [(1010, 980, "cancelled"), (1005, 1250, "delivered"), (1013, 1100, "delivered"), (1009, 90, "delivered")]


def keep1(amount, status):
    return not (amount > 1000 and status == "delivered")


def keep2(amount, status):
    return amount <= 1000 or status != "delivered"


print([r[0] for r in rows if keep1(r[1], r[2])])
print([r[0] for r in rows if keep2(r[1], r[2])])

age = 25
print(not (age < 18 or age > 60), age >= 18 and age <= 60, 18 <= age <= 60)
print(all([True, True, False]), any([False, False, True]), all([]), any([]))
```

Expected:
```
True True True True
True False True True
False True True True
False False True True
True
[1010, 1009]
[1010, 1009]
True True True
False True True False
```

Say: "All four rows of both laws come out `True`, so by exhaustion the laws hold: that is a proof by truth table. `keep1` and `keep2` are the same rule written two ways: 'not (big and delivered)' equals 'small or not delivered'. They keep the same two orders. The age check shows that 'not (under 18 or over 60)' is 'at least 18 and at most 60', which Python even lets you chain as `18 <= age <= 60`. `all` and `any` apply AND and OR across a whole list, and notice that `all([])` is `True` and `any([])` is `False`: with no items there is nothing to violate AND, and nothing to satisfy OR."

**Key point**

**To negate a combined condition, flip each part and swap AND with OR.**

**Room check** `(30 sec)`

> **Ask:** "What is the opposite of 'status is delivered and amount is over 500'?"
>
> **Answer:** 'status is not delivered OR amount is 500 or less'.

**Student try** `(3 min)`

Write `not (amount > 500 and status == "delivered")` and its De Morgan form, then test both on `(700, "delivered")`, `(300, "delivered")`, and `(700, "cancelled")`.

Success: Both forms print `False`, `True`, `True` for those three inputs.

---

## SEGMENT 4 — Sets: Union, Intersection, Difference, Complement `(18 min)`

**Hook-in** `(30 sec)`

"Logic gave us true and false for one item. A set is the collection of all items for which a condition is true, and the three logic operators have set twins: AND is intersection, OR is union, NOT is complement."

**Concept** `(4 min)`

Analogy: Two WhatsApp groups. The people in both groups are the intersection. Everyone in either group is the union. People in the first group but not the second are the difference. Everyone in the whole school who is not in the first group is the complement.

**A set is an unordered collection of distinct items; the union combines two sets, the intersection keeps what both share, the difference keeps what is in the first but not the second, and the complement is everything in the universal set that is not in it.**

Why it matters: Comparing two lists of ids, such as which orders have no matching restaurant, is a set difference, and SQL joins are built on the same idea.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["A only: C01, C02"] --- B["both: C03, C04"] --- C["B only: C05"]
```

> **Say while pointing:** "Left is A only, the middle overlap is the intersection, and right is B only. Union is all three together."

**Implementation / Demonstration** `(8 min)`

```python
A = {"C01", "C02", "C03", "C04"}
B = {"C03", "C04", "C05"}

print(sorted(A | B))
print(sorted(A & B))
print(sorted(A - B))
print(sorted(B - A))
print(sorted(A ^ B))

U = {"C01", "C02", "C03", "C04", "C05", "C06", "C07"}
print(sorted(U - A))
print({"C03"} <= A, A <= U, A <= B, {1, 2}.isdisjoint({3}))
print(len(A | B), len(A) + len(B) - len(A & B))
print(set([1, 2, 2, 3, 3, 3]), len(set([1, 2, 2, 3, 3, 3])))

ordered_r = {"R1", "R2", "R3", "R4", "R5", "R9"}
known = {"R1", "R2", "R3", "R4", "R5", "R6"}
print(sorted(ordered_r - known), sorted(known - ordered_r), sorted(ordered_r & known))
print(set(), len(set()), set() <= A)

d = {"R1": "Biryani House", "R2": "Pizza Point"}
print(sorted(d), sorted(d.values()))
```

Expected:
```
['C01', 'C02', 'C03', 'C04', 'C05']
['C03', 'C04']
['C01', 'C02']
['C05']
['C01', 'C02', 'C05']
['C05', 'C06', 'C07']
True True False True
5 5
{1, 2, 3} 3
['R9'] ['R6'] ['R1', 'R2', 'R3', 'R4', 'R5']
set() 0 True
['R1', 'R2'] ['Biryani House', 'Pizza Point']
```

Say: "`|` is union, `&` is intersection, `-` is difference, and `^` is 'in exactly one of them'. The complement needs a universe: with all seven customers as `U`, `U - A` is the complement of A. `A <= U` asks 'is A a subset of U?'. The counting rule on the next line is inclusion-exclusion: the union has `len(A) + len(B) - len(A & B)` items, because the overlap would otherwise be counted twice. A set keeps each item once, so converting a list to a set removes duplicates. And look at the restaurants: `ordered_r - known` is `['R9']`, which is exactly the order with no matching restaurant that we will hunt down with a join in 4.1, and `known - ordered_r` is `['R6']`, a restaurant with no orders. The empty set is a subset of every set. Lastly, a dictionary's keys behave like a set, and its values are a collection too, which is why lists, dictionaries, and JSON are applied set-theoretic structures."

**Key point**

**Union is OR, intersection is AND, difference is "in the first but not the second", and complement needs a universe.**

**Room check** `(30 sec)`

> **Ask:** "Set A has 4 items, set B has 3, and they share 2. How many items in the union?"
>
> **Answer:** 5 (4 + 3 - 2).

**Student try** `(3 min)`

With `A = {"C01", "C02", "C03"}` and `B = {"C02", "C05"}`, print the intersection and the difference `B - A`.

Success: Prints `['C02']` and `['C05']` (when sorted).

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the last structure, a function in the mathematical sense, which turns out to be the idea behind every dictionary and every Python function."

---

## SEGMENT 5 — Mappings and Functions: Domain, Codomain, Range `(18 min)`

**Hook-in** `(30 sec)`

"A dictionary maps each key to one value. A Python function maps each input to one output. Mathematics gave both of them one name: a function."

**Concept** `(4 min)`

Analogy: A vending machine. Each button (input) delivers exactly one item (output). The set of all buttons is the domain, the list of everything the machine could ever stock is the codomain, and the items it actually delivers are the range. A machine where one button drops two different items would not be a function.

**A function maps every element of its domain to exactly one element of its codomain, and the range is the set of values actually produced; a mapping that sends one input to two outputs, or leaves an input unmapped, is not a function.**

Why it matters: Knowing "one input, one output" tells you that a dictionary lookup is well-defined, and that a join that repeats a key can break that rule.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["R1"] --> D["Pune"]
    B["R2"] --> D
    C["R3"] --> E["Chennai"]
```

> **Say while pointing:** "Every input on the left has exactly one arrow out. Two inputs may share an output, R1 and R2 both go to Pune, and that is still a function."

**Implementation / Demonstration** `(8 min)`

```python
f = {1: "a", 2: "b", 3: "c"}
print(f[2], list(f), list(f.values()))

sq = lambda x: x * x
domain = [-2, -1, 0, 1, 2]
image = {sq(x) for x in domain}
print([sq(x) for x in [1, 2, 3]], sorted(image), len(domain), len(image))

rest = {"R1": "Pune", "R2": "Pune", "R3": "Chennai"}
print(rest["R1"], rest["R2"], sorted(set(rest.values())))

rel = [("R1", "Pune"), ("R1", "Delhi"), ("R2", "Pune")]


def is_function(pairs):
    firsts = [a for a, b in pairs]
    return len(firsts) == len(set(firsts))


print(is_function(rel), is_function([("R1", "Pune"), ("R2", "Pune"), ("R3", "Chennai")]))

codomain = {"Pune", "Chennai", "Delhi", "Mumbai"}
rng = set(rest.values())
print(sorted(rng), rng <= codomain, sorted(codomain - rng))

fee = lambda amt: 0 if amt >= 500 else 40
print([fee(a) for a in [640, 420, 180]])
```

Expected:
```
b [1, 2, 3] ['a', 'b', 'c']
[1, 4, 9] [0, 1, 4] 5 3
Pune Pune ['Chennai', 'Pune']
False True
['Chennai', 'Pune'] True ['Delhi', 'Mumbai']
[0, 40, 40]
```

Say: "`sq` has domain -2 to 2, five inputs, but only three different outputs 0, 1, and 4, that is its range. Two inputs sharing one output (-2 and 2 both give 4) is fine. `rel` is not a function because `R1` maps to both `Pune` and `Delhi`: one input, two outputs. `is_function` tests just that: no input appears twice. In `rest`, the codomain is every city we might use, the range is the two cities we did use, and `Delhi` and `Mumbai` are in the codomain but not the range. A dictionary is a function whose domain is its set of keys, and a Python `def` is a function in exactly the same sense. And the `fee` rule is a function from order amount to delivery fee: the same amount always gives the same fee."

**Key point**

**A function gives each input exactly one output; the domain is the inputs, the codomain the allowed outputs, and the range the outputs actually used.**

**Room check** `(30 sec)`

> **Ask:** "A mapping sends `R1` to `Pune` and also to `Delhi`. Is it a function?"
>
> **Answer:** No. One input must never produce two different outputs.

**Student try** `(3 min)`

Decide whether `{("R1", "a"), ("R2", "a"), ("R3", "b")}` is a function, and state its domain and range.

Success: Yes it is a function; the domain is `{R1, R2, R3}` and the range is `{a, b}`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Reading a binary string as a decimal number

**Wrong:**
```python
int("101")   # 101
```

**Right:**
```python
int("101", 2)   # 5
```

**Why it matters:** Without the base, Python reads the digits as ordinary decimal.

### Mistake 2: Forgetting operator priority

**Wrong:**
```python
True or False and False   # expected False
```

**Right:**
```python
(True or False) and False
```

**Why it matters:** AND is evaluated before OR, so the unbracketed version is `True`.

### Mistake 3: Negating a condition without flipping AND and OR

**Wrong:**
```python
not (a and b) == (not a) and (not b)
```

**Right:**
```python
not (a and b) == (not a) or (not b)
```

**Why it matters:** Skipping the swap changes the meaning and silently keeps the wrong rows.

### Mistake 4: Assuming sets keep order

**Wrong:**
```python
print(A | B)   # expecting C01, C02, C03, ...
```

**Right:**
```python
print(sorted(A | B))
```

**Why it matters:** A set has no order, and the printed order can change between runs.

### Mistake 5: Using `{}` for an empty set

**Wrong:**
```python
empty = {}
print(type(empty))   # dict
```

**Right:**
```python
empty = set()
print(type(empty))   # set
```

**Why it matters:** `{}` is an empty dictionary, so set operations on it raise errors.

**Live room check:**

> **Ask:** "`{1, 2} == {2, 1}`, `[1, 2] == [2, 1]`, and `(1, 2) == (2, 1)`: which are True?"
>
> **Answer:** Only the sets: sets ignore order, while lists and tuples do not (the output is `True False False`).

---

## SEGMENT 7 — Session Recap and 10-Question Quiz `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Explain how binary digits represent whole numbers and the true or false outcome of a condition | Binary is base 2 place value (1, 2, 4, 8, ...); `True` is 1 and `False` is 0. |
| Construct a truth table for a compound logical expression using AND, OR and NOT | n inputs give 2 to the power n rows; evaluate NOT, then AND, then OR. |
| Apply union, intersection and difference to compare two sets | `|`, `&`, `-` are OR, AND, and "in the first only"; complement needs a universe. |
| Classify a mapping as a function or not, stating its domain and codomain | One input, exactly one output; domain is the inputs, codomain the allowed outputs, range the outputs used. |

**Quiz (cold-call, about 20 seconds each; answers in the Answer Key):**

1. What is 1100 in binary as a normal number?
2. What is the largest number that fits in 8 bits?
3. How many rows does a truth table with 4 inputs have?
4. What is `True and (False or True)`?
5. Write `not (a or b)` using De Morgan's law.
6. What is the SQL or Python filter that corresponds to set intersection: AND or OR?
7. If `A = {1, 2, 3}` and `B = {3, 4}`, what is `A | B`?
8. With the same sets, what is `A - B`?
9. Is a mapping that sends 1 to "a" and 1 to "b" a function?
10. What do we call the set of outputs a function actually produces?

**Path forward:**
SQL Joins in Depth — Today's sets explain what comes next: an order whose restaurant is missing is a set difference, and joins decide which rows survive when two tables are matched on a key.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- This is a Professor-led master class: keep the pace conceptual and use Python only as a "check the maths" step.
- Set printing order is not stable in Python for strings, so every set demo above uses `sorted(...)`. Tell students why.
- Link each idea back to something they have already seen: `bool` (1.2), `if` conditions, SQL `WHERE` (3.2), sets and dictionaries (2.1), and JSON (3.1).

### Materials Checklist

- [ ] Python 3.10+ and a notebook
- [ ] Whiteboard or shared canvas for truth tables and Venn diagrams
- [ ] No packages needed (`itertools` is in the standard library)

### Timing Contingencies

- Running short: Skip `to_binary`, the `bit_length` discussion, and `all`/`any`.
- Running ahead: Introduce XOR (`^` on booleans) and hexadecimal with `hex(255)`.

### Answer Key

- S1 Student try: 37 = 32 + 4 + 1 gives `100101`; `int("1010", 2)` gives `10`.
- S2 Student try: `for a, b in product([True, False], repeat=2): print(a, b, (a or b) and not (a and b))`.
- S3 Student try: `not (amount > 500 and status == "delivered")` and `amount <= 500 or status != "delivered"` both give `False`, `True`, `True`.
- S4 Student try: `sorted(A & B)` gives `['C02']`; `sorted(B - A)` gives `['C05']`.
- S5 Student try: Yes, it is a function; domain `{R1, R2, R3}`, range `{a, b}`.
- Quiz: 1) 12. 2) 255. 3) 16. 4) True. 5) `(not a) and (not b)`. 6) AND. 7) `{1, 2, 3, 4}`. 8) `{1, 2}`. 9) No. 10) The range (or image).

### Glossary

- **Bit:** One binary digit, 0 or 1.
- **Truth table:** A table of the output for every combination of inputs.
- **De Morgan's laws:** `not (A and B) = (not A) or (not B)` and `not (A or B) = (not A) and (not B)`.
- **Set:** An unordered collection of distinct items.
- **Union / intersection / difference / complement:** Combine, share, subtract, and "everything else".
- **Domain / codomain / range:** The inputs, the allowed outputs, and the outputs actually produced.
- **Function:** A mapping giving each input exactly one output.
