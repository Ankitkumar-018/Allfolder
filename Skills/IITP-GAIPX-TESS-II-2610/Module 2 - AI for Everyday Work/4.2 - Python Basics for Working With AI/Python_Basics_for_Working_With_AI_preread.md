# Python Basics for Working With AI

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>Applied Mini-Project: A Day's Work With AI</b><br/><i>&#40;Workflows, Validation&#41;</i><br/>You chained a document, a spreadsheet and a writing task, checking each step and writing a help request when AI got stuck."])
  end
  CS{{Current Session<br/><b>Python Basics for Working With AI</b><br/><i>Take your first steps in Python in Google Colab and learn to read and fix errors safely</i><br/>Colab Cells &middot; Variables &middot; f-strings &middot; Error Messages}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>The Gateway to Code</b><br/>Next weeks call an AI service from a short script, and that needs variables, text formatting and the ability to read an error message."])
    RV(["Real-Life Value<br/><b>Repeatable Small Tasks</b><br/>A short script does the same job the same way every time, and knowing how to read an error means you are not stuck when it fails."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>Careers in AI: Who Does What</b><br/><i>&#40;Roles, Job Postings&#41;</i><br/>Steps back to explain how AI developed and which roles build and run it."])
    F2(["Upcoming Session<br/><b>LLM API Calls with Keys and Templates</b><br/><i>&#40;API, Prompt Templates&#41;</i><br/>Uses your new Python skills to call a language model from a notebook."])
    F3(["Upcoming Module<br/><b>Module 3: AI for Creation &amp; Automation</b><br/><i>&#40;Images, Workflows&#41;</i><br/>Covers generating images and slides and building your first automated workflows."])
  end
  P1 ==>|&nbsp;Repeatable Steps&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Widen the View&nbsp;| F1
  F1 ==>|&nbsp;Back to Code&nbsp;| F2
  F2 ==>|&nbsp;Create&nbsp;| F3
  classDef previous fill:#eef4ff,stroke:#4f7ccf,color:#111827,stroke-width:2px;
  classDef current fill:#fff4d6,stroke:#d9a321,color:#111827,stroke-width:3px;
  classDef value fill:#eaf8ef,stroke:#3f9f63,color:#111827,stroke-width:2px;
  classDef future fill:#f4ecff,stroke:#8a61d1,color:#111827,stroke-width:2px;
  class P1 previous;
  class CS current;
  class CV,RV value;
  class F1,F2,F3 future;
  linkStyle default stroke-width:3px
```

---

## What You'll Learn

In this pre-read, you'll discover:

- What Google Colab is and how to run a Python "cell" in your browser with nothing to install
- How a variable works as a labelled box for a value, and the naming rules that keep your code readable
- How f-strings let you drop numbers and text into a sentence, so a script can write its own report line
- How to read a Python error message from the bottom up and find the exact line that failed
- A safe routine for letting an AI tool fix your code: share the error, read the fix, then test it before keeping it

---

## Detailed Explanation

### Google Colab: a notebook where you run code one cell at a time

Think of a lab notebook with separate boxes. You write one instruction in a box, press a button, and the result appears right below it. **Google Colab** is a free, browser-based notebook run by Google; you need only a Google account. A **cell** is one box that holds code, and **running** a cell tells Python to carry out its instructions.

To try it: open colab.research.google.com, choose New notebook, click in the first cell, type the line below and press the play button on the left of the cell (or press Shift + Enter).

```python
print("Hello, Colab")
```

You will see `Hello, Colab` appear under the cell. **`print()`** is a built-in instruction that shows a value on screen. Colab remembers what earlier cells did while the notebook session is open, so a value created in one cell can be used in the next. If you close the notebook and return later, run the cells again from the top.

> **Key mental model:** A cell is a small instruction you run and see the result of straight away. You never need to understand all of Python to use it; you only need to run, look, and adjust.

---

### Variables: labelled boxes, and the naming rules that keep them readable

A **variable** is a name that holds a value, like a labelled box on a shelf. You create one with the equals sign, which means "store this value under this name" (it is not a maths statement).

```python
product_name = "Granola"
units_sold = 35
unit_price = 150
revenue = units_sold * unit_price
print(revenue)
```

Running this shows `5250`. Text such as `"Granola"` must be wrapped in quotes and is called a **string**. A whole number such as `35` is an **integer**, and Python can multiply integers but cannot multiply a name it does not recognise.

Python expects certain **naming conventions**. These are the rules and habits for choosing variable names:

```
Do                                      Do not
units_sold   lowercase, words joined    UnitsSold    (works, but not the Python habit)
             by underscores (snake_case)
unit_price   describes what it holds    x, p, thing  (nobody remembers what they mean)
order_2      digits are allowed after   2nd_order    (cannot start with a digit)
             the first character
total_cost   no spaces                  total cost   (a space breaks the name)
```

Names are also **case-sensitive**: `unit_price` and `Unit_price` are two different boxes. If you re-use a name, the old value is replaced, which is useful and sometimes surprising.

> **Habit worth building:** Name variables so a colleague could read the script and guess its purpose. `units_sold * unit_price` explains itself; `a * b` does not.

---

### Strings and f-strings: sentences that fill themselves in

Business scripts mostly end in text: a report line, an email body, a message. A **string** is text inside quotes. An **f-string** is a string that starts with the letter `f` and has curly braces `{}` in which you place variable names or small calculations that Python fills in.

```python
customer = "Asha Menon"
units = 4
price = 150
print(f"Customer: {customer}")
print(f"{units} units x Rs {price} = Rs {units * price}")
print(f"Name in capitals: {customer.upper()}")
print(f"Big order: Rs {units * price * 20:,}")
```

```
Customer: Asha Menon
4 units x Rs 150 = Rs 600
Name in capitals: ASHA MENON
Big order: Rs 12,000
```

Three ideas are packed in here. First, anything inside `{}` is an **embedded expression**, so you can calculate right inside the sentence, as in `{units * price}`. Second, strings have built-in actions such as `.upper()`. Third, after a colon you can set the format: `:,` adds thousands separators, and `:.2f` shows two decimal places.

Compare the wrong way and the right way to join text and numbers:

```
Wrong:   print("Total: Rs " + total)       <- a text piece plus a number fails
Right:   print(f"Total: Rs {total}")       <- the f-string handles the number
```

> **Common misconception:** "I can just add a number to text with a plus sign." Python will not guess how to join them, and it stops with an error. The f-string is the clean fix.

---

### Reading an error message: start at the bottom

When Python cannot run a line, it stops and prints a **traceback**: a report of where it failed. New learners often see a wall of text and panic. A useful trick: read it from the bottom.

```
Traceback (most recent call last):
  File "script", line 3, in <module>
    total = units * unit_prce
NameError: name 'unit_prce' is not defined. Did you mean: 'unit_price'?
```

```
Bottom line   NameError: name 'unit_prce' is not defined
              -> the TYPE of problem and a plain-English reason
Line above    total = units * unit_prce
              -> the exact line that failed
Pointer       line 3 (in Colab, an arrow marks it)
              -> where to look in the cell
```

Three errors cover most beginner problems. A **NameError** means you used a name Python does not know, usually from a typo or because the cell that creates it has not been run. A **TypeError** means you mixed things that do not go together, such as text plus a number. A **SyntaxError** means the line is written in a way Python cannot read, such as a missing closing bracket or quote. In Colab, the wording and the layout of the upper lines can differ slightly, but the last line always names the error.

> **Key mental model:** The traceback is a map, not a punishment. The last line says what went wrong, and the line above it says where.

---

### Letting AI fix an error, and testing the fix before you keep it

AI chat tools are good at explaining and repairing small errors. The risk is accepting a fix you do not understand, which may hide a deeper problem or change what the script calculates. Use a three-step routine: **share, read, test.**

```
1. Share   Copy the code and the full error message into the chat
2. Read    Ask what went wrong and read the explanation and the fix
3. Test    Run the fixed code and compare with a result you know
```

A copy-paste prompt you can reuse:

```
I am a beginner. This Python code gives an error. Explain what the error means in
one or two sentences, then give the corrected code. Do not change what the code
calculates.

Code:
[paste your code]

Error:
[paste the last lines of the error message]
```

Then test. For example, the broken script from the earlier section should, after the fix, show a revenue for 45 units at Rs 120 of Rs 5400, which you can check in your head (45 x 120). If the result differs from the figure you worked out yourself, the fix is not yet safe, however confident the AI sounded. The same routine applies to a failing spreadsheet formula: paste the formula and the error (such as `#VALUE!`), accept the repair, then check the result against a total you can calculate by hand.

> **Habit worth building:** Never keep a fix because it "runs". Keep it because it runs and gives a result you have already worked out another way.

---

### Bringing it together: a small script you can trust

```
1. Open Colab and run a cell
2. Store the inputs in well-named variables
3. Calculate with them
4. Report with an f-string
5. If an error appears: read the last line, find the line number
6. If you ask AI to fix it: share code and error, read the fix, test against a known result
```

> **Forward connection:** In a later session you will call an AI model from a Colab notebook. That script will use variables for the settings, f-strings to build the prompt text, and everything you learned about reading errors when something goes wrong.

---

## Practice Exercises

**1. Pattern Recognition — Which names are valid and good?**

Decide for each name whether it is invalid Python, valid but poor, or valid and good.

- A. `total cost`
- B. `2nd_order`
- C. `x`
- D. `order_total`
- E. `Order_Total` (when the script earlier created `order_total`)

---

**2. Spot The Error — The report that will not print**

Explain what is wrong, which kind of error Python will report, and write the corrected line.

```python
region = "South"
total = 14850
print("Total for " + region + " is Rs " + total)
```

---

**3. Real-Life Application — A report line for your own work**

Pick a small calculation from your job (a price times a quantity, a discount, a headcount cost). Write three variables with good names, a calculation, and one f-string that prints a sentence with the result, formatted with thousands separators.

---

**4. Concept Detective — Fixed, yet wrong**

A script should print revenue for 45 units at Rs 120. An AI tool fixes an error, the code runs and prints `Revenue: Rs 540`. Explain why you should not trust this, what you would do to test it, and what the correct figure is.

---

**5. Planning Ahead — Your error-handling checklist**

Write a five-step checklist for what you will do the next time a Python cell shows a red error, including which line you read first, what you send to an AI tool, and how you will confirm the fix is safe.
