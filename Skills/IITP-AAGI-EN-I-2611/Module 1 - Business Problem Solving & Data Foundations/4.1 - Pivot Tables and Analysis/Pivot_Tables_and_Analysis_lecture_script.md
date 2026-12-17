# Instructor Reference: Session 4.1 — Pivot Tables and Analysis

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Spreadsheet | Tools: Google Sheets | Prior: Lookup Functions and Conditional Aggregation | Next: What-If and Scenario Models | Visual load: Low

**Goal:** Get students to turn a flat table of orders into summaries with pivot tables, show results as percent of total, group by date or value band, chart the pivot, and choose correctly between a lookup formula and a pivot.

**Student profile:** Working professional who can write `SUMIFS` and `XLOOKUP` for one answer at a time (Session 3.2) but has not yet built a whole summary table in one move. No coding.

**Key outcome:** By the end, every student can build a pivot table from the order data, switch a value to percent of total, group orders by month and by value band, attach a chart that updates with the pivot, and explain in one sentence why a task needs a lookup or a pivot.

| Block | Minutes |
|---|---|
| Segment 1 — Build a pivot table | 18 |
| Segment 2 — Percent of total and summary functions | 18 |
| Break 1 | 5 |
| Segment 3 — Group by date or number | 18 |
| Segment 4 — Pivot chart linked to the pivot | 18 |
| Break 2 | 5 |
| Segment 5 — Lookup or pivot | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup (virtual, screen share):** Ask students to open a blank Google Sheet, rename the first tab `Orders`, click cell A1, and paste the block below. Tabs separate the columns. Sheets will turn the ISO dates into real dates and the values into numbers; ask everyone to confirm that `Order Value` is right-aligned (numbers), not left-aligned (text).

```
Order ID	Order Date	City	Category	Channel	Qty	Order Value
O-101	2026-01-05	Bengaluru	Grocery	App	6	1450
O-102	2026-01-09	Mumbai	Electronics	Web	1	3200
O-103	2026-01-14	Delhi	Fashion	App	2	1800
O-104	2026-01-21	Bengaluru	Electronics	App	1	4500
O-105	2026-01-27	Mumbai	Grocery	App	8	920
O-106	2026-02-02	Delhi	Grocery	Web	5	640
O-107	2026-02-06	Bengaluru	Fashion	Web	3	2400
O-108	2026-02-11	Mumbai	Fashion	App	1	1250
O-109	2026-02-15	Delhi	Electronics	App	2	5800
O-110	2026-02-19	Bengaluru	Grocery	App	7	1100
O-111	2026-02-24	Mumbai	Electronics	App	1	2700
O-112	2026-03-03	Delhi	Fashion	Web	2	1500
O-113	2026-03-08	Bengaluru	Electronics	Web	1	3900
O-114	2026-03-12	Mumbai	Grocery	App	9	480
O-115	2026-03-18	Delhi	Grocery	App	4	760
O-116	2026-03-25	Bengaluru	Fashion	App	2	2100
```

Expected:
```
16 data rows in A2:G17. Sum of column G = 34,500. Cell G2 = 1450.
```

---

## SEGMENT 1 — Build a Pivot Table `(18 min)`

> Instructor note: Students wrote `SUMIFS` formulas in Session 3.2, one cell per answer. Name it and move on; the pivot is "all the SUMIFS at once".

**Hook-in** `(30 sec)`

"In 3.2 you typed a `SUMIFS` for Bengaluru, then another for Mumbai, then another for Delhi. Today one drag-and-drop gives you all three, and every other split you can think of."

**Concept** `(4 min)`

Analogy: Think of a kirana shop owner with a shoebox of bills. To see sales per day, she sorts the bills into piles by day and adds each pile. A pivot table is that sorting and adding, done instantly, and you can re-sort the same bills by item or by customer in a second.

**A pivot table is a summary table that groups the rows of a flat table by one or more categories and aggregates a measure, such as a sum or a count, for each group.**

Why it matters: Managers ask "how much per city, per category, per month" all day, and a pivot answers each of those without writing a single formula.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Flat table: 16 order rows"] --> B["Rows: City"]
    A --> C["Columns: Category"]
    A --> D["Values: SUM of Order Value"]
    B --> E["Pivot table: 3 cities x 3 categories"]
    C --> E
    D --> E
