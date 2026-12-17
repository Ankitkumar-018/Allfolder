# Instructor Reference: Session 3.1 — Spreadsheet Formulas and Data Cleaning

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Spreadsheet | Tools: Google Sheets | Prior: Your Analysis Workflow with ChatGPT or Claude | Next: Lookup Functions and Conditional Aggregation | Visual load: Low

**Goal:** Get students to build formula columns, copy them safely with absolute and relative references, summarise a column, clean messy text, convert text into real numbers and dates, and remove duplicates by a stated key.

**Student profile:** A working professional who can open a spreadsheet and type numbers, has just learned a prompt-and-check workflow with an AI chat tool, and has never been taught how formulas copy or why data "looks right but adds up wrong".

**Key outcome:** By the end, every student has one cleaned order table in Google Sheets where the totals reconcile, and can explain why each cleaning step was needed.

| Block | Minutes |
|---|---|
| Segment 1 — Formulas: A Derived Column from Other Cells | 18 |
| Segment 2 — Absolute vs Relative References | 18 |
| Break 1 | 5 |
| Segment 3 — SUM, AVERAGE, COUNT, MIN and MAX | 18 |
| Segment 4 — Cleaning Text with TRIM, PROPER and SUBSTITUTE | 18 |
| Break 2 | 5 |
| Segment 5 — Text to Numbers and Dates, and Remove Duplicates | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup (do this in the first 3 minutes, before Segment 1):** Everyone creates a new Google Sheet and renames the first tab `Orders`. The data is from a small online grocery store. It is deliberately messy: the same customer typed in different cases, extra spaces, an underscore in item names, numbers and dates stored as text, and one order that appears twice.

1. Select columns G and H, then choose Format > Number > Plain text. This stops Sheets from "helping" and converting the text values on paste.
2. Click cell A1 and paste the block below.

```text
Order ID	Customer	City	Item	Qty	Unit Price	Order Date	Paid
ORD-1001	 priya SHARMA 	Bangalore	basmati_rice_5kg	2	640	2026-11-02	₹1,280
ORD-1002	RAHUL  verma	Mumbai	toor_dal_1kg	3	180	2026-11-03	₹540
ORD-1003	anita iyer	Chennai	sunflower_oil_1l	4	165	2026-11-03	₹660
ORD-1004	 Karan  MEHTA	Delhi	atta_10kg	1	520	2026-11-04	₹520
ORD-1004	karan mehta	Delhi	atta_10kg	1	520	2026-11-04	₹520
ORD-1005	Sneha  Reddy	Bangalore	sunflower_oil_1l	2	165	2026-11-05	₹330
ORD-1006	vikram SINGH	Delhi	toor_dal_1kg	5	180	2026-11-05	₹900
ORD-1007	Meera nair 	Chennai	basmati_rice_5kg	1	640	2026-11-06	₹640
ORD-1008	arjun PATEL	Mumbai	atta_10kg	3	520	2026-11-06	₹1,560
ORD-1009	Divya  joshi	Bangalore	toor_dal_1kg	2	180	2026-11-07	₹360
```

The table now sits in A1:H11 (header in row 1, ten data rows in rows 2 to 11). Qty and Unit Price are real numbers (right-aligned). Order Date and Paid are text (left-aligned). Row 5 and row 6 are the same order, ORD-1004, typed twice.

Instructor note: Pasting keeps leading and trailing spaces in Sheets. Check with the test `=LEN(B2)` in a spare cell, which should show `14`. If it shows `12`, retype B2 as ` priya SHARMA ` with the spaces. Tell students the table has the "ugliness" built in on purpose, because real exports look like this.

---

## SEGMENT 1 — Formulas: A Derived Column from Other Cells `(18 min)`

> Instructor note: In 2.2 students used an AI chat to plan an analysis. Name it once: AI can suggest a formula, but they must be able to read and check one. No reteaching.

**Hook-in** `(30 sec)`

