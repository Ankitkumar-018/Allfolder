# Instructor Reference: Session 4.2 — What-If and Scenario Models

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Spreadsheet | Tools: Google Sheets (free Goal Seek add-on), ChatGPT (Free plan), Claude (Free plan), Gemini (Free plan) | Prior: Pivot Tables and Analysis | Next: Descriptive Statistics for Business Data | Visual load: Low

**Goal:** Get students to build a small business model in Google Sheets and use it to ask "what if", "what must be true", "what are the best and worst cases", and "which assumption matters most", then have an AI tool review the assumptions.

**Student profile:** Working professional who can build pivots and write cell formulas (Sessions 3.1 to 4.1) but has only used a spreadsheet to report what already happened, never to test what might happen. No coding.

**Key outcome:** By the end, every student has one working profit model with a scenario table, a goal seek answer, a worst, base, best comparison, and a ranked sensitivity table, and can name the single assumption their result depends on most.

| Block | Minutes |
|---|---|
| Segment 1 — What-if scenario table across input values | 18 |
| Segment 2 — Goal seek: the input that hits a target | 18 |
| Break 1 | 5 |
| Segment 3 — Best, base, and worst case comparison | 18 |
| Segment 4 — Which assumption the result is most sensitive to | 18 |
| Break 2 | 5 |
| Segment 5 — Ask an AI tool to review your scenario assumptions | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Business case (used all session):** A cloud kitchen in Pune sells through a food delivery app. The owner asks: "Will this kitchen make money, and what could go wrong?" All figures are illustrative.

**Setup (virtual, screen share):** Ask students to open a blank Google Sheet and rename the first tab `Model`. Type the labels and values below into A3:B10. Cells with percentages should be formatted as percent.

| Cell | Label | Value |
|---|---|---|
| A3, B3 | Input | Value |
| A4, B4 | Orders per day | 120 |
| A5, B5 | Average order value (₹) | 350 |
| A6, B6 | Food cost % of order value | 38% |
| A7, B7 | Platform commission % of order value | 22% |
| A8, B8 | Delivery and packaging per order (₹) | 25 |
| A9, B9 | Fixed cost per month (₹) | 250000 |
| A10, B10 | Days per month | 30 |

Then type the calculation block in A12:B17:

| Cell | Label | Formula |
|---|---|---|
| B12 | Monthly orders | `=B4*B10` |
| B13 | Monthly revenue (₹) | `=B12*B5` |
| B14 | Variable cost per order (₹) | `=B5*(B6+B7)+B8` |
| B15 | Monthly variable cost (₹) | `=B12*B14` |
| B16 | Monthly profit (₹) | `=B13-B15-B9` |
| B17 | Contribution per order (₹) | `=B5-B14` |

Expected:
```
B12 = 3600, B13 = 1260000, B14 = 235, B15 = 846000, B16 = 164000, B17 = 115
```

Say: "Contribution per order is what one order leaves after its own variable costs: 350 minus 235 is 115. Profit is that 115 times 3,600 orders, minus the fixed 250,000."

---

## SEGMENT 1 — What-If Scenario Table Across Input Values `(18 min)`

> Instructor note: Pivot tables (Session 4.1) summarised what happened. Name it in one line; this session is about what could happen.

**Hook-in** `(30 sec)`

"Last session your pivot told you what happened. The owner now asks something a pivot cannot answer: what if we get only 80 orders a day instead of 120?"

**Concept** `(4 min)`

Analogy: Before a wedding, the caterer asks how much if 150 guests come, how much if 200. She does not rebuild the menu each time; she changes the guest count and reads the new bill. A what-if scenario table is that guest-count question asked many times at once.

**A what-if scenario table recalculates an output, such as profit, across a range of values of one input (or two), while every other assumption stays fixed.**

Why it matters: A single number is a guess; a table of numbers shows how fragile or safe the guess is.

**Implementation / Demonstration** `(9 min)`

