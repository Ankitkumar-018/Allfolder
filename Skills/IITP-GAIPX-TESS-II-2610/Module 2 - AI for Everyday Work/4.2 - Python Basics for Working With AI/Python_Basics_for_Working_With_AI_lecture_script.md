# Instructor Reference: Session 4.2 — Python Basics for Working With AI

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding (beginner, Python in Colab) | Tools: Google Colab, ChatGPT (Free plan), Claude (Free plan), Gemini (Free plan) | Prior: Applied Mini-Project: A Day's Work With AI | Next: Careers in AI: Who Does What | Visual load: Low | Room: virtual (screen share)

**Goal:** Get non-technical learners running their first Python cells in Google Colab, storing values in well-named variables, building text with f-strings, reading a traceback, and fixing an error with an AI tool while testing the fix before keeping it.

**Student profile:** Working professionals with no programming background who have used AI chat tools and spreadsheets, and who will call an AI model from Python in later sessions.

**Key outcome:** By the end, every learner has run cells in their own Colab notebook, written a script with named variables and f-strings, located the failing line in a traceback, and repaired a broken script with AI and verified the fix against a hand-calculated result.

| Block | Minutes |
|---|---|
| Segment 1 — Colab cells and variables with naming conventions | 20 |
| Segment 2 — Strings and f-strings | 20 |
| Break 1 | 5 |
| Segment 3 — Reading an error message | 20 |
| Segment 4 — Fix an error with an AI tool and test it before keeping it | 20 |
| Break 2 | 5 |
| Segment 5 — Build a small report script | 12 |
| Segment 6 — Common Mistakes | 10 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup (before class):** Every learner needs a Google account and a new blank Colab notebook (colab.research.google.com, then New notebook). No installs, no files and no API keys are required; all numbers are invented. Tell learners to paste each code block into its own cell and press Shift + Enter. One free AI chat tool (ChatGPT, Claude or Gemini) must be open in another tab for Segment 4. Colab sessions disconnect after inactivity; if a cell reports a NameError after a pause, run the earlier cells again from the top. The Python version in Colab can change the exact wording of tracebacks, so judge by the last line of the error. Code in this script was run and verified on Python 3.

---

## SEGMENT 1 — Colab Cells and Variables with Naming Conventions `(20 min)`

