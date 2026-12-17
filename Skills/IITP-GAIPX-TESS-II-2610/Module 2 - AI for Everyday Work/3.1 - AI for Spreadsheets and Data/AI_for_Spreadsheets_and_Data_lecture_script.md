# Instructor Reference: Session 3.1 — AI for Spreadsheets and Data

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Conceptual with no-code hands-on | Tools: ChatGPT (Free plan), Gemini (Free plan), Google Sheets (free), supplied `regional_sales.csv` and `price_list.csv` | Prior: Where LLMs Work and Fail | Next: AI for Writing and Meeting Communication | Visual load: Medium | Room: virtual (screen share)

**Goal:** Teach learners to get formulas and data summaries from a free AI chat tool, rank a cleaning plan by what would break the numbers, and prove every formula, summary and written claim against the real data before using it.

**Student profile:** Non-technical working professionals who use spreadsheets for reporting, have just learned that fluent AI answers can be wrong, and want to use AI on numbers without embarrassment.

**Key outcome:** By the end, every learner has written a prompt that returns a formula, a prompt that returns a CSV summary, ranked a cleaning plan, and validated formulas, totals and a written paragraph against the sheet.

| Block | Minutes |
|---|---|
| Segment 1 — Asking AI for a lookup or SUMIF formula | 18 |
| Segment 2 — Summarising a CSV or spreadsheet export in a chat tool | 18 |
| Break 1 | 5 |
| Segment 3 — Ranking an AI cleaning plan by what breaks downstream | 18 |
| Segment 4 — Validating an AI formula against the stated calculation | 18 |
| Break 2 | 5 |
| Segment 5 — Failure patterns and checking claims in a written analysis | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup (before class):** Share two small files in this folder with learners: `regional_sales.csv` (37 rows of invented office-supply orders: order_id, order_date, region, sales_rep, product, units, unit_price) and `price_list.csv` (5 products with list_price). The sales file is deliberately messy: "north" in lowercase, "East " with a trailing space, a duplicated order O-1015, two blank unit cells, and one date written as 05/03/2026. Learners import both into one Google Sheet: `regional_sales.csv` on a tab called Sales, and `price_list.csv` on a tab called PriceList (File, Import, Upload, "Insert new sheet"). Add column H on Sales with the header `revenue` and the formula `=F2*G2` filled down to row 38. Test the day before that free ChatGPT and Gemini accept the CSV upload; the fallback is to paste the rows as text. Keep the facts in the Answer Key private until the hand checks are done.

---

## SEGMENT 1 — Asking AI for a Lookup or SUMIF Formula `(18 min)`

> Instructor note: 2.3 taught that fluent output can be wrong. Name it; today we apply that to numbers.

**Hook-in** `(30 sec)`

"Last session we saw that a model can sound sure and be wrong. Spreadsheets are where that hurts most, because a wrong number looks exactly like a right number. So today: let AI write the formula, and then we prove it."

**Concept** `(4 min)`

Analogy: Ordering from a cook. "Something with chicken" gets you a guess. "Grill two chicken breasts, no oil, with rice" gets you your meal. A formula request is the same: the AI cannot see your sheet, so your description is the whole recipe.

**A lookup formula fetches a value from another table using a matching key, and a SUMIF adds up one column only for rows where another column meets a condition.**

Why it matters: Describing the calculation precisely turns an hour of searching for syntax into a two-minute task.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Tool: Google Sheets"] --> E["Strong prompt"]
    B["Columns and row range"] --> E
    C["Calculation in words"] --> E
    D["Target cell"] --> E
    E --> F["Formula you can test"]