Google Sheets has no built-in Data Table command, so we build the table with an ordinary formula that points to the model.

One-input table. Type in D3 `Orders per day`, in E3 `Monthly profit (₹)`, and in D4:D9 the values 60, 80, 100, 120, 140, 160. In E4:

```
=D4*$B$10*$B$17-$B$9
```

Fill down to E9. The dollar signs lock B10, B17, and B9 so they do not move as you fill down.

Two-input table. Type in D12 `AOV \ Orders`, in E12:G12 the values 80, 120, 160, and in D13:D15 the values 300, 350, 400. In E13:

```
=E$12*$B$10*($D13*(1-$B$6-$B$7)-$B$8)-$B$9
```

Fill across to G13 and down to row 15. Mixed anchors: `E$12` locks the row, `$D13` locks the column.

Expected (one-input table):

| D (Orders per day) | E (Monthly profit ₹) |
|---|---|
| 60 | -43,000 |
| 80 | 26,000 |
| 100 | 95,000 |
| 120 | 164,000 |
| 140 | 233,000 |
| 160 | 302,000 |

Expected (two-input table):

| AOV \ Orders | 80 | 120 | 160 |
|---|---|---|---|
| 300 | -22,000 | 92,000 | 206,000 |
| 350 | 26,000 | 164,000 | 302,000 |
| 400 | 74,000 | 236,000 | 398,000 |

Say: "Check the middle cell: AOV 350 and 120 orders gives 164,000, exactly the model's own profit in B16. That agreement is our test that the table formula is right. Also read the pattern: every extra 20 orders a day adds 69,000, which is 20 times 30 days times 115. The kitchen loses money at 60 orders and makes money by 80. And the corner at AOV 300 and 80 orders loses 22,000. A table like this lets the owner see the whole risk surface in one glance." Also worth knowing: the formula must use cell references, never typed-in numbers like 25 or 250000, otherwise the table stops following the model.

**Key point**

**A scenario table is one formula, anchored with dollar signs, filled across a range of input values, and checked against the model's own base answer.**

**Room check** `(30 sec)`

> **Ask:** "In `=D4*$B$10*$B$17-$B$9`, what goes wrong if I forget the dollar signs and fill down?"
>
> **Answer:** The references slide down to B11, B18, and B10, which hold blanks or the wrong cells, so the profits become wrong.

**Student try** `(3 min)`

Extend the one-input table with rows for 50 and 180 orders per day.

Success: 50 orders gives -77,500 and 180 orders gives 371,000.

---

## SEGMENT 2 — Goal Seek: The Input That Hits a Target `(18 min)`

**Hook-in** `(30 sec)`

"The table told you what profit you get for a chosen input. Now the owner turns it around: I want 2,00,000 a month, so what do I need?"

**Concept** `(4 min)`

Analogy: Setting a pressure cooker: you know the target, say three whistles, and you adjust the flame until it hits. Goal seek is adjusting one dial until the output hits your target.

**Goal seek finds the value of one input cell that makes a chosen output cell reach a stated target, by trying values automatically until the output matches.**

Why it matters: Break-even and target questions, "how many orders to break even" or "what price to reach our goal", are the most common asks from a business owner.

**Implementation / Demonstration** `(9 min)`

Install once: in Sheets choose **Extensions > Add-ons > Get add-ons**, search `Goal Seek`, install the free add-on, and approve it. Then open it from **Extensions > Goal Seek**.

Run 1, orders for a target profit:

1. Set cell: `B16`
2. To value: `200000`
3. By changing cell: `B4`
4. Click Solve. Then click Save to keep the answer, or Cancel to restore the old value.

Run 2, price for the same target. Reset B4 to 120, then use Set cell `B16`, To value `200000`, By changing cell `B5`.

Run 3, break-even. Reset B5 to 350, then use Set cell `B16`, To value `0`, By changing cell `B4`.

You can verify each answer by algebra without the add-on. Profit equals contribution per order times monthly orders minus fixed cost.