"Last session you asked an AI tool for an analysis plan. Look at your sheet now: it has quantity and price, but no column that tells the owner how much each order is worth. Let's build that column."

**Concept** `(4 min)`

Analogy: Think of a chai stall owner with a notebook. For every order she writes the cups and the price per cup, and then multiplies in her head to get the bill. A formula is you teaching the sheet to do that multiplication for every row, the same way, without mistakes.

**A formula is an instruction that starts with `=` and combines cell references, numbers, and operators to calculate a value, and a derived column is a formula copied down so every row calculates from its own cells.**

Why it matters: A formula column updates by itself when the inputs change, so the report never goes stale and nobody retypes numbers.

**Implementation / Demonstration** `(9 min)`

Work in the `Orders` tab. Type each formula, then press Enter.

1. In `I1` type the header `Line Total`. In `I2` type:

```text
=E2*F2
```

2. Double-click the small square at the bottom-right corner of `I2` (the fill handle). It copies the formula down to row 11.
3. In `L1` type `Check`. Then try these four small formulas in `L2:L5` to show operators and order of operations:

```text
=E2+F2*2
=(E2+F2)*2
=E2*F2*(1-0.1)
=A2&" - "&C2
```

Expected:
```text
I2:I11 = 1280, 540, 660, 520, 520, 330, 900, 640, 1560, 360
L2 = 1282
L3 = 1284
L4 = 1152
L5 = ORD-1001 - Bangalore
```

Say: "Multiplication happens before addition, so `2+640*2` is 1282. Brackets change the order, so `(2+640)*2` is 1284. The `&` joins text, which is how you build labels. Click into `I3`: the formula says `=E3*F3`. The sheet changed the row number for you. That quiet shift is called a relative reference, and it is the reason one formula can serve ten thousand rows. Click a cell and press F2 to see the colour-coded cells it reads from."

**Key point**

**One formula typed once and filled down beats ten typed answers, because the sheet recalculates it whenever the inputs change.**

**Room check** `(30 sec)`

> **Ask:** "If I change Qty in `E2` from 2 to 3, what happens to `I2`, and why?"
>
> **Answer:** `I2` becomes 1920 automatically (3 × 640), because the formula reads `E2` live instead of holding a typed number.

**Student try** `(3 min)`

In `M1` type `Offer Price`. In `M2` type a formula that gives the unit price after 10 percent off, then fill it down to row 11.

Success: `M2` shows 576 and `M3` shows 162 (the formula is `=F2*0.9`). Delete the `L` column checks afterwards.

---

## SEGMENT 2 — Absolute vs Relative References `(18 min)`

**Hook-in** `(30 sec)`

"Your Offer Price used a typed 0.9. If the owner changes the offer to 15 percent, you would edit ten cells. Today a single input cell fixes that, but it brings a trap that breaks more business spreadsheets than any other."

**Concept** `(4 min)`

Analogy: A relative reference is a direction like "the shop two doors down from you". Move to a different house and "two doors down" points somewhere new. An absolute reference is a fixed address, "Shop 14, MG Road", which stays the same wherever you stand.

**A relative reference like `B14` shifts when the formula is copied, an absolute reference like `$B$14` stays locked, and a mixed reference like `$A2` or `B$1` locks only the column or only the row.**

Why it matters: Rates, targets, and tax percentages live in one cell, and every row must keep pointing at that cell when the formula is copied.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["J2: =I2*B14"] -->|"copy down"| B["J3: =I3*B15 (B15 is empty)"]
    C["J2: =I2*$B$14"] -->|"copy down"| D["J3: =I3*$B$14 (still the GST cell)"]