```

> **Say while pointing:** "The sixteen rows on the left feed three boxes: Rows decides what runs down the side, Columns decides what runs across the top, and Values decides what number sits in each cell."

**Implementation / Demonstration** `(8 min)`

Do this live, one step at a time, and have students follow.

1. Click any cell in the data, then choose **Insert > Pivot table**. Keep the range `Orders!A1:G17` and choose **New sheet**, then **Create**.
2. In the editor on the right, next to **Rows** click **Add** and choose `City`.
3. Next to **Values** click **Add** and choose `Order Value`. Leave **Summarize by** as `SUM`.
4. Next to **Columns** click **Add** and choose `Category`.
5. Next to **Values** click **Add** again and choose `Order ID`, then set **Summarize by** to `COUNTA`. Then remove the second value so the grid stays readable.

After step 3 the pivot shows one number per city. After step 4 it becomes a grid. To compare with last session, in an empty cell of the `Orders` sheet type `=SUMIFS(G:G, C:C, "Delhi")` and show it matches the pivot.

Expected (after step 3):

| City | SUM of Order Value |
|---|---|
| Bengaluru | 15,450 |
| Delhi | 10,500 |
| Mumbai | 8,550 |
| Grand Total | 34,500 |

Expected (after step 4):

| SUM of Order Value | Electronics | Fashion | Grocery | Grand Total |
|---|---|---|---|---|
| Bengaluru | 8,400 | 4,500 | 2,550 | 15,450 |
| Delhi | 5,800 | 3,300 | 1,400 | 10,500 |
| Mumbai | 5,900 | 1,250 | 1,400 | 8,550 |
| Grand Total | 20,100 | 9,050 | 5,350 | 34,500 |

The `SUMIFS` check cell shows `10500`.

Say: "Rows and Columns are the two directions of the grid. Values is the measure. Notice the Grand Total: 34,500 is the same number you got from summing column G, and that agreement is how you know the pivot is trustworthy. Drag `City` to Columns and `Category` to Rows and the grid turns on its side; nothing is lost. Also worth knowing: you can put two fields in Rows, such as City then Category, to get groups inside groups, and the editor has a Filter box for hiding rows you do not want."

**Key point**

**A pivot needs three decisions: what goes down the side (Rows), what goes across the top (Columns), and what number to summarise (Values).**

**Room check** `(30 sec)`

> **Ask:** "In the grid, which cell would you read to find Mumbai's Fashion sales, and what is its value?"
>
> **Answer:** The cell where the Mumbai row meets the Fashion column: 1,250 (order O-108).

**Student try** `(3 min)`

Build a new pivot with `Channel` in Rows and the sum of `Order Value` in Values.

Success: App shows 22,860, Web shows 11,640, and the Grand Total is 34,500.

---

## SEGMENT 2 — Percent of Total and Summary Functions `(18 min)`

**Hook-in** `(30 sec)`

"The grid says Bengaluru sold 15,450. Is that a lot? A manager wants to know what share of all sales that is, and whether we are looking at a sum, an average, or a count."

**Concept** `(4 min)`

Analogy: At a dinner bill split, "Ravi paid 1,200" tells you little. "Ravi paid 40 percent of the bill" tells you who carries the weight. And "the average plate was 300" is a different fact from "the total was 1,800". Same bill, different summaries.

**A pivot value field has two settings that change the story: Summarize by chooses the function (SUM, COUNTA, AVERAGE, MAX), and Show as chooses the view (default, percent of row, percent of column, or percent of grand total).**

Why it matters: Switching the setting changes the question you answer without touching the data, so you can answer "how much", "how many", "how big on average", and "what share" from one table.

**Implementation / Demonstration** `(9 min)`

Use the City by Category pivot from Segment 1.

1. Click the `SUM of Order Value` field in the editor. Under **Show as**, choose **% of grand total**.
2. Change **Show as** back to **Default**, then to **% of row**, then to **% of column**.
3. Back to **Default**. Change **Summarize by** from `SUM` to `AVERAGE`, then `MAX`, then `COUNTA`.
4. Reset to `SUM` and **Default**.

Use a pivot with only `City` in Rows to read the result easily.

Expected (City only, SUM with Show as: % of grand total):

| City | Share of total |
|---|---|
| Bengaluru | 44.78% |
| Delhi | 30.43% |
| Mumbai | 24.78% |
| Grand Total | 100.00% |

(The three shares add to 99.99 because of rounding; the Grand Total row still shows 100.00%.)

Expected (City only, other Summarize by choices):

| City | AVERAGE | MAX | COUNTA |
|---|---|---|---|
| Bengaluru | 2,575 | 4,500 | 6 |
| Delhi | 2,100 | 5,800 | 5 |
| Mumbai | 1,710 | 3,200 | 5 |

Expected (City by Category grid, Show as: % of row, Mumbai row only):

| City | Electronics | Fashion | Grocery | Grand Total |
|---|---|---|---|---|
| Mumbai | 69.01% | 14.62% | 16.37% | 100.00% |

Say: "% of grand total divides each cell by 34,500, so Bengaluru is 15,450 over 34,500, which is 44.78 percent. % of row divides by the row total, so each row adds up to 100 percent: in Mumbai, electronics is 5,900 out of 8,550, which is 69 percent. % of column does the same down the columns. Pick the one that matches your question: share of the whole business, mix inside a city, or each city's share of a category. The function matters too. Bengaluru has the highest average order, 2,575, but Delhi has the single biggest order, 5,800. Sum, average, and max tell three different stories." Also worth knowing: you can add the same field twice, once as SUM and once as % of grand total, to see both side by side.

**Key point**

**Always say which question your pivot answers, because Summarize by and Show as turn the same data into different answers.**

**Room check** `(30 sec)`

> **Ask:** "I want to know, inside Mumbai, how much of its sales comes from electronics. Which Show as option do I use?"
>
> **Answer:** % of row, with City in Rows. It divides each cell by the Mumbai row total, giving 69.01%.

**Student try** `(3 min)`

In the Channel pivot, add `Order Value` and set Show as to % of grand total.

Success: App shows 66.26% and Web shows 33.74%.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: your orders have dates and amounts. Managers never ask for 'every date'; they ask for months and bands. That is grouping."

---

## SEGMENT 3 — Group by Date or Number `(18 min)`

**Hook-in** `(30 sec)`

"Our pivot lists cities and categories neatly, but if you drop `Order Date` into Rows you get sixteen separate dates. Nobody reads that. We need months."

**Concept** `(4 min)`

Analogy: A school diary lists marks for every single test. The report card instead groups tests into terms. Grouping is the report card: it buckets many fine-grained values into a few meaningful ones.

**Grouping aggregates pivot rows into larger buckets, either date periods such as month and quarter, or numeric bins such as "under 1000", so the pivot reads at the level a decision is made.**

Why it matters: Trends are read by month and customers are segmented by order size, never by individual date or rupee amount.

**Implementation / Demonstration** `(9 min)`

Part A, date periods. Create a new pivot from `Orders!A1:G17` on a new sheet.

1. Add `Order Date` to **Rows**, add `Order Value` (SUM) to **Values**. You see 16 dates.
2. Right-click any date in the pivot rows and choose **Create pivot date group**, then **Year-Month**.
3. Add `Order ID` to **Values** as `COUNTA` to see order counts.

Instructor note: Menu wording moves around between Sheets versions. If the right-click option is missing, use the helper column approach below, which always works.

Part B, numeric bins. Google Sheets pivots can group dates but do not group numbers into ranges on their own (Excel can). So we build a helper column. On the `Orders` tab, type in H1 `Value Band` and in H2:

```
=IFS(G2<1000, "1. Under 1000", G2<3000, "2. 1000 to 2999", TRUE, "3. 3000 and above")
```

Fill it down to row 17. Then make a new pivot with `Value Band` in Rows, `Order Value` as SUM, and `Order ID` as COUNTA. (Fallback for months with no menu: in column I, `=TEXT(B2, "yyyy-mm")`, giving `2026-01` for row 2.)

Expected (Part A, month groups; label format may differ slightly on screen):

| Month | SUM of Order Value | COUNTA of Order ID |
|---|---|---|
| 2026-01 | 11,870 | 5 |
| 2026-02 | 13,890 | 6 |
| 2026-03 | 8,740 | 5 |
| Grand Total | 34,500 | 16 |

Expected (Part B, `H2` is `2. 1000 to 2999` for the 1,450 order, `H3` is `3. 3000 and above` for the 3,200 order):

| Value Band | SUM of Order Value | COUNTA of Order ID |
|---|---|---|
| 1. Under 1000 | 2,800 | 4 |
| 2. 1000 to 2999 | 14,300 | 8 |
| 3. 3000 and above | 17,400 | 4 |
| Grand Total | 34,500 | 16 |

Say: "Look at the band pivot: four orders over 3,000 bring in 17,400, which is more than half of all revenue, while four orders under 1,000 bring in only 2,800. That is a real business insight that no single formula would have shown you. The numbers in the labels, `1.`, `2.`, `3.`, are on purpose: the pivot sorts text alphabetically, so the prefix keeps the bands in order. And the grand total is still 34,500, so grouping never loses rows."

**Key point**

**Group dates with the pivot's date group, group numbers with a helper column of bands, and always check the grand total is unchanged.**

**Room check** `(30 sec)`

> **Ask:** "A sale of exactly 3,000 rupees: which band does my formula put it in?"
>
> **Answer:** `3. 3000 and above`, because `G2<3000` is false for 3,000 exactly. The boundary rule matters.

**Student try** `(3 min)`

In the band pivot, add `City` to Columns and read the 3000-and-above row.

Success: Bengaluru 8,400, Delhi 5,800, Mumbai 3,200 in that row, total 17,400.

---

## SEGMENT 4 — Pivot Chart Linked to the Pivot `(18 min)`

**Hook-in** `(30 sec)`

"Your month and band tables are right, but in a review meeting people look at pictures first. Let us attach a chart that moves when the pivot moves."

**Concept** `(4 min)`

Analogy: A car's speedometer is wired to the engine; you never update it by hand. A pivot chart is wired to the pivot in the same way: change the pivot and the chart follows.

**A pivot chart is a chart built on a pivot table's output, so it redraws automatically whenever the pivot's fields, filters, or underlying data change.**

Why it matters: You build the analysis once, and the chart stays correct as new orders arrive, with no re-drawing.

**Implementation / Demonstration** `(9 min)`

1. Go to the pivot with `City` in Rows and `Order Value` as SUM (rebuild it if needed). Click inside the pivot.
2. Choose **Insert > Chart**. Sheets picks a chart type; in the **Chart editor** set **Chart type** to **Column chart**.
3. Add a title: **Customize > Chart & axis titles** and type `Sales by City (₹)`.
4. Prove it is linked. In the `Orders` tab, add a new row 18: `O-117	2026-03-29	Delhi	Grocery	App	3	600`.
5. Return to the pivot tab. If the pivot did not pick up the row, open the pivot editor and change the range to `Orders!A:G` (the whole columns), then it always will.
6. Then delete row 18 again so later numbers match the script.

Expected (before adding the row): column chart with three bars, Bengaluru 15,450, Delhi 10,500, Mumbai 8,550.

Expected (after adding the row): the Delhi bar rises to 11,100, and the pivot's Grand Total becomes 35,100. After deleting the row, Delhi returns to 10,500 and the total to 34,500.

Say: "Notice I never touched the chart after creating it. I changed the data, the pivot recalculated, and the chart redrew. That only works because the range covers whole columns; a fixed range like A1:G17 would have ignored the new row. Choosing the chart type is a communication decision: columns compare categories like cities, and a line suits months in order. For the month pivot you could switch the chart to a line. Also worth knowing: if you add Category to Columns the chart becomes stacked or grouped bars automatically, one colour per category."

**Key point**

**Build the chart on the pivot, not on a copy of its numbers, and give the pivot a whole-column range so new rows are included.**

**Room check** `(30 sec)`

> **Ask:** "Why did the chart not change when I first added the new row, if the range was A1:G17?"
>
> **Answer:** The new row 18 sits outside the fixed range, so the pivot never saw it. Whole-column range `A:G` fixes that.

**Student try** `(3 min)`

Build a column chart from the Channel pivot and title it `Sales by Channel (₹)`.

Success: Two bars, App at 22,860 and Web at 11,640, with the title showing.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the decision every analyst makes daily. Do I write a formula or build a pivot? It depends on the shape of the answer."

---

## SEGMENT 5 — Lookup or Pivot `(18 min)`

**Hook-in** `(30 sec)`

"In 3.2 you used `XLOOKUP` to fetch a value for each row. Today you used a pivot to summarise many rows into few. Both read the same table, so when do you pick which?"

**Concept** `(4 min)`

Analogy: A bank passbook has a line for every transaction (per row), and a monthly statement summary with total credits and debits (summarised). Looking up the interest rate for one account is passbook work; the monthly total is statement work.

**Use a lookup formula when the output is per row, one answer beside each record; use a pivot table when the output is summarised, one answer per group.**

Why it matters: Choosing the wrong tool costs hours, for example copying a pivot result back onto each row by hand.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TD
    A["I need an answer from the table"] --> B{"One answer per row, or one per group?"}
    B -->|"Per row"| C["Lookup formula: XLOOKUP"]
    B -->|"Per group"| D["Pivot table"]
    C --> E["Need a summary of the result too?"]
    E -->|"Yes"| D
```

