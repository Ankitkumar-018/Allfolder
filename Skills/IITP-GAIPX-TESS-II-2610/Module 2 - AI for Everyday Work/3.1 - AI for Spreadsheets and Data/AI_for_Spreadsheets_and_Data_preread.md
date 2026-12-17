# AI for Spreadsheets and Data

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>Where LLMs Work and Fail</b><br/><i>&#40;Fluent But Wrong, Reliable Tasks&#41;</i><br/>You learned that a model can sound confident and still be wrong, and how to sort tasks by how far you can trust the result."])
  end
  CS{{Current Session<br/><b>AI for Spreadsheets and Data</b><br/><i>Use a free AI tool to write formulas and summarise tables, then prove the results against the real data</i><br/>Lookup and SUMIF Formulas &middot; CSV Summaries &middot; Cleaning Plans &middot; Validation}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>Numbers You Can Defend</b><br/>The check-before-use habit from this session carries into every later workflow, report and automation in the course."])
    RV(["Real-Life Value<br/><b>Faster Sheets, Fewer Embarrassments</b><br/>Formulas and summaries that once took an hour of searching take minutes, and a quick reconciliation catches the wrong total before your manager does."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>AI for Writing and Meeting Communication</b><br/><i>&#40;Emails, Meeting Notes&#41;</i><br/>Moves from checking numbers to drafting clear emails, notes and status updates with AI."])
    F2(["Upcoming Session<br/><b>Applied Mini-Project: A Day's Work With AI</b><br/><i>&#40;Workflow, Validation&#41;</i><br/>Chains a document, a spreadsheet and a writing task into one checked workflow."])
    F3(["Upcoming Module<br/><b>Module 3: AI for Creation &amp; Automation</b><br/><i>&#40;Images, Automation&#41;</i><br/>Covers creating images, slides and video from prompts and building first no-code automations."])
  end
  P1 ==>|&nbsp;Check Before Use&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Words Next&nbsp;| F1
  F1 ==>|&nbsp;Combine Tasks&nbsp;| F2
  F2 ==>|&nbsp;Create and Automate&nbsp;| F3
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

- How to describe a calculation in plain words so an AI tool hands back a lookup or SUMIF formula that you can paste into Google Sheets
- What a CSV file really is, and how to get a trustworthy summary of one inside a free chat tool
- Why messy data quietly ruins totals, and how to rank an AI-written cleaning plan by what would break the most if you skipped a step
- The two-minute checks that catch a wrong formula, a wrong column and a total that does not reconcile
- How to test the claims in a written analysis or forecast against the figures they came from

---

## Detailed Explanation

### Asking for a formula: say the calculation, name the columns

Think of a spreadsheet formula as a small recipe. If you ask a cook for "something with chicken", you get a guess. If you say "grill two chicken breasts, no oil", you get what you wanted. An AI tool works the same way. Its formula is only as good as your description of the calculation.

A **lookup formula** finds a value in one table using a matching key from another, for example fetching a product's list price by its name. **SUMIF** adds up the numbers in one column only for rows where another column matches a condition, for example total revenue where the region is "East".

A prompt that works names four things: the tool, the columns, the calculation, and where the answer goes.

```
Weak prompt:     "Give me a formula for sales by region"

Strong prompt:   "I am using Google Sheets. Column C holds the region, column H
                  holds revenue in rupees, and the data runs from row 2 to row 38.
                  Write a formula for cell K2 that adds up revenue for the region
                  named in J2. Explain it in one sentence."
```

For a lookup, add the second table: "The price list is on a sheet called PriceList, with product names in A2:A6 and list prices in B2:B6. In cell I2, fetch the list price for the product in E2, and show a blank if the product is not found."

> **Key mental model:** The AI cannot see your sheet unless you describe it. Column letters, row range, the calculation in words, and the target cell turn a guess into a usable formula.

---

### Summarising a CSV or spreadsheet export inside a free AI chat tool

A **CSV** (comma-separated values) is a plain-text table: one row per line, columns separated by commas. Almost every system, from accounting tools to online shops, can export one, and Google Sheets can open it directly.

Free chat tools such as ChatGPT and Gemini can often take a CSV as an attached file. Upload limits on free plans can change, so keep a fallback: copy the rows and paste them into the chat as text (this works for a few hundred rows).

```
CSV file (plain text)                Same file opened in a sheet
order_id,region,units,unit_price     | order_id | region | units | unit_price |
O-1001,West,7,250                    | O-1001   | West   | 7     | 250        |
O-1002,East,9,800                    | O-1002   | East   | 9     | 800        |
```

A good summary prompt states the question, the columns to use, and the form of the answer:

```
The attached CSV has one row per order with columns order_id, region, units
and unit_price. Revenue is units multiplied by unit_price. Summarise total
revenue and the number of orders for each region in a table. List any
rows you could not use and say why.
```

The last sentence matters. It forces the tool to admit what it skipped, such as blank rows, instead of silently ignoring them.

> **Habit worth building:** Always ask the tool to list rows it could not use and the assumptions it made. A summary with no stated assumptions is hard to check.

---

### The cleaning plan: which steps break your numbers if you skip them?

Real exports are messy. The same region may appear as "East", "east" and "East " (with a trailing space), a duplicate row may have been exported twice, or a number may be blank. A **data-cleaning plan** is the list of fixes you apply before calculating. An AI tool will happily write one with ten or fifteen steps, but not every step matters equally.

The skill is **ranking** the steps by how badly the downstream calculations break if you skip them.

```
Step in the AI's cleaning plan                 If skipped...                          Rank
Remove the duplicate order row                 Revenue counted twice                  High
Fix "East " vs "East" spellings                SUMIF misses rows; totals too low      High
Decide what a blank units cell means           Silently treated as zero               High
Convert all dates to one format                Month summaries wrong or errors        Medium
Rename column headers to look nicer            Nothing in the numbers changes         Low
Sort rows by order date                        Nothing in the numbers changes         Low
```

A simple test for each step: "If I skip this, does any total, count or lookup change?" If yes, it goes to the top. If it is cosmetic, it goes to the bottom, and you can do it later or never.

> **Common misconception:** "A longer cleaning plan is a better plan." The best plan is short at the top: a few fixes that protect the numbers come first, and tidiness comes last.

---

### Validating a formula against the calculation you stated

An AI-written formula can look perfect and still answer a different question. **Validation** means proving the formula does what you asked before you rely on it. Three quick tools:

```
1. Read it back     Ask the AI to explain the formula in plain words;
                    compare with the calculation you stated.
2. Small test       Pick one region with only a few rows, add them by hand
                    on a calculator, and compare with the formula result.
3. Edge test        Try a value that is missing or spelled differently
                    and see what the formula does.
```

Worked example. You asked for revenue for "East". The formula returns 64,900. By filtering the sheet to East rows you add them by hand and get 105,400. The difference of 40,500 is a single row where the region reads "East " with a trailing space. The formula was correct for what it matched; the data was the problem. Without the hand check you would never have known.

> **Forward connection:** In the next session you will draft emails and notes with AI. The same rule applies: you read and test it before it goes out under your name.

---

### Where it goes wrong: wrong column, totals that do not reconcile, and unchecked claims

Two failure patterns show up again and again with AI and data.

**Wrong column assumed.** If your sheet has both `unit_price` and `list_price`, a tool may pick one without telling you. The answer looks plausible and is quietly wrong. Prevention: name the exact column in the prompt, and ask the tool to say which columns it used.

**Totals that do not reconcile.** A **reconciliation check** means that the parts must add up to the whole.

```
Revenue for North + South + East + West   =  596,350
Grand total of all rows (SUM of revenue)   =  636,850
Difference                                 =   40,500   <- some rows fell through
```

A gap means rows were missed, doubled or mislabelled. Do not use the numbers until you find the gap.

The same discipline applies to **written output**. When an AI drafts an analysis or a forecast, every claim in it must be traced back to a figure in the source. Take the sentence "North drives about half of revenue." Check it: North revenue divided by total revenue. If the answer is 41%, the sentence must be changed, not defended. A forecast ("sales will grow 20% next quarter") needs the same question: which figures does that come from, and did you give them to the tool?

> **Watch out:** A confident, well-formatted paragraph is not evidence. Treat every number, ranking and trend word ("fastest", "doubled") as a claim to be traced.

---

### Bringing it together: the ask, test and reconcile loop

```
1. Describe     Tool, columns, calculation, target cell
2. Generate     Ask for the formula or summary, plus assumptions
3. Clean        Rank cleaning steps by what would break totals; do those first
4. Validate     Read it back, hand-check a small case, test an edge case
5. Reconcile    Do the parts add up to the whole?
6. Trace        Check each claim in the written analysis against a figure
```

This loop is also a template for the rest of the module: the AI is fast at drafting, and you are responsible for the evidence. In the live session you will run it on a small sales file that has been seeded with real-world mess.

> **Habit worth building:** Write down, next to every AI result you use, how you checked it. It takes ten seconds and makes your work defensible.

---

## Practice Exercises

**1. Pattern Recognition — Which tool for which job?**

Decide whether each request is best served by a lookup formula, a SUMIF, or a cleaning step:

- A. Find the manager's name for each employee ID from a separate staff table
- B. Add up expenses only for the "Travel" category
- C. Turn "Mumbai ", "mumbai" and "MUMBAI" into one spelling
- D. Show each product's list price next to every order

---

**2. Spot The Error — The helpful but vague prompt**

A colleague types: "Write a formula to total sales for the north." The tool returns `=SUMIF(B:B,"north",D:D)`, but the region is actually in column C and revenue is in column H. Name two things missing from the prompt, and write a better prompt.

---

**3. Real-Life Application — The late expenses sheet**

Your team exported 200 expense rows. Some rows are duplicated, some amounts are blank, and category names are spelled in several ways. You must report total spend per category by tomorrow. Write the prompt you would give the AI tool to summarise it, and name the one assumption you want it to state.

---

**4. Concept Detective — The total that was too low**

Your four regional totals add up to 596,350. The grand total of the sheet is 636,850. The AI says its SUMIF formulas are correct. Explain how both can be true and what you would look for first.

---

**5. Planning Ahead — Rank the cleaning plan**

An AI tool proposes this cleaning plan for a sales file: (a) change the header font, (b) remove duplicate orders, (c) fix inconsistent region spellings, (d) sort by date, (e) decide how to treat blank unit counts. Rank them from most to least important for the correctness of your totals, and give a one-line reason for your top two. Then add one check you would run on a sentence in the AI's written summary before sending it to your manager.