```

> **Say while pointing:** "Four ingredients on the left all feed one prompt; leave one out and the AI fills the gap with a guess."

**Implementation / Demonstration** `(8 min)`

Screen share the Sales tab. Show the weak prompt first, then the strong one, in ChatGPT or Gemini.

Weak prompt:

```
Give me a formula for sales by region
```

Expected: A generic formula that uses invented column letters and often asks you a clarifying question. It will not match the sheet.

Strong prompt (SUMIF):

```
I am using Google Sheets. On the Sales tab, column C holds the region, column H holds revenue in rupees, and the data runs from row 2 to row 38. Write a formula for cell K2 that adds up revenue for the region named in J2. Explain it in one sentence.
```

Type `East` in J2 and paste the formula in K2. A typical answer is `=SUMIF($C$2:$C$38, J2, $H$2:$H$38)`; the exact wording varies.

Expected:
```
K2 shows 64900 when J2 is East.
Change J2 to South: 237250.  North: 267850.  West: 26350.
```

Do not explain the 64,900 yet; say "keep this number, we will come back to it".

Strong prompt (lookup):

```
I am using Google Sheets. On the Sales tab, column E holds the product name. On a tab called PriceList, product names are in A2:A6 and list prices in B2:B6. In cell I2 on the Sales tab, write a formula that fetches the list price for the product in E2, and shows a blank if the product is not found. Explain it in one sentence.
```

A typical answer is `=IFERROR(VLOOKUP(E2, PriceList!$A$2:$B$6, 2, FALSE), "")`. Fill down to row 38.

Expected:
```
I2 (Notebook Pack) shows 250.
I3 (Desk Lamp) shows 800.
Every row shows a list price; none are blank.
```

Say: "Notice that I asked for a blank when not found, and that I asked for a one-sentence explanation. Both cost nothing, and both make the formula easier to check."

**Key point**

**Name the tool, the columns, the calculation and the target cell, and the AI stops guessing.**

**Room check** `(30 sec)`

> **Ask:** "In the strong prompt, what is the one thing that tells the AI which column to add up?"
>
> **Answer:** The statement that column H holds revenue; without it the tool may sum a different column.

**Student try** `(3 min)`

Write a prompt that gives a formula for the total units sold of the product named in cell M2 (units are in column F, products in column E, rows 2 to 38). Paste the formula and type Desk Lamp in M2.

Success: The formula returns 77.

---

## SEGMENT 2 — Summarising a CSV or Spreadsheet Export in a Chat Tool `(18 min)`

**Hook-in** `(30 sec)`

"A formula answers one question you already know how to ask. Sometimes you just hold a file and want to know what is in it. That is the second use: the summary."

**Concept** `(4 min)`

Analogy: Handing a stack of printed order slips to a quick intern and saying "tell me how we did by region". The intern gives you a neat table in minutes, but a good one also says "I skipped two slips with no quantity".

**A CSV is a plain-text table with one row per line and columns separated by commas, and a chat tool can summarise it if you state the question, the columns and the form of the answer.**

Why it matters: Every system, from accounting to online shops, exports CSV, so this is the fastest route from a raw export to a first view of the numbers.

**Implementation / Demonstration** `(8 min)`

1. Show the file opened in a plain text editor first (a few lines of commas), then in Sheets: same data.
2. In a new ChatGPT or Gemini chat, attach `regional_sales.csv` (or paste the rows if upload is blocked) and send:

```
The attached CSV has one row per order with columns order_id, order_date, region, sales_rep, product, units and unit_price. Revenue is units multiplied by unit_price. Give me a table of total revenue and number of orders for each region, then one line for the grand total. List any rows you could not use or had to treat specially, and say why. State every assumption you made.
```

Expected:
```
The tool returns a four-row table (North, South, East, West) with revenue and order counts, a grand total, and a list of notes.
Good signs: it mentions the two blank unit cells, and perhaps the duplicate order id O-1015 or the inconsistent region spellings.
Numbers vary by tool. If it counts every row and treats "north" as North, the grand total is 636,850. If it removes the duplicate O-1015, the grand total is 627,850.
Neither tool run is guaranteed to spot every problem; that is why we check.
```

Compare two learners' answers on screen. Say: "Different tools, different assumptions, different totals. The question is not whose is right yet; it is whether each one told us what it assumed."

Point at the line where the tool lists skipped rows: "This sentence in the prompt is what made it show its hand."

**Key point**

**Ask the tool for the summary and also for the rows it skipped and the assumptions it made.**

**Room check** `(30 sec)`

> **Ask:** "Your tool returns a clean table and no notes at all. What do you ask next?"
>
> **Answer:** "Which rows did you skip or treat specially, and what did you assume?" A summary with no stated assumptions cannot be checked.

**Student try** `(3 min)`

Ask your tool for total units by product, with the same request to list skipped rows and assumptions. Note the units total.

Success: A five-product table with a stated total. The total is 230 if every row counts, or 224 if the duplicate order is removed; either is fine if the tool says which.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: the AI gave us a plan for cleaning this data. Ten steps. Which two would ruin our totals if we skipped them?"

---

## SEGMENT 3 — Ranking an AI Cleaning Plan by What Breaks Downstream `(18 min)`

**Hook-in** `(30 sec)`

"Before the break the two tools gave us different grand totals from the same file. The reason is messy data. Now we ask an AI for a cleaning plan, and the skill is deciding which steps matter."

**Concept** `(4 min)`

Analogy: Before a house inspection you can tidy the books on the shelf or fix the leaking pipe. Both look like preparation, but only one stops the ceiling from falling in. A cleaning plan has pipes and bookshelves too.

**A data-cleaning plan is the list of fixes applied before calculating, and you rank its steps by whether skipping them would change a total, a count or a lookup.**

Why it matters: AI plans are long and equally confident about every step, so ranking is the human judgement that saves your numbers.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TB
    A["If I skip this step..."] --> B{"Does any total, count or lookup change?"}
    B -->|Yes| C["High priority: do first"]
    B -->|Only a little or sometimes| D["Medium: do next"]
    B -->|No, only looks different| E["Low: later or never"]
```