> **Say while pointing:** "Start at the top question, follow the Per row arrow to a lookup, the Per group arrow to a pivot, and notice the last arrow: a lookup column often feeds a pivot afterwards."

**Implementation / Demonstration** `(9 min)`

Business question: "The category margin differs, so how much margin did each city make?" That needs both tools.

Step 1, lookup table. On the `Orders` tab, type in L1:M4:

| Category | Margin % |
|---|---|
| Grocery | 12% |
| Electronics | 8% |
| Fashion | 25% |

Step 2, per-row lookup (lookup is right, because every order has its own margin). Type in I1 `Margin %` and in J1 `Margin ₹`, then in I2 and J2:

```
=XLOOKUP(D2, $L$2:$L$4, $M$2:$M$4)
=G2*I2
```

Fill both down to row 17.

Step 3, summary (pivot is right, because we want one number per city). Build a pivot with `City` in Rows and `Margin ₹` as SUM.

Step 4, reconcile with last session: `=SUMIFS(J:J, C:C, "Bengaluru")`.

Expected:

| Cell | Value |
|---|---|
| I2 (Grocery) | 12% |
| J2 | 174 |
| I3 (Electronics) | 8% |
| J3 | 256 |
| J5 (O-104, Electronics, 4,500) | 360 |

| City | SUM of Margin ₹ |
|---|---|
| Bengaluru | 2,103 |
| Delhi | 1,457 |
| Mumbai | 952.50 |
| Grand Total | 4,512.50 |