```

> **Say while pointing:** "On the top row the GST reference slides down with the formula and lands on an empty cell. On the bottom row the dollar signs pin it to B14 no matter how far we copy."

**Implementation / Demonstration** `(9 min)`

1. Below the data, in `A14` type `GST rate`. In `B14` type `5%`. (Inputs and summaries live below the table so they never collide with the data.)
2. In `J1` type `GST`. In `J2` type the wrong version first, then fill down:

```text
=I2*B14
```

3. Look at `J3`. Then fix it. Replace `J2` with the absolute version and fill down again:

```text
=I2*$B$14
```

4. In `K1` type `Total with GST` and in `K2` type `=I2+J2`, then fill down.
5. Mixed references: add a new tab named `Grid`. Type prices `180`, `520`, `640` in `A2:A4`, and discounts `5%`, `10%`, `15%` in `B1:D1`. In `B2` type the formula below, then drag it across to `D2` and down to `D4`.

```text
=$A2*(1-B$1)
```

Expected:
```text
Wrong version: J2 = 64, J3 = 0 (it now reads the empty cell B15), J4 = 0
Fixed J2:J11 = 64, 27, 33, 26, 26, 16.5, 45, 32, 78, 18
K2:K11 = 1344, 567, 693, 546, 546, 346.5, 945, 672, 1638, 378
Grid B2:D4:
  B2 = 171, C2 = 162, D2 = 153
  B3 = 494, C3 = 468, D3 = 442
  B4 = 608, C4 = 576, D4 = 544
