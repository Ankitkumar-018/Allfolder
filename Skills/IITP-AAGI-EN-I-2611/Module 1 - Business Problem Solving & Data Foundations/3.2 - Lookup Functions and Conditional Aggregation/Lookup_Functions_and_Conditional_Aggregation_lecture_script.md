# Instructor Reference: Session 3.2 — Lookup Functions and Conditional Aggregation

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Spreadsheet + AI tool | Tools: Google Sheets; ChatGPT (Free plan), Claude (Free plan) or Gemini (Free plan) | Prior: Spreadsheet Formulas and Data Cleaning | Next: Pivot Tables and Analysis | Visual load: Low

**Goal:** Get students to pull values from a second table with VLOOKUP and XLOOKUP, diagnose and handle `#N/A`, total and count by conditions with SUMIFS and COUNTIFS, assign bands with an approximate-match lookup, and use an AI tool to explain a lookup error.

**Student profile:** A working professional who can now write, copy, and clean formulas in Google Sheets (last session), but still types category names by hand because the sheet holds only one table.

**Key outcome:** By the end, every student has an order table that fetches Category, Unit Cost, and Band from reference tables, and a small summary block that totals revenue by category, city, and band, with every number reconciling to the grand total.

| Block | Minutes |
|---|---|
| Segment 1 — VLOOKUP: Exact Match from Another Table | 18 |
| Segment 2 — XLOOKUP and an Explicit Not-Found Result | 18 |
| Break 1 | 5 |
| Segment 3 — Fixing #N/A, IFERROR and IFNA | 18 |
| Segment 4 — SUMIFS and COUNTIFS over Multiple Criteria | 18 |
| Break 2 | 5 |
| Segment 5 — Banding with a Lookup, and Asking an AI Tool about a Lookup Error | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup (first 4 minutes):** Create a new Google Sheet with three tabs named `Orders`, `Products`, and `Bands`. This is the same online grocery store from 3.1: the nine cleaned orders after duplicate removal, plus one new order (ORD-1010, a product the store has not listed yet). Paste each block into cell A1 of its tab.

`Orders` tab:

```text
Order ID	Customer	City	Product Code	Qty	Unit Price	Line Total
ORD-1001	Priya Sharma	Bengaluru	101	2	640	1280
ORD-1002	Rahul Verma	Mumbai	102	3	180	540
ORD-1003	Anita Iyer	Chennai	103	4	165	660
ORD-1004	Karan Mehta	Delhi	104	1	520	520
ORD-1005	Sneha Reddy	Bengaluru	103	2	165	330
ORD-1006	Vikram Singh	Delhi	102	5	180	900
ORD-1007	Meera Nair	Chennai	101	1	640	640
ORD-1008	Arjun Patel	Mumbai	104	3	520	1560
ORD-1009	Divya Joshi	Bengaluru	102	2	180	360
ORD-1010	Rohit Das	Kolkata	105	2	95	190
```

`Products` tab:

```text
Code	Item	Category	Unit Cost
101	Basmati Rice 5kg	Staples	560
102	Toor Dal 1kg	Pulses	150
103	Sunflower Oil 1L	Oils	140
104	Atta 10kg	Staples	450
```

`Bands` tab:

```text
Min Order Value	Band
0	Basic
500	Silver
1000	Gold
```

**Plant two realistic data problems on `Orders`.** After pasting, retype two cells so the product code is text, not a number:

1. In `D6` (ORD-1005) type an apostrophe and then 103, like `'103`. It now looks the same but is text.
2. In `D8` (ORD-1007) type `'101` followed by one space at the end, like `'101 `.

Check: `D2` is right-aligned (number); `D6` and `D8` are left-aligned (text). Product 105 is intentionally missing from `Products`.

Instructor note: If someone's Sheets behaves differently with the apostrophe, they can use Format > Number > Plain text on `D6` and `D8` and retype the values. The goal is the same: two text codes among numeric ones.

---

## SEGMENT 1 — VLOOKUP: Exact Match from Another Table `(18 min)`

> Instructor note: Students cleaned text, converted types, and removed duplicates in 3.1. Name it once: today's lookups depend on exactly that cleanliness. No reteaching.

**Hook-in** `(30 sec)`

"Last session you cleaned one table. Look at `Orders` now: it has a product code but no category, and no cost. Those facts live in `Products`. Typing them by hand for 10 rows is annoying; for 10,000 it is impossible."