Expected:

| Run | Changing cell | Answer |
|---|---|---|
| 1. Profit 200,000 | B4 (orders per day) | 130.43 (so 131 whole orders a day gives 201,950) |
| 2. Profit 200,000 | B5 (AOV) | 375 |
| 3. Profit 0 (break-even) | B4 (orders per day) | 72.46 (so 73 orders a day) |

Check by hand: Run 1 is (200,000 + 250,000) / (30 × 115) = 130.43. Run 2: at AOV x, profit is 3,600 × (0.40x − 25) − 250,000, and setting it to 200,000 gives x = 375. Run 3 is 250,000 / (30 × 115) = 72.46. The add-on may show a value that differs in the last decimals (for example 130.4348 or 130.43479), because it searches numerically.

Say: "Break-even at 72.46 orders a day: the owner needs 73 orders to stop losing money, against a plan of 120. That gap of 47 orders is a safety margin. Goal seek changes one input at a time and the changing cell must be a typed number, not a formula. It does not know that 130.43 orders cannot happen, so we round up to whole orders ourselves." Also worth knowing: if the add-on is not available, you can find the answer with algebra as above or by trial and error on the scenario table, and for our straight-line model that gives the same result.

**Key point**

**Goal seek answers "what must be true to hit this target" by changing exactly one typed input, and you should sanity-check the answer by hand and round it to something real.**

**Room check** `(30 sec)`

> **Ask:** "Can I choose B13, the revenue formula cell, as the 'By changing cell'?"
>
> **Answer:** No. The changing cell must be an input holding a typed number, such as B4 or B5, not a formula.

**Student try** `(3 min)`

Use goal seek or the algebra to find the orders per day needed for a monthly profit of ₹1,00,000.

Success: About 101.45 orders per day (so 102 orders gives 101,900).

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: one scenario is never enough for an investor. They ask for best, base, and worst, side by side."

---

## SEGMENT 3 — Best, Base, and Worst Case Comparison `(18 min)`

**Hook-in** `(30 sec)`

"Goal seek moved one dial. In real life dials move together: a bad month has fewer orders and higher costs at once. Let us set three complete stories next to each other."

**Concept** `(4 min)`

Analogy: A cricket captain plans for a good pitch, an average pitch, and a green seaming pitch before the toss. The plan changes for each, and he knows his worst case before he walks out.

**A scenario comparison sets coherent sets of assumptions for worst, base, and best cases in side-by-side columns and computes the same outcome for each, so the range of outcomes is visible.**

Why it matters: Decisions are made on the range, not on one number; the worst case tells you whether you can survive.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Assumptions: orders, price, costs"] --> B["Worst case"]
    A --> C["Base case"]
    A --> D["Best case"]
    B --> E["Profit: loss"]
    C --> F["Profit: moderate"]
    D --> G["Profit: strong"]