> **Say while pointing:** "One question at the top, three outcomes below; the left branch is where your numbers are protected."

**Implementation / Demonstration** `(8 min)`

Send in the same chat:

```
List the data quality problems in this file that could affect revenue totals, and propose a numbered cleaning plan. For each step, say what problem it fixes.
```

Expected:
```
A numbered plan of roughly 5 to 10 steps. The exact list varies. Typical items: remove duplicate orders, standardise region spellings and trim spaces, handle blank unit counts, standardise date format, check numeric columns, rename headers, sort rows.
```

Now rank on screen using real impact, with the facts known for this file:

| Step | If skipped | Rank |
|---|---|---|
| Remove duplicate order O-1015 | Revenue overstated by 9,000 (636,850 instead of 627,850) | High |
| Fix "East " (trailing space) and case in region | A SUMIF for East returns 64,900 instead of 105,400 | High |
| Decide what a blank units cell means | Two orders (O-1008, O-1026) count as zero revenue without anyone choosing that | High |
| Standardise 05/03/2026 to one date format | A month summary may file the order under March or May | Medium |
| Rename headers | No number changes | Low |
| Sort rows by date | No number changes | Low |

Say: "Same test for every step: if I skip it, does any number move? Cosmetic steps go last. And the third one is a decision, not a fix: blank could mean zero or unknown, and only the business knows."

Show the effect live: delete the duplicate last row (row 38, order O-1015) and watch `=SUM(H2:H38)` drop from 636,850 to 627,850. Undo afterwards so the Segment 5 reconciliation still shows the original gap.

**Key point**

**Rank cleaning steps by what would break a number if skipped, and do those first.**

**Room check** `(30 sec)`

> **Ask:** "The AI's plan has 'make all column headers Title Case' as step 1. Where does it rank?"
>
> **Answer:** Low: no total, count or lookup changes if you skip it.

**Student try** `(3 min)`

Your tool's plan, or this list: (a) bold the header row, (b) remove duplicate orders, (c) fix region spellings, (d) sort by order id, (e) decide what blank units mean. Write them in order, most to least damaging if skipped.