```

Say: "Click on the cell where the formula goes wrong and read it. That is the debugging habit: check what the formula points at. Press F4 while the cursor is inside a reference and it cycles through `B14`, `$B$14`, `B$14`, `$B14`. In the grid, `$A2` locks the price column but lets the row move, and `B$1` locks the discount row but lets the column move. One formula fills the whole grid."

**Key point**

**If a formula must always read the same cell when copied, lock it with dollar signs; if it should follow the row, leave it relative.**

**Room check** `(30 sec)`

> **Ask:** "I change `B14` from 5% to 12%. Which cells recalculate, and how many formulas did I edit?"
>
> **Answer:** All of `J2:K11` recalculate and I edited one cell, because every row points at `$B$14`.

**Student try** `(3 min)`

Change `B14` to `12%` and read `J2`. Then change it back to `5%`.

Success: With 12%, `J2` shows 153.6 (1280 × 0.12); with 5% it shows 64 again.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break we stop building columns and start asking questions of a whole column: how much did we sell, what was the biggest order, how many rows do we even have? One of those answers will surprise you."

---

## SEGMENT 3 — SUM, AVERAGE, COUNT, MIN and MAX `(18 min)`

**Hook-in** `(30 sec)`

"Your owner will not read ten rows. She will ask five things: total sales, average bill, how many orders, smallest, biggest. Five functions answer all of them."

**Concept** `(4 min)`

Analogy: At the end of the day the shopkeeper closes the till and reads a summary slip: total cash, average bill, number of bills, smallest bill, biggest bill. These five functions print that slip for any column.

**`SUM` adds numbers, `AVERAGE` gives the mean, `COUNT` counts numeric cells, `MIN` finds the smallest, and `MAX` finds the largest value in a range.**

Why it matters: Every KPI starts as one of these five summaries over a clean column, and a wrong range gives a confident wrong number.

**Implementation / Demonstration** `(9 min)`

Below the GST input, in `A16:A23` type the labels, and in `B16:B23` the formulas shown.

| Row | Label in column A | Formula in column B |
|---|---|---|
| 16 | Total revenue | `=SUM(I2:I11)` |
| 17 | Average order value | `=AVERAGE(I2:I11)` |
| 18 | Orders counted | `=COUNT(E2:E11)` |
| 19 | Smallest order | `=MIN(I2:I11)` |
| 20 | Largest order | `=MAX(I2:I11)` |
| 21 | Units sold | `=SUM(E2:E11)` |
| 22 | Average price paid per unit | `=B16/B21` |
| 23 | Paid column count | `=COUNT(H2:H11)` |

Expected:
```text
B16 = 7310
B17 = 731
B18 = 10
B19 = 330
B20 = 1560
B21 = 24
B22 = 304.5833333 (format to 2 decimals: 304.58)
B23 = 0
```

Say: "Select `I2:I11` with your mouse and look at the bottom-right corner of Sheets. It shows Sum 7310 without any formula, a quick sanity check. Now look at `B23`. We asked Sheets to count the Paid column, and it says zero, even though ten rows have a value. `COUNT` only counts real numbers, and the Paid values like `₹1,280` are text. Hold that thought, we fix it in the last segment. `COUNTA` would count all non-empty cells, which would give 10, so know which one you are asking for."

Also say: "`B22` is revenue divided by units, the true average price paid. If you had averaged the Unit Price column you would get 371, which treats a 1-unit order the same as a 5-unit order."

Also worth knowing: `SUM`, `AVERAGE`, `MIN`, `MAX` skip text and blanks; `COUNTA` counts anything non-empty; `COUNTBLANK` counts empty cells.

**Key point**

**A summary function is only as honest as the range you give it and the data type in that range.**

**Room check** `(30 sec)`

> **Ask:** "`COUNT(H2:H11)` returned 0 on ten filled cells. What is the most likely reason?"
>
> **Answer:** The Paid values are stored as text, not numbers, so `COUNT` ignores them.

**Student try** `(3 min)`

Add one more row of summary: in `A24` type `Total GST collected` and in `B24` sum the GST column.

Success: `B24` shows 365.5 and `B16 + B24` equals the sum of the `K` column, 7675.5.

---

## SEGMENT 4 — Cleaning Text with TRIM, PROPER and SUBSTITUTE `(18 min)`

**Hook-in** `(30 sec)`

"Look at column B. Priya, Rahul, and Karan are typed with random capitals and spaces. If you count customers or match them later, every variant becomes a different person. Time to clean."

**Concept** `(4 min)`

Analogy: Cleaning a text column is like washing vegetables before cooking. TRIM removes the mud (extra spaces), PROPER gives each item a neat, standard look (Capital Letters), and SUBSTITUTE swaps one thing for another, like replacing a wrong label on a box.

**`TRIM` removes leading, trailing, and repeated spaces, `PROPER` capitalises the first letter of each word, and `SUBSTITUTE` replaces a chosen piece of text with another.**

Why it matters: Invisible spaces and mixed capitals break counting, grouping, and lookups, so clean text is a precondition for every later analysis.

**Implementation / Demonstration** `(9 min)`

Never overwrite the raw data. Build clean versions in new columns. In `P1`, `Q1`, `R1` type the headers `Customer Clean`, `City Clean`, `Item Clean`, then type these in row 2 and fill down:

```text
P2: =PROPER(TRIM(B2))
Q2: =SUBSTITUTE(TRIM(C2),"Bangalore","Bengaluru")
R2: =PROPER(SUBSTITUTE(TRIM(D2),"_"," "))
```

Then use two diagnostic formulas in `S2` and `T2`, to see why TRIM matters:

```text
S2: =LEN(B2)
T2: =LEN(TRIM(B2))
```

Finally compare the two ORD-1004 rows in `U5`:

```text
U5: =B5=B6
U6: =P5=P6
```

Expected:
```text
P2:P11 = Priya Sharma, Rahul Verma, Anita Iyer, Karan Mehta, Karan Mehta, Sneha Reddy, Vikram Singh, Meera Nair, Arjun Patel, Divya Joshi
Q2:Q11 = Bengaluru, Mumbai, Chennai, Delhi, Delhi, Bengaluru, Delhi, Chennai, Mumbai, Bengaluru
R2:R11 = Basmati Rice 5Kg, Toor Dal 1Kg, Sunflower Oil 1L, Atta 10Kg, Atta 10Kg, Sunflower Oil 1L, Toor Dal 1Kg, Basmati Rice 5Kg, Atta 10Kg, Toor Dal 1Kg
S2 = 14, T2 = 12
U5 = FALSE (raw names differ)
U6 = TRUE (clean names match)
```

Say: "TRIM took ` priya SHARMA ` from 14 characters to 12. The two spaces at the edges were invisible but real. Notice `R2`: PROPER turned `5kg` into `5Kg`, because it capitalises any letter that follows a non-letter, including a digit. That is a known quirk, and you can patch it by wrapping another SUBSTITUTE, for example `SUBSTITUTE(R2,"Kg","kg")`. The order of nesting reads inside out: trim first, then replace underscores, then capitalise. The last two tests show the payoff: after cleaning, the two Karan Mehta rows are finally recognised as the same person. When you are happy, copy `P2:R11`, then Edit > Paste special > Values only, so the cleaned text no longer depends on the raw columns."

**Key point**

**Clean text in a new column, check it with `LEN`, and paste values only when you are sure.**

**Room check** `(30 sec)`

> **Ask:** "If I delete column B after cleaning but before pasting values, what happens to column P?"
>
> **Answer:** It shows `#REF!` errors, because the formulas lost the cells they read from.