**Concept** `(4 min)`

Analogy: A VLOOKUP is a railway enquiry counter. You give the clerk a train number (the key), he finds that row in the big timetable, and reads out the column you asked for, like platform or departure time. If the number is not in the timetable, he says "no such train".

**`VLOOKUP(search_key, range, column_index, FALSE)` finds the search key in the first column of the range and returns the value from the column number you choose in the same row, and `FALSE` demands an exact match.**

Why it matters: Reference data such as prices, categories, and regions lives in one master table, and lookups attach it to transaction rows without retyping.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Orders: code 104"] --> B["Find 104 in first column of Products"]
    B --> C["Same row: Code, Item, Category, Unit Cost"]
    C --> D["Column 3 = Staples"]
```

> **Say while pointing:** "The code 104 comes from the order, we search for it down the first column of Products, and then we count across to column 3 in the same row to pick up Staples."

**Implementation / Demonstration** `(9 min)`

1. In an empty cell such as `Q1`, type a single test:

```text
=VLOOKUP(104,Products!A2:D5,2,FALSE)
```

2. In `H1` type `Category`. In `H2` type the real formula and fill down to row 11:

```text
=VLOOKUP(D2,Products!$A$2:$D$5,3,FALSE)
```

3. In `I1` type `Unit Cost`. In `I2` type the formula below and fill down:

```text
=VLOOKUP(D2,Products!$A$2:$D$5,4,FALSE)
```

4. Show the left-lookup limit in `Q2`:

```text
=VLOOKUP("Atta 10kg",Products!A2:D5,1,FALSE)
```

Expected:
```text
Q1 = Atta 10kg
H2:H11 = Staples, Pulses, Oils, Staples, #N/A, Pulses, #N/A, Staples, Pulses, #N/A
I2:I11 = 560, 150, 140, 450, #N/A, 150, #N/A, 450, 150, #N/A
Left-lookup test = #N/A (the key is not in the first column)
```

Say: "Four arguments: what to look for, where to look, which column to return counting from the left of the range, and `FALSE` for exact match. Always type `FALSE`. The dollar signs on the range come from 3.1: the table must not slide as we fill down. Seven rows work, three show `#N/A`. Do not fix them yet, we will find out why in Segment 3. Two limits to remember: VLOOKUP can only look in the first column of the range, and the column number is a position that breaks if someone inserts a column."

With the lookup working, add a derived margin: in `J2` type `=F2-I2`, which gives 80 for ORD-1001 (640 minus 560).

**Key point**

**VLOOKUP needs four things: the key, the table, the column number, and FALSE for an exact match.**

**Room check** `(30 sec)`

> **Ask:** "Why do we lock the range as `$A$2:$D$5` but leave `D2` unlocked?"
>
> **Answer:** The table must stay fixed for every row, while the key must move to the next order's code on each row.

**Student try** `(3 min)`

Use a VLOOKUP to return the Item name for the code in `D2` into `Q3`, then compute the unit margin for ORD-1004 in `J5`.

Success: `Q3` shows `Basmati Rice 5kg` (column 2) and `J5` shows 70 (520 minus 450).

---

## SEGMENT 2 — XLOOKUP and an Explicit Not-Found Result `(18 min)`

**Hook-in** `(30 sec)`

"VLOOKUP had two weak spots: it only looks left to right, and it counts columns by number. XLOOKUP fixes both, and lets you say what to show when nothing is found."

**Concept** `(4 min)`

Analogy: With VLOOKUP you tell the clerk "go to the third column". With XLOOKUP you point at the column itself: "look in this list, and read the answer from that list". Even if someone adds a column in between, you are still pointing at the right list. And you can tell the clerk upfront what to say if he finds nothing.

**`XLOOKUP(search_key, lookup_range, result_range, not_found_value)` searches one range and returns the matching value from another range, defaults to an exact match, and shows your own text when nothing is found.**

Why it matters: XLOOKUP does not break when columns move, can look left, and replaces a cryptic `#N/A` with a message the reader understands.

**Implementation / Demonstration** `(9 min)`

1. Replace the formula in `H2` with XLOOKUP and fill down:

```text
=XLOOKUP(D2,Products!$A$2:$A$5,Products!$C$2:$C$5,"Not in catalogue")
```

2. Look left, which VLOOKUP could not do. In a spare cell type:

```text
=XLOOKUP("Atta 10kg",Products!B2:B5,Products!A2:A5)
```