Success: (b), (c), (e) in the top three in any order, and (a) and (d) at the bottom, with a one-line reason for the top one.

---

## SEGMENT 4 — Validating an AI Formula Against the Stated Calculation `(18 min)`

**Hook-in** `(30 sec)`

"Remember the 64,900 for East from the first segment? I told you to keep it. Now we find out whether it is true."

**Concept** `(4 min)`

Analogy: A tailor measures twice before cutting. The tape measure is not distrust of the tailor; the cloth is expensive. Validation is your tape measure for formulas.

**Validation proves that a formula or summary does exactly what you stated, using a read-back, a small hand-checked case and an edge test.**

Why it matters: A formula that runs without errors can still answer a different question, and only a deliberate check will show it.

**Implementation / Demonstration** `(8 min)`

Run the three tests on the East formula in K2.

Test 1, read-back. Ask the AI: "Explain in plain words what this formula adds up." Compare with the stated calculation ("revenue for the region in J2").

Test 2, small hand check. On the Sales tab choose Data, Create a filter, and filter column C to show only East. Select the revenue cells in H and read the Sum at the bottom right of Sheets (or add the visible numbers on a calculator).

Expected:
```
Filter shows 7 rows for "East"; their revenue adds up to 64,900. The formula matches the hand check.
```

Test 3, edge test. Now look at the filter list for column C.

Expected:
```
The filter list shows both "East" and "East " (with a trailing space) as separate entries.
The "East " row is order O-1011: 9 units of Office Chair at 4,500 = 40,500.
True East revenue, with the spelling fixed, is 64,900 + 40,500 = 105,400.
```

Say: "The formula was correct for what it matched. The data was the problem, and only the edge test showed it. Also note that SUMIF ignores upper and lower case, so 'north' was counted with North, but it does not ignore a trailing space."

Next, show a formula that fails the read-back. Suppose the AI had returned `=SUMIF(C2:C38,"East",G2:G38)`.

Expected:
```
Read-back: "adds up the unit price column for East rows", not revenue.
Result: 9,450 instead of 64,900. It runs with no error, and it is wrong.
```

**Key point**

**A formula that runs is not a formula that is right: read it back, hand-check one small case, then test an edge.**

**Room check** `(30 sec)`

> **Ask:** "A formula returns 9,450 and your hand check says 64,900. Which do you trust, and why?"
>
> **Answer:** The hand check: you did it on the real rows. Then find why the formula differs, here a wrong column.

**Student try** `(3 min)`

Run the three tests on your own SUMIF for West (it should be 26,350). Write one sentence for each test saying what you did and what you saw.

Success: Three sentences, and the hand-checked West total matching 26,350.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: two ways AI quietly goes wrong with data, and how we check a written report line by line."

---

## SEGMENT 5 — Failure Patterns and Checking Claims in a Written Analysis `(18 min)`

**Hook-in** `(30 sec)`

"Earlier we found a gap of 40,500. Two failure patterns explain most gaps like it, and the same discipline checks paragraphs the AI writes about your data."

**Concept** `(4 min)`

Analogy: An accountant never signs off until the trial balance ties. If the columns do not add up, the books are wrong somewhere, even when every single line looks fine.

**A reconciliation check demands that the parts add up to the whole, and a claim check traces each sentence of a written analysis back to a figure in the source.**

Why it matters: Wrong-column answers and unreconciled totals look believable, and the written summary built on them carries the error into a meeting.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["North 267,850"] --> S["Sum of parts: 596,350"]
    B["South 237,250"] --> S
    C["East 64,900"] --> S
    D["West 26,350"] --> S
    S --> G{"Equals grand total 636,850?"}
    G -->|No: gap 40,500| H["Find the missing rows"]