**Student try** `(3 min)`

In `V2` write a formula that returns `Meera Nair`'s raw name length minus its trimmed length (the number of extra spaces), then check row 9.

Success: `=LEN(B9)-LEN(TRIM(B9))` shows 1, because `Meera nair ` has one trailing space.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break we go back to the Paid column that refused to be counted, fix the dates the same way, and then deal with the order that was entered twice."

---

## SEGMENT 5 — Text to Numbers and Dates, and Remove Duplicates `(18 min)`

**Hook-in** `(30 sec)`

"Before the break `COUNT` of the Paid column gave zero, and one customer appeared as two rows. These are the two most common reasons a total is wrong while looking right."

**Concept** `(4 min)`

Analogy: A number typed as text is like a cheque with the amount written in words in a language the bank's machine cannot read: you can see it, but it cannot be added. A duplicate row is the same invoice entered twice: both are real entries, but the money was only paid once.

**A text-formatted number or date looks like a value but cannot be calculated until it is converted with functions such as `VALUE` and `DATEVALUE`, and a duplicate is a repeated row that you remove by naming the key column that defines "the same record".**

Why it matters: Text numbers silently drop out of totals, and duplicates inflate revenue, so both produce confident wrong numbers.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Paid: text ₹1,280"] --> B["SUBSTITUTE removes ₹ and comma"] --> C["VALUE: number 1280"]
    D["Date: text 2026-11-02"] --> E["DATEVALUE"] --> F["real date, serial 46328"]