3. Show robustness. Put the old VLOOKUP back in `M2`: `=VLOOKUP(D2,Products!$A$2:$D$5,3,FALSE)`. Now on the `Products` tab, right-click column C > Insert 1 column left. Look at `H2` and `M2`, then press Ctrl+Z to undo.

Expected:
```text
H2:H11 = Staples, Pulses, Oils, Staples, Not in catalogue, Pulses, Not in catalogue, Staples, Pulses, Not in catalogue
Left lookup = 104
After inserting a column in Products: H2 still shows Staples, M2 shows blank (it now reads the new empty column 3)
```

Say: "The fourth argument is the explicit not-found result, so the reader sees `Not in catalogue` rather than `#N/A`. Notice that rows 6, 8, and 11 still failed. XLOOKUP did not repair anything, it only made the failure readable. Hiding a problem is not fixing it, and that is the subject of the next segment. And look at the insert-column test: XLOOKUP adjusted because it points at ranges, while VLOOKUP's number 3 silently pointed at the wrong column. XLOOKUP is available in current Google Sheets; VLOOKUP is still everywhere, in older files and other tools, so you need both."

**Key point**

**Use XLOOKUP when you can: it points at ranges, looks in any direction, and lets you state what happens when nothing is found.**

**Room check** `(30 sec)`

> **Ask:** "XLOOKUP shows `Not in catalogue` for three rows. Did it fix the problem?"
>
> **Answer:** No. It only replaced the error with a readable message; the cause of each failure is still there and has to be diagnosed.

**Student try** `(3 min)`

Write an XLOOKUP in `N2` that returns the Unit Cost for the code in `D2`, with `"No cost"` as the not-found result, and fill it down.

Success: `N2` shows 560, `N3` shows 150, and `N6` shows `No cost`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break we play detective. Three rows still fail, and each has a different cause. Two of them are exactly the kind of problem you cleaned last session."

---

## SEGMENT 3 — Fixing #N/A, IFERROR and IFNA `(18 min)`

**Hook-in** `(30 sec)`

"Rows 6, 8, and 11 fail. Row 6 looks like 103 and row 8 looks like 101. If it looks the same and is not found, what is different?"

**Concept** `(4 min)`

Analogy: A lookup is a strict security guard with a guest list. If your name is spelled "Rahul " with a trailing space, or you hand over your ID card in a different format, he says you are not on the list. He is not wrong; the two entries are not the same. `IFNA` is a friendly note you pin on the door for people who are really not on the list.

**`#N/A` means the lookup found no exact match, which has three usual causes: a hidden extra space, a number stored as text (or the reverse), or a key that is truly missing; `IFNA` returns a readable fallback only for `#N/A`, while `IFERROR` catches every error.**

Why it matters: Fix the cause first, then add a fallback, or you will hide wrong numbers behind a friendly message.

**Implementation / Demonstration** `(9 min)`

Diagnose each failing row with small tests in spare cells.

```text
=ISNUMBER(D2)
=ISNUMBER(D6)
=LEN(D2)
=LEN(D8)
=D8=101
=COUNTIF(Products!A2:A5,D11)
```

Fix the first two causes with a clean-key helper. In `J1` of the `Orders` tab you already have Margin, so use column `O`: in `O1` type `Clean Code`, in `O2` type the formula, and fill down:

```text
=VALUE(TRIM(D2))
```

Point the category lookup at the clean code and add the fallback for genuinely missing codes. In `H2`:

```text
=IFNA(VLOOKUP(O2,Products!$A$2:$D$5,3,FALSE),"Unlisted")
```

Finally, show why IFERROR is risky. Temporarily change the column number to 5:

```text
=IFERROR(VLOOKUP(O2,Products!$A$2:$D$5,5,FALSE),"Unlisted")
=IFNA(VLOOKUP(O2,Products!$A$2:$D$5,5,FALSE),"Unlisted")
```

Expected:
```text
ISNUMBER(D2) = TRUE; ISNUMBER(D6) = FALSE (text 103)
LEN(D2) = 3; LEN(D8) = 4 (a hidden trailing space)
D8=101 -> FALSE
COUNTIF(Products!A2:A5, D11) = 0 (105 is truly missing)
O2:O11 = 101, 102, 103, 104, 103, 102, 101, 104, 102, 105
H2:H11 = Staples, Pulses, Oils, Staples, Oils, Pulses, Staples, Staples, Pulses, Unlisted
IFERROR with column 5: every row shows "Unlisted" (the #REF! is hidden)
IFNA with column 5: rows 2 to 10 show #REF! (the real mistake is visible)
```