```

> **Say while pointing:** "The same model sits in the middle; we feed it three different sets of assumptions on the left and read three different profits on the right."

**Implementation / Demonstration** `(9 min)`

Add a new tab named `Scenarios`. Type the table below in A3:D10. The Base column pulls from the `Model` tab, so base always matches the model.

| Assumption | Worst | Base | Best |
|---|---|---|---|
| Orders per day | 95 | `=Model!B4` (120) | 140 |
| Average order value (₹) | 320 | `=Model!B5` (350) | 380 |
| Food cost % | 42% | `=Model!B6` (38%) | 35% |
| Commission % | 25% | `=Model!B7` (22%) | 20% |
| Delivery and packaging per order (₹) | 28 | `=Model!B8` (25) | 22 |
| Fixed cost per month (₹) | 270000 | `=Model!B9` (250000) | 240000 |
| Days per month | 30 | `=Model!B10` (30) | 30 |

These sit in rows 4 to 10. Then add outcome rows in column A, rows 12 to 14, and fill the formulas across B to D:

```
B12: =B4*B10*B5
B13: =B4*B10*(B5*(1-B6-B7)-B8)-B9
B14: =B13/B12
```

Format B14 as percent.

Expected:

| Outcome | Worst | Base | Best |
|---|---|---|---|
| Monthly revenue (₹) | 912,000 | 1,260,000 | 1,596,000 |
| Monthly profit (₹) | -48,840 | 164,000 | 385,800 |
| Profit margin | -5.4% | 13.0% | 24.2% |

Say: "The base column equals B16 on the Model tab, 164,000, so we know the copy is right. The worst case loses 48,840 a month; the best case earns 385,800. The swing between them is 434,640. So the owner can ask a sharp question: can I fund six months of worst-case losses? That is about 2.9 lakh. One caution: worst and best here move every assumption in the bad or good direction together. That is an extreme bound, not a forecast. It is unlikely that every dial goes bad at once, so label it as a stress test."

**Key point**

**Show worst, base, and best side by side using the same formulas, link the base column to the model, and treat the extremes as bounds, not predictions.**

**Room check** `(30 sec)`

> **Ask:** "Why do we link the Base column to `Model!B4` instead of typing 120 again?"
>
> **Answer:** So that if the model's base assumption changes, the Base scenario updates automatically and the two never disagree.

**Student try** `(3 min)`

Add a fourth column named `Cautious` with: orders 110, AOV 340, food cost 40%, commission 23%, delivery 26, fixed 255000, days 30. Copy the three outcome formulas across.

Success: Revenue is 1,122,000 and profit is 74,340.

---

## SEGMENT 4 — Which Assumption the Result Is Most Sensitive To `(18 min)`

**Hook-in** `(30 sec)`

"The worst case lost money, but which dial caused it? If you can only spend your time checking one assumption, which should it be?"

**Concept** `(4 min)`

Analogy: A doctor changes one thing at a time to find which medicine is working. If you change five things together, you cannot tell which helped. Sensitivity analysis is changing one assumption at a time and watching how far the result moves.

**Sensitivity analysis changes one assumption at a time by the same percentage, holds all others at base, and ranks the assumptions by how much they move the output.**

Why it matters: The assumption with the biggest swing is where you should spend your research time and where your plan is most exposed.

**Implementation / Demonstration** `(9 min)`

Add a tab `Sensitivity`. We test each assumption moving 10 percent in the bad direction: orders and AOV down 10 percent, and the four cost inputs up 10 percent. Headers in A3:H3: `Assumption`, `Base value`, `Adverse value`, `Profit at adverse value`, `Change vs base`, `Change %`, `Size of change`, `Rank`.

Type in A4:A9: Orders per day, Average order value, Food cost %, Commission %, Delivery per order, Fixed cost. Then:

| Cell | Formula |
|---|---|
| B4 to B9 | `=Model!B4`, `=Model!B5`, `=Model!B6`, `=Model!B7`, `=Model!B8`, `=Model!B9` |
| C4, C5 | `=B4*0.9`, `=B5*0.9` |
| C6 to C9 | `=B6*1.1`, `=B7*1.1`, `=B8*1.1`, `=B9*1.1` |

Profit at adverse value (column D) swaps one input into the model formula. The rows are:

```
D4: =C4*Model!$B$10*(Model!$B$5*(1-Model!$B$6-Model!$B$7)-Model!$B$8)-Model!$B$9
D5: =Model!$B$4*Model!$B$10*(C5*(1-Model!$B$6-Model!$B$7)-Model!$B$8)-Model!$B$9
D6: =Model!$B$4*Model!$B$10*(Model!$B$5*(1-C6-Model!$B$7)-Model!$B$8)-Model!$B$9
D7: =Model!$B$4*Model!$B$10*(Model!$B$5*(1-Model!$B$6-C7)-Model!$B$8)-Model!$B$9
D8: =Model!$B$4*Model!$B$10*(Model!$B$5*(1-Model!$B$6-Model!$B$7)-C8)-Model!$B$9
D9: =Model!$B$4*Model!$B$10*(Model!$B$5*(1-Model!$B$6-Model!$B$7)-Model!$B$8)-C9
```

Then in each row (4 to 9): `E: =D4-Model!$B$16`, `F: =E4/Model!$B$16`, `G: =ABS(E4)`, `H: =RANK(G4,$G$4:$G$9)`.

Expected:

| Assumption | Adverse value | Profit at adverse | Change vs base | Change % | Rank |
|---|---|---|---|---|---|
| Orders per day | 108 | 122,600 | -41,400 | -25.2% | 3 |
| Average order value | 315 | 113,600 | -50,400 | -30.7% | 1 |
| Food cost % | 41.8% | 116,120 | -47,880 | -29.2% | 2 |
| Commission % | 24.2% | 136,280 | -27,720 | -16.9% | 4 |
| Delivery per order | 27.5 | 155,000 | -9,000 | -5.5% | 6 |
| Fixed cost | 275,000 | 139,000 | -25,000 | -15.2% | 5 |

Say: "A 10 percent slip in the average order value takes away 50,400 a month, nearly a third of the profit. Food cost is a close second, and delivery cost is a minor worry at 9,000. So the owner should worry first about price and food cost, and not about packaging. Why is price so strong? Because each rupee of price drops almost straight to profit, while a rupee of cost only moves by its share. Important honesty point: I used 10 percent for all of them, which is fair for comparing, but in real life food prices swing more than rent. Choose realistic ranges for each when you do this at work."

**Key point**

**Change one assumption at a time by a comparable amount, rank the damage, and put your checking effort on the top of the list.**

**Room check** `(30 sec)`

> **Ask:** "Which assumption is the model most sensitive to, and what is the size of the damage?"
>
> **Answer:** Average order value, with a 10 percent fall cutting profit by 50,400 (about 30.7 percent).

**Student try** `(3 min)`

Use the model to check the favourable direction: set B5 to 385 (up 10 percent), read B16, then reset B5 to 350.

Success: Profit becomes 214,400, an increase of 50,400.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: a second pair of eyes on your assumptions. AI tools are good at asking awkward questions, as long as you check what they say."

---

## SEGMENT 5 — Ask an AI Tool to Review Your Scenario Assumptions `(18 min)`

**Hook-in** `(30 sec)`

"Every number in our model is a guess I typed. Who checks the guesses? Today a free AI tool plays the sceptical reviewer, and you stay the decision maker."

**Concept** `(4 min)`

Analogy: Before a loan, a bank officer reads your business plan and asks, "Have you included GST? What about the first three months when nobody knows you?" The officer does not own your business, but the questions improve it. An AI reviewer is a fast, sometimes wrong, version of that officer.

**An AI assumption review gives the tool your assumptions in plain text and asks it to challenge them, find what is missing, and suggest what to test, and you then verify each suggestion in the model before acting on it.**

Why it matters: AI is quick at spotting missing items and inconsistencies, but it can state invented benchmarks with confidence, so every suggestion needs a check.

**Implementation / Demonstration** `(9 min)`

Open ChatGPT, Claude, or Gemini (any free plan; each student can pick one). Paste this prompt exactly. Do not paste confidential company data into a public AI tool; here the figures are practice figures.

```
You are a sceptical financial reviewer for a small food business. I run a cloud kitchen selling through a delivery app and built a monthly profit model.