```

> **Say while pointing:** "Each text value goes in on the left, we strip the symbols with SUBSTITUTE, and VALUE or DATEVALUE gives us something the sheet can actually calculate."

**Implementation / Demonstration** `(9 min)`

In `W1`, `X1`, `Y1` type the headers `Paid Number`, `Order Date Real`, `Dup Count`. Then in row 2:

```text
W2: =VALUE(SUBSTITUTE(SUBSTITUTE(H2,"₹",""),",",""))
X2: =DATEVALUE(G2)
Y2: =COUNTIF($A$2:A2,A2)
```

Fill all three down to row 11. Format `X` as a date: Format > Number > Date. Then test:

```text
=ISNUMBER(H2)
=ISNUMBER(W2)
=SUM(W2:W11)=B16
=MONTH(X2)
=X2+7
```

Expected:
```text
W2:W11 = 1280, 540, 660, 520, 520, 330, 900, 640, 1560, 360
X2 = 2026-11-02 once formatted as a date (raw serial 46328); X3 = 46329; X7 = 46331
Y2:Y11 = 1, 1, 1, 1, 2, 1, 1, 1, 1, 1
ISNUMBER(H2) = FALSE; ISNUMBER(W2) = TRUE
SUM(W2:W11)=B16 -> TRUE
MONTH(X2) = 11
X2+7 = 2026-11-09
```

Say: "Two nested SUBSTITUTE calls strip the rupee sign first and the comma second, then VALUE turns what is left into a number. The check `SUM(W2:W11)=B16` comes out TRUE, so our conversion matches the Line Total. For the date, Sheets stores a real date as a serial number of days, and formatting just changes how it looks. Now adding 7 days works. If your dates are written day-first, such as `05/11/2026`, set File > Settings > Locale to India so Sheets reads it as 5 November. Last, `Y` is a duplicate counter: `$A$2:A2` is an expanding range, a nice use of the anchoring from Segment 2, and it shows `2` on the second ORD-1004."

Now remove the duplicate. Right-click the `Orders` tab > Duplicate to keep a backup. In the original: select `A1:Y11` (the table only, not the rows below it), choose Data > Data cleanup > Remove duplicates, tick "Data has header row". First leave all columns ticked and click Remove duplicates: Sheets reports no duplicates, because the raw Customer text differs. Undo. Then untick all and tick only `Order ID`, the stated key, and run it again.

Expected:
```text
All columns ticked: no duplicates found
Order ID only: 1 duplicate row removed, 9 unique rows remain (the first ORD-1004 is kept)
Re-check after removal: B16 = 6790, B17 = 754.44 (6790/9), B21 = 23, B19 = 330, B20 = 1560
```

Say: "Revenue dropped by exactly 520, the value of the duplicate order. Always say the key out loud: 'duplicate by Order ID'. A duplicate depends on the question, so name the column that defines a record."

**Key point**

**Convert text to real numbers and dates before you calculate, and remove duplicates by a key you can name.**

**Room check** `(30 sec)`

> **Ask:** "Why did 'all columns ticked' find no duplicates, even though the two ORD-1004 rows are the same order?"
>
> **Answer:** The raw Customer text differed (spaces and capitals), so the rows were not identical across all columns; using the Order ID key finds them.

**Student try** `(3 min)`

In `Z1` type `Order Month` and use a formula on the converted date to show the month number of each order.

Success: `Z2` shows 11 for every row (all orders are in November), using `=MONTH(X2)`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Typing a constant into a formula

**Wrong:**
```text
=I2*0.05
```

**Right:**
```text
=I2*$B$14
```

**Why it matters:** A hidden 0.05 is invisible to the next person, and when the rate changes you must find and edit every copy.

### Mistake 2: Forgetting to lock a reference

**Wrong:**
```text
=I2*B14
```

**Right:**
```text
=I2*$B$14
```

**Why it matters:** The first row looks correct, but copied rows read empty cells and show 0, so the error hides in plain sight.

**Live room check:**

> **Ask:** "J2 shows 64 and looks right. J3 shows 0. What is the first thing you click on, and what are you looking for?"
>
> **Answer:** Click J3 and read the formula; look for a reference that moved down (B15) that should have stayed on B14.

### Mistake 3: Deleting the source of a formula

**Wrong:**
```text
Delete column B after building =PROPER(TRIM(B2)) in column P
```

**Right:**
```text
Copy P2:R11, Paste special > Values only, then delete the raw columns
```

**Why it matters:** Deleting the source turns the formulas into `#REF!`, and you lose both the clean and the raw data.

### Mistake 4: Summing text that looks like numbers

**Wrong:**
```text
=SUM(H2:H11)    (returns 0 because Paid is text)
```

**Right:**
```text
=SUM(W2:W11)    (returns 7310 after VALUE and SUBSTITUTE)
```

**Why it matters:** Text values are silently skipped, so the total is wrong with no error message.

### Mistake 5: Removing duplicates on the wrong columns

**Wrong:**
```text
Remove duplicates with every column ticked on messy data
```

**Right:**
```text
Clean first, then remove duplicates using only the Order ID key
```