Say: "Three suspects, three tests. `ISNUMBER` exposes the number-versus-text mismatch. `LEN` shows 4 characters where we expect 3, which is the hidden space, and you know the cure from last session: `TRIM`. `VALUE` turns the text into a number, so one helper fixes both. Row 11 is a real gap, 105 is not in our Products table, and `Unlisted` is the right message. Now the warning: when I used the wrong column number, `IFERROR` made every row look like a legitimate Unlisted. `IFNA` only catches `#N/A`, so it let the real error show. Prefer `IFNA` for lookups. Set the column number back to 3."

Also worth knowing: `#REF!` means the column index is outside the range, and `#VALUE!` often means ranges of different sizes or text where a number is needed.

**Key point**

**Find the cause of an `#N/A`, fix it, and only then use `IFNA` for the genuine gaps.**

**Room check** `(30 sec)`

> **Ask:** "`LEN` of a code that looks like 101 returns 4. What does that tell you?"
>
> **Answer:** There is an invisible extra character, most likely a trailing space, so use `TRIM`.

**Student try** `(3 min)`

Rebuild the unit cost column with the clean code and a fallback: in `I2` use the cleaned key, column 4, and `"No cost"` as the fallback for missing codes, then fill down.

Success: `I2:I11` shows 560, 150, 140, 450, 140, 150, 560, 450, 150, and `No cost` for ORD-1010.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: your table now has a Category on every row. We will total by it, and by city, and by both together, without touching a calculator."

---

## SEGMENT 4 — SUMIFS and COUNTIFS over Multiple Criteria `(18 min)`

**Hook-in** `(30 sec)`

"The owner asks: how much did we make from Staples, and how many Staples orders were there? Not total revenue, only the orders that pass a test."

**Concept** `(4 min)`

Analogy: A cashier counting only the notes of one colour from the till. She sets the other notes aside and adds up the chosen ones. `SUMIFS` adds the amounts that pass your tests, `COUNTIFS` counts the rows that pass them, and you can stack tests, such as "Staples and Mumbai".

**`SUMIFS(sum_range, criteria_range1, criterion1, ...)` adds the values that meet all the listed criteria, and `COUNTIFS(criteria_range1, criterion1, ...)` counts the rows that meet all of them.**

Why it matters: Almost every business KPI, such as revenue by region or orders above a threshold, is a conditional total, and it prepares you for pivot tables in the next session.

**Implementation / Demonstration** `(9 min)`

Below the table on `Orders`, type labels in `A14:A19` and formulas in `B14:B19`.

| Row | Label in column A | Formula in column B |
|---|---|---|
| 14 | Staples revenue | `=SUMIFS($G$2:$G$11,$H$2:$H$11,"Staples")` |
| 15 | Staples orders | `=COUNTIFS($H$2:$H$11,"Staples")` |
| 16 | Bengaluru pulses revenue | `=SUMIFS($G$2:$G$11,$C$2:$C$11,"Bengaluru",$H$2:$H$11,"Pulses")` |
| 17 | Large staples revenue (1000 or more) | `=SUMIFS($G$2:$G$11,$H$2:$H$11,"Staples",$G$2:$G$11,">=1000")` |
| 18 | Orders of 500 or more | `=COUNTIFS($G$2:$G$11,">=500")` |
| 19 | Delhi pulses orders | `=COUNTIFS($C$2:$C$11,"Delhi",$H$2:$H$11,"Pulses")` |

Then build a city table that reads the criterion from a cell. In `D14:D18` type `Bengaluru`, `Mumbai`, `Chennai`, `Delhi`, `Kolkata`. In `E14` type the formula, fill down to `E18`, and in `E19` check the total:

```text
=SUMIFS($G$2:$G$11,$C$2:$C$11,D14)
=SUM(E14:E18)
=SUM(G2:G11)=E19
```

Expected:
```text
B14 = 4000
B15 = 4
B16 = 360
B17 = 2840
B18 = 7
B19 = 1
E14:E18 = 1970, 2100, 1300, 1420, 190
E19 = 6980
SUM(G2:G11)=E19 -> TRUE
```