> Instructor note: Last session (Applied Mini-Project: A Day's Work With AI) was chat tools only. Name it; today is the first time they write code.

**Hook-in** `(30 sec)`

"Yesterday's project was a chain of steps done by hand in a chat window. If you wanted the exact same steps to run the same way every time, you would write them down as a script. Today is your first script."

**Concept** `(5 min)`

Analogy: A lab notebook with separate boxes. You write one instruction in a box, press a button, and the answer appears directly beneath. A variable is a labelled box on a shelf: the label is the name, the contents are the value.

**A variable is a name that stores a value so you can reuse it, and a Colab cell is a box of code that runs when you press play.**

Why it matters: Naming values lets a script say `units_sold * unit_price` instead of hiding numbers, and that is what makes it readable and reusable later.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Colab cell<br/>units_sold = 35"] --> B["Python stores<br/>units_sold -> 35"]
    B --> C["Next cell<br/>can use units_sold"]
```

> **Say while pointing:** "The box on the left is the cell I run; the middle box is Python remembering the name; the right box is any later cell using it without retyping."

**Implementation / Demonstration** `(10 min)`

Step 1: Share your screen with a new Colab notebook. Walk through: click in the first cell, type, press Shift + Enter. Run:

```python
print("Hello, Colab")
```

Expected:
```
Hello, Colab
```

Step 2: Create variables in a second cell and calculate.

```python
product_name = "Granola"
units_sold = 35
unit_price = 150
revenue = units_sold * unit_price

print(product_name)
print(units_sold)
print(revenue)
print(type(product_name), type(units_sold))
```

Expected:
```
Granola
35
5250
<class 'str'> <class 'int'>
```

Point out: `str` is text (string) and `int` is a whole number (integer).

Step 3: Naming conventions. Write these on the screen and run the good block.

```python
units_sold = 35        # snake_case: lowercase words joined by underscores
unit_price = 150       # describes what it holds
order_2 = 2            # digits are fine after the first character
total_cost = units_sold * unit_price

unit_price = 160       # re-using a name replaces the old value
print(unit_price)
print(total_cost)
```

Expected:
```
160
5250
```

Then discuss, without running, why each of these fails or is poor: `total cost` (a space breaks the name), `2nd_order` (cannot start with a digit), `x` (valid but unreadable), and `Unit_price` (case-sensitive: a different box from `unit_price`). Note that `total_cost` stayed 5250 even after `unit_price` changed: a variable keeps the value it was given at that moment.

**Key point**

**Name a variable in lowercase words joined by underscores, make the name say what it holds, and remember the name is case-sensitive.**

**Room check** `(30 sec)`

> **Ask:** "Which of these will Python refuse as a variable name: `unit_price`, `2nd_order`, `order_2`?"
>
> **Answer:** `2nd_order`, because a name cannot start with a digit.

**Student try** `(3 min)`

In your own Colab, create three variables for a product (name, quantity, price), calculate `total`, and print all four.

Success: Your cell runs without a red error and prints four lines, with the total equal to quantity times price.

---

## SEGMENT 2 — Strings and f-strings `(20 min)`

**Hook-in** `(30 sec)`

"A moment ago we printed `5250` on its own. A report line needs words around it, such as 'Granola revenue is Rs 5,250'. How do we put a number inside a sentence?"

**Concept** `(5 min)`

Analogy: A mail-merge letter. The template says "Dear {name}, your order total is {amount}" and the mail-merge tool fills in the blanks for every customer. An f-string is a mail-merge template inside Python.

**An f-string is a string that starts with the letter f and uses curly braces to embed variables or small calculations that Python fills in.**

Why it matters: Reports, emails and, later, prompts to AI models are all text assembled from variables, and f-strings do that cleanly.

**Implementation / Demonstration** `(9 min)`

Run these in order, narrating each line.

```python
customer = "Asha Menon"
units = 4
price = 150
total = units * price

print(f"Customer: {customer}")
print(f"Order total: Rs {total}")
print(f"{units} units x Rs {price} = Rs {units * price}")
print(f"With 5% discount: Rs {total * 0.95:.2f}")
print(f"Name in capitals: {customer.upper()}")
print(f"First name: {customer.split()[0]}")
print(f"Big order: Rs {total * 20:,}")
print(f"{len(customer)} characters in the name")
```

Expected:
```
Customer: Asha Menon
Order total: Rs 600
4 units x Rs 150 = Rs 600
With 5% discount: Rs 570.00
Name in capitals: ASHA MENON
First name: Asha
Big order: Rs 12,000
10 characters in the name
```

Explain the four moves:

| Move | Example | What it does |
|---|---|---|
| Insert a variable | `{customer}` | Puts the value in the sentence |
| Embedded expression | `{units * price}` | Calculates inside the braces |
| String action | `{customer.upper()}` | Changes the text |
| Format after a colon | `{total * 20:,}` and `{...:.2f}` | Thousands separator, two decimals |

Also worth knowing: strings have other actions (`.lower()`, `.title()`, `.replace()`); we only need `.upper()` and `.split()` today.

Then show the contrast, which sets up Segment 3:

```python
print("Order total: Rs " + str(total))
```

Expected:
```
Order total: Rs 600
```

Say: "This also works, but only because I wrapped the number in `str()`. Without that, Python refuses. The f-string does it for you."

**Key point**

**Put an f before the quotes, then put variables or small calculations inside curly braces; the f-string builds the sentence for you.**

**Room check** `(30 sec)`

> **Ask:** "What does `f\"{units} x Rs {price}\"` print if `units` is 4 and `price` is 150?"
>
> **Answer:** `4 x Rs 150`

**Student try** `(4 min)`

Using your three variables from Segment 1, write one f-string that prints: the product name, the quantity, the price, and the total with a thousands separator, all in one sentence.

Success: One line of output such as `Granola: 35 units at Rs 150 = Rs 5,250`, with the total calculated inside the braces.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: we will break things on purpose. Red error text is the most useful thing Python will ever give you, once you know how to read it."

---

## SEGMENT 3 — Reading an Error Message `(20 min)`

**Hook-in** `(30 sec)`

"Before the break I mentioned that joining text and a number needs care. Let us find out what happens when we get it wrong, and why the red text is a map and not a punishment."

**Concept** `(5 min)`

Analogy: A GPS that announces "you missed your turn on Main Street, junction 3." It tells you what went wrong and where. A Python traceback is the same message: the last line says what, the lines above say where.

**A traceback is Python's report of where and why a script stopped: read the last line for the type of error and the line above it for the code that failed.**

Why it matters: Reading the error first means you can often fix a problem in seconds or give an AI tool exactly the right information.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TB
    A["Traceback in red"] --> B["Start at the BOTTOM line<br/>error type and reason"]
    B --> C["Look one line up<br/>the code that failed"]
    C --> D["Find the line number<br/>and fix or ask for help"]
```

> **Say while pointing:** "Start at the bottom box, not the top: the bottom is the error, the next box is the failing line, and the last box is where I go in my notebook."

**Implementation / Demonstration** `(10 min)`

Run three deliberately broken cells, one at a time, and read each aloud from the bottom.

Error 1 — a typo in a name:

```python
unit_price = 150
units = 4
total = units * unit_prce
print(total)
```

Expected (Colab layout and some details vary; the last line is the key):
```
NameError: name 'unit_prce' is not defined
```
(Python may add "Did you mean: 'unit_price'?" and Colab shows an arrow such as `----> 3` pointing at the line `total = units * unit_prce`.)

Read it: type of problem NameError, reason "unit_prce is not defined", line 3 of the cell. Fix: correct the spelling and re-run; it prints `600`.

Error 2 — mixing text and a number:

```python
product = "Trail Mix"
units = 45
unit_price = 120
revenue = units * unit_price
print("Revenue for " + product + " is Rs " + revenue)
```

Expected (last line):
```
TypeError: can only concatenate str (not "int") to str
```
(Colab arrow points to line 5, the `print` line.)

Read it: TypeError, text plus a number. Fix with an f-string. Keep this cell for Segment 4.

Error 3 — a missing bracket:

```python
print("Report"
print("Done")
```

Expected (last line; details vary by Python version):
```
SyntaxError: '(' was never closed
```
(Older versions say `SyntaxError: invalid syntax`. The arrow may point to the line after the real mistake.)

Summarise in a table:

| Error | Plain meaning | Usual cause |
|---|---|---|
| NameError | Python does not know this name | Typo, or the creating cell was not run |
| TypeError | Things do not go together | Text plus a number |
| SyntaxError | Python cannot read the line | Missing bracket or quote |

Also worth knowing: there are many other error types; the same bottom-up reading works for all.

**Key point**

**Read a traceback from the bottom: the last line names the error, and the line above it shows the code that failed.**

**Room check** `(30 sec)`

> **Ask:** "Your cell shows `NameError: name 'revenu' is not defined`. What is the most likely cause?"
>
> **Answer:** A typo in the name (`revenu` instead of `revenue`), or the cell that creates the variable has not been run.

**Student try** `(4 min)`

Paste Error 1 into a cell, run it, and write down in a text cell or notes: the error type, the failing line and the fix. Then fix it and run again.

Success: You can state "NameError, line 3, `unit_prce` should be `unit_price`" and the corrected cell prints `600`.

---

## SEGMENT 4 — Fix an Error with an AI Tool and Test It Before Keeping It `(20 min)`

**Hook-in** `(30 sec)`

"We have a TypeError cell from Segment 3. You could fix it yourself, but the skill we need is using an AI tool for fixes you do not know, and knowing whether to trust the answer."

**Concept** `(5 min)`

Analogy: A builder fixes a leaking tap and says "all done." A sensible homeowner turns the tap on and watches before paying. An AI fix is the same: the test, not the confidence, tells you it is done.

**Debugging with AI means sharing the code and the error, reading the proposed fix, and testing the fixed code against a result you already know before you keep it.**

Why it matters: AI fixes can run without errors yet change what the code calculates, and only a test against a known answer catches that.

**Implementation / Demonstration** `(10 min)`

Step 1 — Share. Open a free AI tool. Paste this prompt with the Segment 3 code and the last lines of the error:

```
I am a beginner. This Python code gives an error. Explain what the error means in
one or two sentences, then give the corrected code. Do not change what the code
calculates.

Code:
product = "Trail Mix"
units = 45
unit_price = 120
revenue = units * unit_price
print("Revenue for " + product + " is Rs " + revenue)

Error:
TypeError: can only concatenate str (not "int") to str
```

Step 2 — Read. Expect a short explanation (text and a number cannot be joined with a plus) and a fix, usually an f-string or `str(revenue)`. Ask the room: "Do you understand each change?" Different tools word it differently; any fix that keeps `units * unit_price` is acceptable.

Step 3 — Test. Add a hand-calculated check to the fixed code. We know 45 x 120 = 5400, so the test checks `revenue` against that number. The `assert` line is a tripwire: it stays silent when the check holds and stops with an error when it does not.

```python
product = "Trail Mix"
units = 45
unit_price = 120
revenue = units * unit_price

print(f"Revenue for {product} is Rs {revenue}")

assert revenue == 5400, "Revenue should be 5400"
print("Test passed")
```

Expected:
```
Revenue for Trail Mix is Rs 5400
Test passed
```

Then show a bad fix. Suppose a tool "fixes" the error by silently changing `units = 4`:

Expected (the test catches it):
```
Revenue for Trail Mix is Rs 480
```
followed by an `AssertionError: Revenue should be 5400`.

Say: "The code ran and looked fine, but the answer was wrong. Only the test caught it."

Close with the same routine for a spreadsheet formula (no code needed): a formula `=SUMIF(A2:A10,"North" B2:B10)` is missing a comma and fails. An AI tool repairs it to `=SUMIF(A2:A10,"North",B2:B10)`; the test is comparing the result with a North total you added by hand.

**Key point**

**Share the code and error, read the fix, and test it against a number you worked out yourself before you keep it.**

**Room check** `(30 sec)`

> **Ask:** "An AI fix makes your script run, but it now prints revenue Rs 480 instead of the 5400 you calculated. Do you keep it?"
>
> **Answer:** No. The fix runs but changes the result; go back, ask the tool to keep the calculation unchanged, and re-test.

**Student try** `(4 min)`

Take the Segment 3 TypeError code, get a fix from your AI tool, add the `assert revenue == 5400` line, and run it.

Success: Your cell prints the revenue line and `Test passed`, with no error.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: you put variables, f-strings and your error-reading skill together in one small report."

---

## SEGMENT 5 — Build a Small Report Script `(12 min)`

**Hook-in** `(30 sec)`

"Every piece is in your hands: names, f-strings, error reading and the AI test. Let us build the South region report from last session's Brightleaf day, as a script."

**Concept** `(2 min)`

Analogy: A recipe card. Ingredients go at the top (variables), steps follow (calculations), and the plating at the end (the report lines). Same card, same dish each time.

**A script is a sequence of instructions in order: store inputs in variables, calculate, then report with f-strings.**

Why it matters: This three-part shape (inputs, calculation, report) is the skeleton of the scripts you will write for AI calls later.

**Implementation / Demonstration** `(5 min)`

```python
region = "South"
granola_units = 35
granola_price = 150
trail_units = 80
trail_price = 120

granola_revenue = granola_units * granola_price
trail_revenue = trail_units * trail_price
south_total = granola_revenue + trail_revenue

print(f"{region} region report")
print(f"Granola: {granola_units} units x Rs {granola_price} = Rs {granola_revenue:,}")
print(f"Trail Mix: {trail_units} units x Rs {trail_price} = Rs {trail_revenue:,}")
print(f"Total: Rs {south_total:,}")
print(f"Granola share of total: {granola_revenue / south_total:.1%}")
```

Expected:
```
South region report
Granola: 35 units x Rs 150 = Rs 5,250
Trail Mix: 80 units x Rs 120 = Rs 9,600
Total: Rs 14,850
Granola share of total: 35.4%
```

Check by hand: 5,250 + 9,600 = 14,850; 5,250 / 14,850 is about 35.4%. Also worth knowing: `:.1%` turns a fraction into a percentage with one decimal.

**Key point**

**A reliable script has three parts in order: inputs in named variables, calculations, and a report built with f-strings.**

**Room check** `(30 sec)`

> **Ask:** "If I change `trail_units` to 100, which printed lines change?"
>
> **Answer:** The Trail Mix line, the Total line and the Granola share line.

**Student try** `(3 min)`

Change the region to "North", Granola units to 60 and Trail Mix units to 45, run the cell, and check the total by hand.

Success: The report prints `Total: Rs 14,400`, matching 60 x 150 + 45 x 120 = 9,000 + 5,400.

---

## SEGMENT 6 — Common Mistakes `(10 min)`

### Mistake 1: Confusing `=` with "equals"

**Wrong:**
`units = 4` read as a statement that units equals 4 forever.

**Right:**
`=` stores a value under a name; `units = 5` later replaces it.

**Why it matters:** Misreading it leads to confusion when a value changes.

### Mistake 2: Forgetting the quotes or the f

**Wrong:**
```python
print("Total: Rs {total}")
```

**Right:**
```python
print(f"Total: Rs {total}")
```

**Why it matters:** Without the f, Python prints the braces literally: `Total: Rs {total}`.

### Mistake 3: Reading the error from the top

**Wrong:**
Scrolling through the first lines of the red text and giving up.

**Right:**
Reading the last line first, then the line above it.

**Why it matters:** The type and reason of the error are at the bottom.

### Mistake 4: Running cells out of order

**Wrong:**
Running the report cell before the cell that creates the variables, then seeing a NameError.

**Right:**
Running cells from the top, or using Runtime then Run all.

**Why it matters:** Colab only remembers names from cells that have run.

### Mistake 5: Keeping an AI fix because it ran

**Wrong:**
Accepting a fixed script because the red error disappeared.

**Right:**
Testing the output against a number you worked out.

**Why it matters:** A fix that runs can still calculate the wrong thing.

**Live room check:**

> **Ask:** "You run `print(f\"Total: Rs {totl}\")` and see a NameError. What are the two things you check?"
>
> **Answer:** Whether `totl` is a typo for `total`, and whether the cell that creates the variable has been run.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Write a script that stores values in named variables following Python naming conventions | Lowercase words joined by underscores, descriptive, no spaces, no leading digit, case-sensitive. |
| Format a string using f-strings with embedded expressions | Put an f before the quotes and use `{}` for variables and calculations, with `:,` and `:.2f` for formatting. |
| Interpret a Python traceback to locate the failing line | Read the last line for the error type and the line above it for the code that failed. |
| Debug a failing script, query or formula with an AI tool's fix, testing it before accepting | Share code and error, read the fix, and test against a result you calculated yourself. |

Quick-fire (2 min, cold-call): "Write a good variable name for the number of orders. What does the f do? Which line of a traceback do you read first? What do you test an AI fix against?"

**Path forward:**
Careers in AI: Who Does What — You can now read and run small pieces of Python. Next session steps back to see how AI moved from hand-written rules to learning from examples, who builds and runs an AI product, and where non-technical people fit. After that, you return to code and call an AI model from Colab.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Keep the cursor on the Run button and use Shift + Enter so learners learn both ways.
- Some learners will hit a NameError simply from not running an earlier cell. Treat it as a teaching moment for Segment 3.
- Colab may show a "Did you mean" suggestion or a different arrow layout. Always bring attention to the last line.
- Do not claim exact wording from AI tools. Judge fixes by whether they keep the calculation unchanged and pass the test.

### Materials Checklist

- [ ] Google account and a blank Colab notebook for each learner
- [ ] One free AI chat tool open in a second tab
- [ ] Code blocks from this script ready to paste into the chat for learners
- [ ] A hand-calculator figure for each test (5,250; 5,400; 14,850; 14,400)

### Timing Contingencies

- Running short: Skip the string actions `.upper()` and `.split()` in Segment 2 and the SyntaxError example in Segment 3.
- Running ahead: Ask learners to add a third product to the Segment 5 report and update the total and share lines.

### Answer Key

- S1 Student try: Four lines printed; total equals quantity times price.
- S2 Student try: e.g. `print(f"{product}: {quantity} units at Rs {price} = Rs {total:,}")`.
- S3 Student try: NameError, line 3, `unit_prce` should be `unit_price`; prints 600.
- S4 Student try: Revenue line and `Test passed`.
- S5 Student try: `Total: Rs 14,400`.
- Pre-read exercise 1: A invalid, B invalid, C valid but poor, D valid and good, E valid but a different variable (NameError if not defined).
- Pre-read exercise 2: Text plus an integer raises a TypeError; use `print(f"Total for {region} is Rs {total}")`.
- Pre-read exercise 4: Rs 540 is a tenth of the true Rs 5,400; test against the hand calculation 45 x 120.

### Glossary

- **Colab:** A free, browser-based Python notebook from Google.
- **Cell:** A box of code in a notebook that runs when you press play.
- **Variable:** A name that stores a value.
- **String:** Text in quotes.
- **f-string:** A string starting with f that fills in values inside curly braces.
- **Traceback:** Python's report of where and why a script stopped.
- **Assert:** A line that stops the script if a stated check is false.