The `SUMIFS` check cell shows `2103`.

Say: "Per row, each order needs its own margin, so we looked it up. Per city, we need a total, so we pivoted. A pivot cannot make a margin column for you, and a lookup cannot summarise sixteen rows into three. Notice Bengaluru has the biggest revenue and the biggest margin, but Mumbai's margin of 952.50 is only 11.1 percent of its 8,550 sales, while Delhi's is 13.9 percent of 10,500, because the category mix differs. A one-line rule to take away: if you want a number beside every record, lookup; if you want a table of totals, pivot; if you want both, lookup first, then pivot." Also worth knowing: `SUMIFS` is a good choice when you need just one or two summary numbers inside a report layout, and a pivot is better when you want to explore many splits.

**Key point**

**Per-row answer means lookup, per-group answer means pivot, and when you need a summary of a looked-up value, do the lookup first and pivot second.**

**Room check** `(30 sec)`

> **Ask:** "Finance wants the delivery zone name next to each of 5,000 orders. Lookup or pivot?"
>
> **Answer:** Lookup, because the output is one answer per row.

**Student try** `(3 min)`

Using your `Margin ₹` column, find the margin for order O-109 and the total margin for Electronics orders only.

Success: O-109 margin is 464 (5,800 times 8%), and total Electronics margin is 1,608 (20,100 times 8%).

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Source values stored as text