Say: "Note the order: `SUMIFS` puts the range to add first, then pairs of range and test. Every criteria range must be the same size as the sum range. Text goes in quotes; a comparison like `">=1000"` also goes in quotes. In `B17` the same column `G` appears twice, once to add and once to test, which is perfectly fine. Pointing the criterion at `D14` instead of typing `"Bengaluru"` lets one formula fill down for every city. The last line is the reconciliation habit from 3.1: the city totals add up to the grand total 6980, so no order was lost."

**Key point**

**SUMIFS and COUNTIFS answer "how much" and "how many" for rows that pass every test, and the sub-totals should always add back to the grand total.**

**Room check** `(30 sec)`

> **Ask:** "In `SUMIFS`, which argument comes first, and what happens if the ranges have different lengths?"
>
> **Answer:** The sum range comes first; ranges of different lengths produce a `#VALUE!` error.

**Student try** `(3 min)`

Write one SUMIFS for Mumbai Staples revenue and one COUNTIFS for Chennai orders.

Success: Mumbai Staples revenue is 1560 and Chennai has 2 orders.

---

## SEGMENT 5 — Banding with a Lookup, and Asking an AI Tool about a Lookup Error `(18 min)`

**Hook-in** `(30 sec)`

"The owner wants every order labelled Basic, Silver, or Gold by its value. You could write nested IFs, but a small threshold table does it more cleanly, and it reuses the lookup you already know with one change."

**Concept** `(4 min)`

Analogy: Income tax slabs or a school grade sheet. You do not list every possible mark; you list the starting point of each grade: 0 is D, 40 is C, 60 is B. A mark of 57 falls to "the last starting point I have crossed", which is C. That is an approximate-match lookup.

**An approximate-match lookup finds the largest threshold that is less than or equal to the value, so a small sorted table of thresholds assigns a band to any number.**

Why it matters: Changing a band boundary becomes a one-cell edit in a table instead of rewriting formulas.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["0 : Basic"] --> B["500 : Silver"] --> C["1000 : Gold"]
```

> **Say while pointing:** "Each box is a starting point. An order of 540 has crossed 500 but not 1000, so it lands in Silver."

**Implementation / Demonstration** `(9 min)`

1. In `K1` type `Band`. In `K2` type the VLOOKUP with `TRUE` and fill down:

```text
=VLOOKUP(G2,Bands!$A$2:$B$4,2,TRUE)
```

2. The XLOOKUP equivalent for comparison (match mode `-1` means exact or next smaller) in `L2`:

```text
=XLOOKUP(G2,Bands!$A$2:$A$4,Bands!$B$2:$B$4,"No band",-1)
```

3. Boundary tests in spare cells:

```text
=VLOOKUP(499,Bands!$A$2:$B$4,2,TRUE)
=VLOOKUP(500,Bands!$A$2:$B$4,2,TRUE)
=VLOOKUP(999,Bands!$A$2:$B$4,2,TRUE)
=VLOOKUP(1000,Bands!$A$2:$B$4,2,TRUE)
```

4. Count orders per band: `=COUNTIFS($K$2:$K$11,"Gold")` and the same for Silver and Basic.

Expected:
```text
K2:K11 = Gold, Silver, Silver, Silver, Basic, Silver, Silver, Gold, Basic, Basic
L2:L11 = same as K2:K11
Boundary tests = Basic, Silver, Silver, Gold
Counts: Gold 2, Silver 5, Basic 3 (total 10)
```

Say: "Here `TRUE` is on purpose, the only time we want it. The table must be sorted from smallest to largest, otherwise the answers are unreliable. A value exactly on a threshold, 500, gets the higher band, which is why the boundary tests matter."

**Now break it and ask an AI tool to explain the error.** On the `Bands` tab, change `A2` from `0` to `200`. Cell `K11` (ORD-1010, value 190) now shows `#N/A`. Ask the class what they think, then open ChatGPT, Claude, or Gemini (free plan) and paste this prompt. It contains no customer data, only a formula and a tiny example.

```text
I am using Google Sheets. This formula returns #N/A for one row only:
=VLOOKUP(G11,Bands!$A$2:$B$4,2,TRUE)
G11 contains the number 190.
The Bands table is sorted ascending: 200 Basic, 500 Silver, 1000 Gold.
Other rows with values such as 330, 540 and 1280 work correctly.
Explain in simple words why this row gives #N/A and suggest a fix.
```

Instructor note: AI output varies from tool to tool and from run to run. Do not promise exact wording and do not present a prepared answer as the tool's output. Tell students what to check in whatever answer they receive:

- [ ] It says an approximate-match lookup returns `#N/A` when the value is smaller than the smallest threshold (190 is below 200).
- [ ] The fix keeps the table sorted, for example by starting the table at 0, or wraps the lookup with `IFNA` to show a fallback.
- [ ] It does not suggest switching to `FALSE`, because exact match would break banding for almost every row.
- [ ] You can confirm the claim in your own sheet: set `A2` back to 0 and `K11` returns `Basic`.

Say: "The AI is a second pair of eyes, not a judge. You tested its claim in your sheet. Never paste real customer names or phone numbers into a free AI tool; share the formula and a small made-up example, like I did."

**Key point**

**An approximate lookup assigns a band from a sorted threshold table, and an AI tool can explain an error only as well as the example you give it, so always verify its fix in the sheet.**

**Room check** `(30 sec)`

> **Ask:** "A new band is needed: Platinum from 2000. Which cells do you change, and do any formulas need editing?"
>
> **Answer:** Add a row `2000 / Platinum` at the bottom of the `Bands` table (and extend the range if needed); the formula logic stays the same.

**Student try** `(3 min)`

Restore `A2` to 0. Write a `COUNTIFS` that counts Silver orders in Bengaluru, using the `Band` and `City` columns.

Success: The result is 0, because Priya's order is Gold and Sneha's and Divya's are Basic; then change the city to Mumbai and read 1 (Rahul's 540 is Silver, Arjun's 1560 is Gold).

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Leaving out FALSE in VLOOKUP

**Wrong:**
```text
=VLOOKUP(D2,Products!$A$2:$D$5,3)
```

**Right:**
```text
=VLOOKUP(D2,Products!$A$2:$D$5,3,FALSE)
```

**Why it matters:** The default is approximate match, so on the cleaned codes the missing 105 returns Staples (the nearest smaller code, 104) instead of an error, and Staples revenue is overstated by 190.

### Mistake 2: Forgetting to lock the lookup table

**Wrong:**
```text
=VLOOKUP(D2,Products!A2:D5,3,FALSE)
```

**Right:**
```text
=VLOOKUP(D2,Products!$A$2:$D$5,3,FALSE)
```

**Why it matters:** The range slides down as you fill, so the first few rows work by luck and later rows search below the table and fail.

### Mistake 3: Wrapping everything in IFERROR

**Wrong:**
```text
=IFERROR(VLOOKUP(O2,Products!$A$2:$D$5,3,FALSE),"Unlisted")
```

**Right:**
```text
=IFNA(VLOOKUP(O2,Products!$A$2:$D$5,3,FALSE),"Unlisted")
```

**Why it matters:** `IFERROR` hides every error, including a wrong column number or a broken range, so wrong results look like valid data.

**Live room check:**

> **Ask:** "My lookup returns `#N/A` for a code that is clearly in the table. Give me two things to test before touching the formula."
>
> **Answer:** Test with `ISNUMBER` (number versus text) and with `LEN` (a hidden space); then use `VALUE(TRIM(...))`.

### Mistake 4: Mismatched ranges in SUMIFS

**Wrong:**
```text
=SUMIFS($G$2:$G$11,$H$2:$H$10,"Staples")
```

**Right:**
```text
=SUMIFS($G$2:$G$11,$H$2:$H$11,"Staples")
```

**Why it matters:** Ranges of different sizes give `#VALUE!`; always select the same rows for the sum range and every criteria range.

### Mistake 5: Banding with an unsorted threshold table

**Wrong:**
```text
Bands table: 500 Silver, 0 Basic, 1000 Gold  (not ascending)
```

**Right:**
```text
Bands table: 0 Basic, 500 Silver, 1000 Gold  (ascending)
```

**Why it matters:** Approximate match assumes ascending order, so an unsorted table can assign wrong bands with no error.

### Mistake 6: Trusting an AI answer without testing it

**Wrong:**
```text
Paste the AI's formula into every row and move on.
```

**Right:**
```text
Test the suggestion on the failing row, and check it against a boundary value.
```