Assumptions:
- Orders per day: 120
- Average order value: Rs 350
- Food cost: 38% of order value
- Platform commission: 22% of order value
- Delivery and packaging: Rs 25 per order
- Fixed cost: Rs 250,000 per month
- Days per month: 30
Result: monthly profit Rs 164,000.

Please do four things:
1. List any assumption that looks unrealistic or too optimistic and say why.
2. List costs or effects my model leaves out.
3. Point out any assumptions that contradict each other.
4. Suggest the three assumptions I should test first, and a worst and best value for each.
Keep it under 300 words and say clearly when you are guessing.
```

Instructor note: Do not promise exact text. Output varies between tools and between runs, and this script does not contain a sample answer on purpose. Check these things in whatever comes back: (a) does it list missing items such as discounts and promotions, marketing, GST, wastage, or the time to build up orders (a ramp-up period)? (b) does it say clearly where it is guessing? (c) do its suggested ranges look sensible against your own knowledge? (d) does it give statistics with no source, which you should treat as unverified?

Then test one suggestion in the model. Example: if the tool says to include discounts and promotions, add an input row "Discount cost % of order value" at 8 percent and adjust B14 to `=B5*(B6+B7+0.08)+B8`.

Expected (what to check in the sheet, not in the AI answer):

| Test | Result |
|---|---|
| Contribution per order with an 8% discount cost | 87 (350 minus 350 × 0.68 minus 25) |
| Monthly profit with the discount cost | 63,200 |
| Change vs base | -100,800 |
| Ramp-up test: first month at 60 orders a day (from the Segment 1 table) | -43,000 |

Say: "An 8 percent discount cost, a plausible item the model left out, cuts profit from 164,000 to 63,200. That is the kind of finding to take from the AI conversation: not its numbers, but its questions. Then follow up with the tool: ask it to challenge your best case. And remember the rule: AI suggests, you test. If it quotes an industry average commission or food cost, look it up from a real source before using it." Also worth knowing: you can paste your Scenarios table into the chat as text and ask the tool whether the worst case is internally consistent.

**Key point**

**Use AI to find questions and missing items, then test every suggestion in your own model before you trust it.**

**Room check** `(30 sec)`

> **Ask:** "The AI says 'the average food delivery commission in India is 18 percent'. Do you put 18 percent in your model?"
>
> **Answer:** No, not until you verify it from a real source such as your own app contract; treat it as a prompt to check, not a fact.

**Student try** `(3 min)`

Run the prompt in a tool of your choice, pick one suggested missing cost, and write it down in one line with the rupee effect you calculated in the sheet.

Success: One line such as "Added discount cost 8%, profit falls to 63,200", with a number that you computed yourself in the sheet (any sensible missing cost counts).

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Typing numbers inside formulas

**Wrong:** `=D4*30*115-250000`

**Right:** `=D4*$B$10*$B$17-$B$9`

**Why it matters:** When an assumption changes, the model and the table disagree and nobody knows why.

### Mistake 2: Missing dollar signs in a scenario table

**Wrong:** `=D4*B10*B17-B9` filled down.

**Right:** `=D4*$B$10*$B$17-$B$9`

**Why it matters:** References slide as you fill down and the table silently shows wrong profits.

### Mistake 3: Goal seek on the wrong cell

**Wrong:** Choosing B13 (a formula) as the changing cell, or forgetting to reset an input after saving a goal seek answer.

**Right:** Change only a typed input cell, then reset or save on purpose.

**Why it matters:** You can overwrite a formula or leave the model on an odd value without noticing.

### Mistake 4: Changing many assumptions and calling it sensitivity

**Wrong:** Dropping orders, price, and cost together and saying "price is the problem".

**Right:** Change one assumption at a time, same percentage, rest at base.

**Why it matters:** You cannot tell which dial caused the damage.

### Mistake 5: Treating the worst case as a forecast

**Wrong:** "Our expected profit is -48,840."

**Right:** "In a stress case where everything goes wrong at once, we lose 48,840."

**Why it matters:** Mislabelled extremes cause panic or false comfort.

### Mistake 6: Trusting AI numbers without checking

**Wrong:** Pasting an AI-quoted benchmark straight into the model.

**Right:** Verify it from your own contract, data, or a named source first.

**Why it matters:** An invented number inside a model looks exactly like a real one.

**Live room check:**

> **Ask:** "My scenario table row for 100 orders shows 95,000 but my model with B4 set to 100 shows 90,000. What do I check first?"
>
> **Answer:** Whether the table formula uses locked references to the same cells as the model, and whether a number was typed inside it. The two must agree, since the model is the reference.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Construct a scenario table showing how an output changes across a range of input values | One anchored formula filled across input values; check that the base row equals the model (164,000). |
| Compute the input value that reaches a stated target output using goal seek | Set the output cell, the target, and one typed input cell; sanity-check by hand (130.43 orders, price 375, break-even 72.46). |
| Construct a scenario comparison showing an outcome under best, base and worst assumptions | Three columns, same formulas, base linked to the model (-48,840, 164,000, 385,800). |
| Analyze which assumption a business case is most sensitive to | Change one assumption at a time by a comparable percentage and rank the damage; price came first at -50,400. |
| Ask an AI tool to review your scenario assumptions (topic) | Paste assumptions, ask for challenges and missing items, then verify each suggestion in the sheet. |

Quick fire (2 min, cold-call): "Why anchor with dollar signs? What can the goal seek changing cell be? Why link the base column to the model? Which assumption was the most sensitive? What do you do with an AI-quoted benchmark?"

**Path forward:**
Descriptive Statistics for Business Data — You have been working with single assumed numbers. Next session we describe real data with its centre and spread, such as mean, median, and standard deviation, so that the ranges you put into worst and best cases come from evidence rather than guesses.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- The whole session uses one model. If a student's numbers differ, check B16 first; it must read 164,000.
- Every Expected value was computed outside the sheet from the same formulas.
- Goal seek is an add-on. Approving it needs a Google permissions step, which can take a few minutes in a group. Start the install during Break 1 or at the start of Segment 2 and move on to the algebra check if it stalls.
- AI output varies between tools and runs. Never present a screenshot as the "right answer"; teach what to check instead. Remind students not to paste confidential company figures.
- The sensitivity test uses 10 percent for fairness. Say plainly that real ranges differ per assumption.

### Materials Checklist

- [ ] Google account and a blank Google Sheet per student
- [ ] Input table and calculation block shared in chat for typing
- [ ] Goal Seek add-on installed (Extensions > Add-ons)
- [ ] Access to a free ChatGPT, Claude, or Gemini account for each student
- [ ] The AI review prompt shared in chat as plain text
- [ ] Screen share tested with the formula bar visible

### Timing Contingencies

- Running short: In Segment 4, test only the first three rows (orders, AOV, food cost); in Segment 5, skip the second prompt follow-up.
- Running ahead: Show the AOV against food cost two-input grid, compute the break-even for the worst case, or ask the AI to critique the best case.

### Answer Key

- S1 Student try: 50 orders is `=50*30*115-250000` = -77,500; 180 orders is 371,000.
- S2 Student try: (100,000 + 250,000) / 3,450 = 101.45 orders per day; 102 gives 101,900.
- S3 Student try: Revenue 110 × 30 × 340 = 1,122,000; profit 74,340.
- S4 Student try: AOV 385 gives profit 214,400.
- S5 Student try: Any sensible missing cost with a self-computed rupee effect, for example the 8 percent discount gives 63,200.
- Room checks: S1 references slide; S2 typed input cell; S3 base stays in sync; S4 average order value, -50,400; S5 verify before use.

### Glossary

- **Assumption:** An input to the model that you choose or estimate.
- **Scenario:** A complete set of assumptions describing one possible future.
- **What-if analysis:** Changing an input to see how an output changes.
- **Contribution per order:** Order value minus the variable costs of that order.
- **Goal seek:** Finding the input value that makes an output reach a target.
- **Break-even:** The point where profit is zero.
- **Best, base, worst case:** Three scenarios giving a range of outcomes.
- **Sensitivity analysis:** Changing one assumption at a time to see which moves the result most.
- **Anchored reference:** A cell reference with dollar signs that does not move when copied.
- **Stress test:** A deliberately bad scenario used to test survival.