**Why it matters:** Whichever columns you tick define "the same record"; the wrong choice leaves duplicates or deletes real orders.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Write a formula that computes a derived column from other cells in a row | Start with `=`, use cell references and operators such as `=E2*F2`, and fill down to build a Line Total column. |
| Apply absolute and relative references so a formula copies correctly across a range | Relative shifts, `$B$14` is locked, `$A2` and `B$1` lock one side; press F4 to cycle. |
| Compute summary values for a column using SUM, AVERAGE, COUNT, MIN and MAX | The five functions give total 7310, average 731, count 10, min 330, max 1560 on the raw table; COUNT ignores text. |
| Clean a text column using TRIM, PROPER and SUBSTITUTE | Clean in new columns: `=PROPER(TRIM(B2))`, swap with SUBSTITUTE, check with LEN, then paste values. |
| Convert text-formatted numbers and dates into real numeric and date values | `VALUE(SUBSTITUTE(...))` for amounts and `DATEVALUE` for dates; confirm with `ISNUMBER`. |
| Remove duplicate rows from a spreadsheet table using a stated key | Data > Data cleanup > Remove duplicates with only Order ID ticked; revenue fell from 7310 to 6790. |

Quick fire (2 min, cold-call): "What does a dollar sign do? Which function counts only numbers? What does TRIM remove? How do you turn `₹1,280` into 1280? Which column defines a duplicate here?"

**Path forward:**
Lookup Functions and Conditional Aggregation — Today you made one table clean and trustworthy. Next session you will join it to a second table with VLOOKUP and XLOOKUP, fix the `#N/A` errors that trailing spaces cause (you now know why), and total sales by condition with SUMIFS and COUNTIFS.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Keep Sheets in English (US) locale for the session unless you demonstrate the India locale step. Formula separators are commas in both.
- The 14 versus 12 character test (`LEN`) is the moment that makes invisible spaces real. Do not skip it.
- If a student's `W2` gives `#VALUE!`, the likely cause is a missed nested SUBSTITUTE, or the Paid column was auto-converted and has no rupee symbol; then `VALUE` is not needed.
- Remove duplicates may word its message differently across Sheets versions. The numbers to look for are 1 removed and 9 remaining.
- Tell students to use only sample data when they paste into any AI chat; never real customer names.

### Materials Checklist

- [ ] Google account and a new Google Sheet per student
- [ ] The TSV block pasted into `Orders!A1` with columns G and H set to Plain text first
- [ ] A spare tab named `Grid` for the mixed-reference demo
- [ ] Instructor copy of the finished sheet for comparison
- [ ] Screen share with the formula bar visible

### Timing Contingencies

- Running short: Skip the mixed-reference `Grid` demo and the `Dup Count` helper column.
- Running ahead: Show `=ARRAYFORMULA(E2:E11*F2:F11)`, `=UNIQUE(A2:A11)`, and `COUNTA` versus `COUNTBLANK`.

### Answer Key

- S1 Student try: `=F2*0.9`, giving 576 and 162 for the first two rows.
- S2 Student try: with `B14` = 12%, `J2` = 153.6.
- S3 Student try: `=SUM(J2:J11)` gives 365.5; `B16+B24` = 7675.5 = `SUM(K2:K11)`.
- S4 Student try: `=LEN(B9)-LEN(TRIM(B9))` gives 1.
- S5 Student try: `=MONTH(X2)` gives 11.
- Before dedupe: revenue 7310, average 731, units 24. After dedupe: revenue 6790, average 754.44, units 23.

### Glossary

- **Formula:** A cell instruction starting with `=` that calculates a value.
- **Derived column:** A column whose values are calculated from other columns.
- **Relative reference:** A reference that shifts when copied (`B14`).
- **Absolute reference:** A reference locked with dollar signs (`$B$14`).
- **Mixed reference:** A reference with only the row or the column locked.
- **TRIM:** Removes extra spaces from text.
- **PROPER:** Capitalises the first letter of each word.
- **SUBSTITUTE:** Replaces part of a text with other text.
- **VALUE / DATEVALUE:** Convert text into a number or a date.
- **Key:** The column or columns that define a unique record.