**Why it matters:** AI can sound certain and still be wrong; the sheet is the final judge.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Write a VLOOKUP that returns a value from another table on an exact match | `=VLOOKUP(key, $A$2:$D$5, column, FALSE)`: key, locked table, column number, FALSE. |
| Write an XLOOKUP that returns a value with an explicit not-found result | `=XLOOKUP(key, lookup_range, result_range, "Not in catalogue")` points at ranges and can look left. |
| Diagnose a lookup returning #N/A caused by trailing spaces or a type mismatch | Test with `ISNUMBER` and `LEN`, then repair with `VALUE(TRIM(...))`; a truly missing key stays a genuine gap. |
| Write a formula wrapped in IFERROR or IFNA that returns a readable fallback | Prefer `IFNA(..., "Unlisted")`, because `IFERROR` also hides real mistakes like `#REF!`. |
| Write a conditional aggregation using SUMIFS or COUNTIFS over multiple criteria | Sum range first, then range-and-test pairs; Staples revenue 4000, Bengaluru pulses 360, city totals add to 6980. |
| Write an approximate-match lookup that assigns a band from a threshold table | `VLOOKUP(value, table, 2, TRUE)` on an ascending table: 0 Basic, 500 Silver, 1000 Gold. |

Quick fire (2 min, cold-call): "What does FALSE do? Which function catches only `#N/A`? What does LEN reveal? What goes first in SUMIFS? Why must a band table be sorted?"

**Path forward:**
Pivot Tables and Analysis — You now attach categories and bands to every row and total by conditions one formula at a time. Next session the pivot table does the same summarising for every category, city, and band in a few clicks, so the SUMIFS tables you built today will be your checking tool.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- The planted text codes in `D6` and `D8` are the heart of Segment 3. Check that every student has them before Break 1, or Segment 3 will not reproduce.
- Do not fabricate AI answers. Run the prompt live and read what comes back against the four-item checklist. If the tool gives a weak answer, use it to show why you verify.
- Tell students to use only made-up or sample data in free AI tools.
- If a student's Sheets does not recognise `XLOOKUP`, they are likely on an old file format or a restricted account; let them pair with a neighbour and continue with VLOOKUP.
- All expected values in this script were computed from the ten-row dataset above.

### Materials Checklist

- [ ] Google account and a new Google Sheet per student with tabs `Orders`, `Products`, `Bands`
- [ ] The three TSV blocks pasted into cell A1 of their tabs
- [ ] Cells `D6` and `D8` retyped as text codes
- [ ] Access to one free AI chat tool (ChatGPT, Claude, or Gemini)
- [ ] Instructor copy of the finished sheet for comparison

### Timing Contingencies

- Running short: Skip the insert-column robustness demo in Segment 2 and the `XLOOKUP` band version in Segment 5.
- Running ahead: Show `=XLOOKUP(D2,Products!A2:A5,Products!C2:D5)` returning two columns, `SUMIF` as the single-criterion cousin, and `COUNTIFS` with wildcards such as `"B*"`.

### Answer Key

- S1 Student try: `=VLOOKUP(D2,Products!$A$2:$D$5,2,FALSE)` gives `Basmati Rice 5kg`; `J5` is `=F5-I5` = 70.
- S2 Student try: `=XLOOKUP(D2,Products!$A$2:$A$5,Products!$D$2:$D$5,"No cost")` gives 560, 150, and for `N6` (text code) `No cost`.
- S3 Student try: `=IFNA(VLOOKUP(O2,Products!$A$2:$D$5,4,FALSE),"No cost")`.
- S4 Student try: `=SUMIFS($G$2:$G$11,$C$2:$C$11,"Mumbai",$H$2:$H$11,"Staples")` = 1560; `=COUNTIFS($C$2:$C$11,"Chennai")` = 2.
- S5 Student try: `=COUNTIFS($C$2:$C$11,"Bengaluru",$K$2:$K$11,"Silver")` = 0; with "Mumbai" = 1.
- Band counts: Gold 2, Silver 5, Basic 3. City totals: Bengaluru 1970, Mumbai 2100, Chennai 1300, Delhi 1420, Kolkata 190, total 6980.

### Glossary

- **Lookup:** Finding a value in one table using a key from another.
- **Key:** The value used to match rows, such as a product code.
- **Exact match:** Only an identical key counts as a match.
- **Approximate match:** Returns the largest threshold less than or equal to the value.
- **`#N/A`:** The lookup found no match.
- **IFNA / IFERROR:** Return a fallback for `#N/A` only, or for every error.
- **SUMIFS / COUNTIFS:** Conditional total and conditional count over multiple criteria.
- **Band:** A label such as Gold assigned from a threshold table.
- **Threshold table:** A sorted list of starting values and their labels.