**Wrong:** Values pasted with a rupee sign or a comma as text, so the pivot offers `COUNTA` and shows 16 instead of 34,500.

**Right:** Clean the column to real numbers (right-aligned), then set Summarize by to `SUM`.

**Why it matters:** A count shown as a sum quietly gives a wrong headline number.

### Mistake 2: Blank rows, merged cells, or a subtotal row inside the data

**Wrong:** A blank row 10 or a "Total" row at the bottom of the data, so the pivot splits the table or double counts.

**Right:** One header row, no blanks, no totals inside the data; let the pivot make totals.

**Why it matters:** The Grand Total is only right if every row is a real order.

### Mistake 3: Fixed range that misses new rows

**Wrong:** Pivot range `Orders!A1:G17`; a new order in row 18 never appears.

**Right:** Use whole columns `Orders!A:G`.

**Why it matters:** The summary silently goes stale, which is worse than an error.

### Mistake 4: Misreading Show as percentages

**Wrong:** Reading "69.01%" in the Mumbai row as "Mumbai is 69 percent of the business".

**Right:** With % of row, it means 69 percent of Mumbai's own sales is electronics; use % of grand total for share of the business.

**Why it matters:** Same number, opposite message.

### Mistake 5: Using a pivot where a lookup was needed

**Wrong:** Building a pivot and copying margin values back beside each order by hand.