```

> **Say while pointing:** "Four regional totals feed the sum on the right; the diamond is the question, and the gap on the exit arrow is the 'East ' row."

**Implementation / Demonstration** `(8 min)`

Part A: wrong column. Ask the tool: "Rank the four regions from best to worst." Then ask it "By what measure?"

Expected:
```
Ranking by revenue (after cleaning): North 258,850; South 237,250; East 105,400; West 26,350.
Ranking by units (after cleaning): North 67; East 61; South 57; West 39.
East and South swap places depending on the column the tool picked. Neither is wrong, but the question must say which.
```

Part B: reconciliation. In Sheets type four SUMIFs for North, South, East, West and add them; compare with `=SUM(H2:H38)`.

Expected:
```
Parts: 267,850 + 237,250 + 64,900 + 26,350 = 596,350
Grand total (SUM of H): 636,850
Gap: 40,500, which is the "East " row.
```

Part C: claim check. Ask the tool to write a three-sentence summary of the regional sales for a manager, or use this invented AI paragraph:

"Q1 revenue was Rs 6.4 lakh. North drives about half of it. Standing Desk was the top product. South was our fastest-growing region, and at this pace Q2 will reach Rs 8 lakh."

Check each claim on the cleaned file (grand total 627,850):

| Claim | Check against the sheet | Verdict |
|---|---|---|
| Revenue was Rs 6.4 lakh | 636,850 counts the duplicate; cleaned total is 627,850, about 6.3 lakh | Wrong as stated |
| North drives about half | 258,850 / 627,850 = 41% | Wrong: say "about 41%" |
| Standing Desk was the top product | 336,000, the largest of five products (about 54%) | Supported |
| South was fastest-growing | No growth figures were calculated or supplied; a growth claim needs period-by-period totals first | Unsupported |
| Q2 will reach Rs 8 lakh | No growth assumption stated or given to the tool | Unsupported |

Say: "Supported, wrong, unsupported. Wrong ones get corrected. Unsupported ones get deleted, or backed with data you supply and a stated assumption."

**Key point**

**Make the parts add up to the whole, and trace every claim in the write-up to a figure in the data.**

**Room check** `(30 sec)`

> **Ask:** "The AI says 'sales will grow 20% next quarter'. What is the first question you ask?"
>
> **Answer:** "Which figures is that based on?" A forecast needs a stated source or assumption, or it is unsupported.

**Student try** `(3 min)`

Take the claim "North is the top region by revenue" and the claim "West is growing fast". Mark each Supported, Wrong or Unsupported and give the figure or reason.

Success: North top by revenue is Supported (258,850, the highest); "West growing fast" is Unsupported because the file shows no growth figures.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Pasting the formula because it did not show an error

**Wrong:**
"It returned a number, so it works."

**Right:**
Read it back, test one small case by hand, and try an edge case.

**Why it matters:** A formula can run perfectly and answer a different question.

### Mistake 2: Letting the tool choose the column

**Wrong:**
"Total sales by region" with no column named.

**Right:**
"Revenue is in column H; use that."

**Why it matters:** The tool may sum units or price, and the output still looks professional.

### Mistake 3: Trusting a summary with no assumptions or skipped rows

**Wrong:**
Using a table of regional totals as given.

**Right:**
Asking for skipped rows and assumptions, then reconciling with the grand total.

**Why it matters:** Silent decisions about duplicates and blanks move the totals.

### Mistake 4: Cleaning everything and ranking nothing

**Wrong:**
Spending the hour on fonts and sorting.

**Right:**
Doing the steps that protect totals first.

**Why it matters:** Time spent on cosmetics leaves the real errors in.

### Mistake 5: Copying an analysis paragraph without tracing its claims

**Wrong:**
Sending "North drives about half of revenue" because it sounds right.

**Right:**
Calculating 258,850 / 627,850 = 41% and correcting the sentence.

**Why it matters:** Your name is on the report, not the tool's.

**Live room check:**

> **Ask:** "Your four regional totals add up to Rs 5.9 lakh and the grand total is Rs 6.4 lakh. The AI says nothing is wrong. What do you do?"
>
> **Answer:** Do not use the numbers. Find the Rs 50,000 gap: look for mislabelled or misspelled regions, missing rows or duplicates.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Write a prompt that returns a stated summary from a CSV attached in a chat tool | State the question, the columns and the answer form, and ask for skipped rows and assumptions. |
| Write a prompt that produces a spreadsheet formula for a stated calculation | Name the tool, columns, row range, calculation and target cell. |
| Prioritize the steps in an AI-generated data-cleaning plan by which would break downstream calculations if skipped | If skipping a step changes a total, count or lookup, it goes first; cosmetic steps go last. |
| Validate an AI-suggested spreadsheet formula against the stated calculation before using it | Read it back, hand-check a small case, test an edge. |
| Validate every claim or assumption in a written analysis, draft or forecast against its source facts or figures | Mark each claim Supported, Wrong or Unsupported against the data. |

Quick fire quiz (4 min, cold-call; answers in brackets):

1. What four things belong in a formula prompt? (Tool, columns and rows, calculation, target cell)
2. What does a lookup formula do? (Fetches a value from another table using a matching key)
3. What does SUMIF do? (Adds a column only where another column meets a condition)
4. What is a CSV? (A plain-text table, commas between columns)
5. Which sentence in a summary prompt reveals silent decisions? (Ask for skipped rows and assumptions)
6. Which ranks higher: removing duplicates or renaming headers? (Removing duplicates)
7. Name the three validation tests. (Read-back, small hand check, edge test)
8. What does reconciling mean? (Parts add up to the whole)
9. Our East SUMIF returned 64,900; what was the true East figure? (105,400, because of "East ")
10. A forecast sentence has no source figures. Verdict? (Unsupported)

**Path forward:**
AI for Writing and Meeting Communication — You can now trust a number only after you have checked it. Next we apply the same read-and-verify habit to words: drafting emails that put the ask first, writing meeting notes with decisions and owners, and turning a rough draft into something a non-specialist can act on.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- If a free tool refuses the file, paste the rows. Roughly 37 rows is fine.
- Tools will not give identical numbers. Welcome that; it is the lesson about assumptions.
- Google Sheets menu names change slightly over time; if a menu is missing, search for "Create a filter" in the Help search box.
- Avoid presenting any single tool as "better"; focus on whether it stated its assumptions.

### Materials Checklist

- [ ] `regional_sales.csv` and `price_list.csv` for every learner
- [ ] Google Sheet set up with Sales and PriceList tabs and column H (revenue)
- [ ] ChatGPT and Gemini free accounts, with the paste-rows fallback
- [ ] The ranking table (Segment 3) and the claim table (Segment 5) on a slide

### Timing Contingencies

- Running short: Skip the lookup demo in Segment 1 and show only SUMIF; in Segment 5 drop Part A.
- Running ahead: Ask the tool to rewrite the cleaned file's summary in a three-line manager update and trace each claim.

### Answer Key

- S1 Student try: Total units for Desk Lamp = 77.
- S2 Student try: 230 units total with every row, 224 without the duplicate order.
- S3 Student try: Duplicates, region spellings and the blank-units decision on top; bold header and sorting at the bottom.
- S4 Student try: West total 26,350.
- S5 Student try: "North top by revenue" is Supported; "West growing fast" is Unsupported.
- Key facts: Rows 37; unique orders 36; grand total 636,850 raw, 627,850 clean; revenue by region (clean) North 258,850, South 237,250, East 105,400, West 26,350; product revenue (clean) Standing Desk 336,000, Office Chair 162,000, Desk Lamp 61,600, Monitor Stand 57,000, Notebook Pack 11,250.

### Glossary

- **CSV:** A plain-text table where each line is a row and commas separate the columns.
- **Lookup formula:** A formula that fetches a value from another table using a matching key.
- **SUMIF:** A formula that adds numbers only for rows meeting a condition.
- **Data-cleaning plan:** The list of fixes applied to a dataset before calculation.
- **Reconciliation:** Checking that the parts of a calculation add up to the whole.
- **Validation:** Proving that a formula or claim does what you stated.