**Right:** Write the `XLOOKUP` column, then pivot on it.

**Why it matters:** Hand-copied numbers do not update and break the moment the data changes.

**Live room check:**

> **Ask:** "My pivot shows Grand Total 34,500 but a colleague's `SUMIFS` for all three cities adds up to 33,900. Where do I look first?"
>
> **Answer:** At whether the pivot range or the formula range includes the same rows, and for text values or a stray row (such as a test order). The grand total of the pivot should equal the sum of column G.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Build a pivot table that aggregates a measure by one or more categories | Rows, Columns, and Values; Grand Total must equal the source total (34,500). |
| Configure a pivot value field to show a percentage of total or a different summary function | Summarize by picks SUM, AVERAGE, MAX, or COUNTA; Show as picks percent of row, column, or grand total. |
| Aggregate pivot rows into date periods or numeric bins using grouping | Use the pivot date group for months; use an `IFS` helper column for value bands. |
| Build a pivot chart linked to a pivot table so it updates with the pivot | Chart the pivot itself, with a whole-column range, and it redraws when the data changes. |
| Select between a lookup formula and a pivot table, justifying by whether the output is per-row or summarised | Per-row answer means lookup; per-group answer means pivot; lookup first, then pivot. |

Quick fire (2 min, cold-call): "What are the three boxes of a pivot? Which Show as gives each row a total of 100 percent? How do you group numbers in Sheets? Why chart the pivot and not copied numbers?"

**Path forward:**
What-If and Scenario Models — You can now summarise what happened. Next session we flip to what might happen: you will change a business assumption, such as orders per day, and watch the result change across a scenario table, then ask which assumption matters most.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Keep the same 16-row dataset throughout; students learn the tool, not new data. Every Expected value was computed from this data.
- Sheets menus change often. If a menu label does not match, say so, and use the editor panel on the right, which is stable.
- Group by number: say clearly that Excel has a built-in numeric group but Sheets uses a helper column. Do not promise a feature Sheets lacks.
- In virtual delivery, ask students to share the Grand Total in chat after each build; a mismatch tells you who has a bad paste.
- Remind students the `Order Value` is in rupees (₹); the sample values are illustrative.

### Materials Checklist

- [ ] Google account and a blank Google Sheet per student
- [ ] The 16-row order data TSV block shared in chat or the session notes
- [ ] The category margin table (L1:M4) shared in chat
- [ ] Screen share tested with the Sheets editor panel visible
- [ ] Row 18 test order text (`O-117 ...`) ready to paste

### Timing Contingencies

- Running short: Drop the `% of column` view in Segment 2 and the band-by-city try in Segment 3; use the month group only.
- Running ahead: Show a second value field (SUM and % of grand total together), a Filter on Channel, and a line chart of the month pivot.

### Answer Key

- S1 Student try: Channel pivot gives App 22,860 and Web 11,640; total 34,500.
- S2 Student try: App 22,860 / 34,500 = 66.26%; Web 11,640 / 34,500 = 33.74%.
- S3 Student try: 3000-and-above row: Bengaluru 8,400 (4,500 + 3,900), Delhi 5,800, Mumbai 3,200; total 17,400.
- S4 Student try: Two-bar column chart, App 22,860 and Web 11,640.
- S5 Student try: O-109 margin `=5800*0.08` = 464; Electronics total margin 20,100 times 8% = 1,608.
- Room checks: S1 Mumbai/Fashion = 1,250; S2 % of row; S3 `3. 3000 and above`; S4 fixed range misses row 18; S5 lookup.

### Glossary

- **Pivot table:** A summary table made by grouping rows and aggregating a measure.
- **Rows / Columns / Values:** The three areas of the pivot editor that set the layout and the number shown.
- **Summarize by:** The function used for a value, such as SUM, COUNTA, AVERAGE, or MAX.
- **Show as:** A view setting that displays a value as a percent of row, column, or grand total.
- **Grouping:** Combining many rows into buckets such as month or value band.
- **Helper column:** An extra column in the source data, such as `Value Band`, built for the pivot to use.
- **Pivot chart:** A chart built on a pivot that updates when the pivot updates.
- **Per-row output:** One answer next to each record; the lookup job.
- **Summarised output:** One answer per group; the pivot job.
- **Reconciliation:** Checking that a summary's total matches the source total.
