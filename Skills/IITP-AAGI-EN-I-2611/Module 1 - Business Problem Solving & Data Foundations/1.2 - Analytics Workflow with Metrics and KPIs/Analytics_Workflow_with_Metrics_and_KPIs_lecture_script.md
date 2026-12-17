# Instructor Reference: Session 1.2 — Analytics Workflow with Metrics and KPIs

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Conceptual | Tools: No software needed (paper, shared screen, optional calculator) | Prior: How AI and LLMs Work with Prompts | Next: Problem Framing and Metric Trees | Visual load: Low | Room: Virtual (screen share)

**Goal:** Get students to walk a business question through the stages of an analytics workflow, turn vague requests into answerable questions, and write, set, and check metrics and KPIs precisely.

**Student profile:** Working professional with no coding yet. Hears "metric", "KPI", and "data-driven" in meetings every week but has never been asked to write down exactly what a number means.

**Key outcome:** By the end, every student can take a vague request, rewrite it as a data question, write a metric definition with numerator, denominator, population, and time window, set a KPI target with a number and a date, and test a proposed KPI against three criteria.

| Block | Minutes |
|---|---|
| Segment 1 — The analytics workflow | 18 |
| Segment 2 — From vague request to question | 18 |
| Break 1 | 5 |
| Segment 3 — Metric vs KPI | 18 |
| Segment 4 — Writing a metric definition | 18 |
| Break 2 | 5 |
| Segment 5 — Setting a KPI target and checking a KPI | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap (with 10-question quiz) | 8 |
| **Total** | **120** |

**Setup (virtual room):** No software. Share your screen showing the two small tables below. Students need paper or a notes app and a calculator (phone is fine). All figures were computed and checked, so you can read them aloud with confidence. The company is a fictional Pune and Delhi food delivery app called QuickBite.

Table A, October 2026 customers (one row per customer who placed at least one delivered order):

| customer_id | city | orders_in_oct | customer_type |
|---|---|---|---|
| C01 | Pune | 1 | Existing |
| C02 | Pune | 3 | Existing |
| C03 | Delhi | 1 | New |
| C04 | Pune | 2 | Existing |
| C05 | Delhi | 1 | New |
| C06 | Delhi | 1 | Existing |
| C07 | Pune | 4 | Existing |
| C08 | Delhi | 1 | New |
| C09 | Pune | 2 | New |
| C10 | Delhi | 1 | Existing |
| C11 | Pune | 1 | New |
| C12 | Delhi | 2 | Existing |

Totals to remember: 12 customers, 20 orders in total (1.67 orders per customer), 5 customers with 2 or more orders.

Table B, ten QuickBite deliveries on one evening (minutes):

| order_id | promised_min | actual_min |
|---|---|---|
| 101 | 30 | 28 |
| 102 | 30 | 35 |
| 103 | 25 | 25 |
| 104 | 40 | 52 |
| 105 | 30 | 27 |
| 106 | 35 | 33 |
| 107 | 30 | 41 |
| 108 | 25 | 24 |
| 109 | 40 | 38 |
| 110 | 30 | 30 |

Continuity: In Session 1.1 the average order value of eight QuickBite orders was ₹430. We reuse that number once in Segment 5.

---

## SEGMENT 1 — The Analytics Workflow `(18 min)`

> Instructor note: Session 1.1 covered how AI tools work. Name it in one line (students will use chat tools for parts of this workflow later) and do not re-teach prompts.

**Hook-in** `(30 sec)`

"Last session you learned to brief an AI tool clearly. Today the question is one step earlier: before you brief anything, what exactly are you trying to find out, and how does a business question become an insight someone can act on?"

**Concept** `(4 min)`

Analogy: A restaurant kitchen has a fixed flow: the customer orders, the kitchen collects ingredients, preps them, cooks, and the waiter serves. Skip prep and the dish is spoiled. Skip the order and you cook the wrong dish. Analytics has the same flow, and most failures come from skipped steps.

**An analytics workflow is the repeatable sequence from business question to communicated insight: ask the question, collect the data, clean it, analyse it, and communicate the result.**

Why it matters: A team that jumps straight to analysis answers the wrong question quickly, while a team that follows the stages gets an answer people trust and use.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["1. Ask: business question"] --> B["2. Collect: get the data"]
    B --> C["3. Clean: fix errors"]
    C --> D["4. Analyse: calculate"]
    D --> E["5. Communicate: insight and action"]
    E -.->|"new question"| A
```

> **Say while pointing:** "Five boxes left to right, and the dotted arrow back to the start: every answer raises the next question."

**Implementation / Demonstration** `(8 min)`

Walk QuickBite's manager question through all five stages with the real numbers.

| Stage | What happens | QuickBite example |
|---|---|---|
| 1. Ask | Write the business question | "Are our October customers coming back to order again?" |
| 2. Collect | Decide which data answers it | One row per customer who placed a delivered order in October 2026 (Table A) |
| 3. Clean | Remove duplicates, wrong or missing entries | The raw pull had 13 rows because C07 appeared twice; after removing the duplicate we have 12 customers |
| 4. Analyse | Calculate the number | 5 of 12 customers placed 2 or more orders, so 5 / 12 = 41.7% |
| 5. Communicate | State the insight and the action | "42% of October customers ordered again. Pune is at 67% (4 of 6) but Delhi is at 17% (1 of 6), so we should look at why Delhi customers do not return." |

Show the cleaning impact: had we skipped stage 3, we would have counted C07 twice. That gives 13 customers and, with C07's repeat counted twice, 6 repeaters out of 13 = 46.2%. The duplicate would have made us look 4.5 points better than we are. (Check: 6 / 13 = 46.15%, and 46.2 − 41.7 = 4.5.)

Expected:
```
Raw rows: 13 -> clean rows: 12
Wrong answer if cleaning is skipped: 6 / 13 = 46.2%
Right answer after cleaning: 5 / 12 = 41.7%
City split: Pune 4 of 6 = 66.7%, Delhi 1 of 6 = 16.7%
```

Say: "Stage 5 is not 'here is a table'. It is a sentence a manager can act on, with a number and a suggested next step. If you remember one thing: the first stage and the last stage are about people, and the middle three are about data."

**Key point**

**An analytics workflow runs from question to collect to clean to analyse to communicate, and skipping a stage changes the answer.**

**Room check** `(30 sec)`

> **Ask:** "At which stage did we remove the duplicate row for C07?"
>
> **Answer:** Stage 3, Clean.

**Student try** `(3 min)`

Pick a question from your own work, for example "Why did last month's orders drop?". On paper write one line for each of the five stages for it.

Success: Five lines are written, one per stage, and stage 5 names an action, not just a result.

---

## SEGMENT 2 — From Vague Request to Question `(18 min)`

**Hook-in** `(30 sec)`

"Stage 1 of the workflow said 'ask the question'. In real life nobody hands you a question. They hand you a sentence like 'Delhi is not doing well, look into it'. Let us turn that into something data can answer."

**Concept** `(4 min)`

Analogy: A patient who tells the doctor "I feel bad" cannot be treated until the doctor asks: what symptom, since when, how severe? The doctor's questions turn a feeling into something testable.

**A vague business request is a statement without a measure, group, comparison, or time period; rewriting it as a question the data can answer means naming what is measured, for whom, compared to what, and over which period.**

Why it matters: A vague request produces a long analysis that answers nothing, and the person who asked still says "that is not what I meant".

**Implementation / Demonstration** `(9 min)`

Show the four-part test on screen: a good data question has a Measure, a Group, a Comparison, and a Period. Then convert four vague requests.

| Vague request | Measure | Group | Comparison | Period | Data question |
|---|---|---|---|---|---|
| "Delhi is not doing well" | Share of customers who order again | Delhi customers | Pune customers | October 2026 | "In October 2026, what share of Delhi customers placed 2 or more orders, compared with Pune?" |
| "Deliveries seem slow" | Share of orders delivered on time | All orders on one evening | Promised time | One evening | "What share of the 10 orders on the evening of Table B arrived at or before the promised time?" |
| "Are new customers any good?" | Share who order again | New customers | Existing customers | October 2026 | "In October 2026, did new customers order again at a lower rate than existing customers?" |
| "We need more orders" | Orders per customer | All customers | Last month | October vs September | Needs a target and September data first: not yet answerable |

Now answer the first three using Tables A and B, so students see the question lead to a number.

- Delhi vs Pune: Delhi 1 of 6 = 16.7%; Pune 4 of 6 = 66.7%. Gap is 50 percentage points.
- On time: orders with actual at or below promised are 101, 103, 105, 106, 108, 109, 110 = 7 of 10 = 70%.
- New vs existing: New customers C03, C05, C08, C09, C11: only C09 ordered twice, so 1 of 5 = 20%. Existing customers (7): C02, C04, C07, C12 repeated, so 4 of 7 = 57.1%.

Expected:
```
Delhi 16.7% vs Pune 66.7%
On time: 7 / 10 = 70%
New customers 20% vs existing customers 57.1%
Fourth request: "not yet answerable" -- missing September data and a target
```

Say: "The last row matters as much as the first three. A good analyst says 'I cannot answer this yet, here is what I need'. Also notice the first answer changes the story: 'Delhi is not doing well' became 'Delhi customers rarely order a second time', which points to a specific fix."

Small caution on sample size: "We have six customers per city. That is only a teaching table. With real data you would use thousands, and we will come back to how sure we can be much later in this module."

**Key point**

**A question the data can answer names a measure, a group, a comparison, and a period.**

**Room check** `(30 sec)`

> **Ask:** "Which part is missing from this question: 'How many orders did we get?'"
>
> **Answer:** The group (which orders or customers), the comparison, and the period. It names only a raw count.

**Student try** `(3 min)`

Rewrite this request as a data question with all four parts: "Our late-night orders are poor."

Success: Your question names a measure (for example share of orders delivered on time), a group (late-night orders), a comparison (daytime orders), and a period (a named month or week).

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: you will hear three words used loosely in every meeting, number, metric, and KPI. We will pin down what separates them."

---

## SEGMENT 3 — Metric vs KPI `(18 min)`

**Hook-in** `(30 sec)`

"In the question rewrites we calculated shares and counts. Each of those is a measure of something. But the manager says 'our KPI is repeat orders' and the analyst says 'repeat orders is a metric'. Who is right?"

**Concept** `(4 min)`

Analogy: A fitness tracker measures steps, heart rate, sleep, and calories burned. Those are all numbers. But if your goal is to run a 10 km race in October, the number you watch weekly is your long-run distance. The other numbers are still useful but they are not what you steer by.

**A metric is any quantified measure of something that happens in the business, and a key performance indicator (KPI) is a metric that tracks progress toward a stated business objective.**

Why it matters: Teams that treat every number as a KPI watch dozens of dashboards and act on none.

**Implementation / Demonstration** `(9 min)`

State the objective first, in one sentence: "Objective: turn first-time customers into regular customers, so growth does not depend only on paid advertising."

Now classify these QuickBite measures using one test: does this number track progress toward the stated objective?

| # | Measure | Value from our data | Metric or KPI for this objective? | Reason |
|---|---|---|---|---|
| 1 | Repeat order rate (customers with 2+ orders / all customers) | 5 / 12 = 41.7% | KPI | Directly tracks coming back |
| 2 | Orders per customer | 20 / 12 = 1.67 | Metric | Related, but does not say who returned |
| 3 | Repeat rate among new customers | 1 / 5 = 20% | KPI | Tracks the exact group in the objective |
| 4 | App opens per day | Not in our tables | Metric | Activity, not the objective |
| 5 | Delivery on-time rate | 7 / 10 = 70% | Metric for this objective | Useful context, but belongs to a different objective |
| 6 | Total orders in October | 20 | Metric | A size figure, not progress |

Key teaching move: say that the same number can be a KPI under one objective and a plain metric under another. If the objective changes to "make deliveries reliable", the on-time rate (row 5) becomes the KPI and the repeat rate becomes the metric. A KPI is a role a number plays, not a type of number.

Expected:
```
KPIs for this objective: rows 1 and 3
Metrics: rows 2, 4, 5, 6
Switching the objective to "reliable deliveries" makes row 5 the KPI.
```

Say: "Look at the numbers I placed in the table. All six are measurable. Only two are KPIs, because only two are tied to the sentence at the top. Keep one or two KPIs per objective, and let the metrics be the supporting cast that explains movements."

**Key point**

**A metric is any measure; a KPI is a metric you have tied to a stated business objective.**

**Room check** `(30 sec)`

> **Ask:** "The objective is 'reduce delivery complaints'. Is the on-time delivery rate a metric or a KPI for it?"
>
> **Answer:** A KPI, if it is the number you steer by for that objective; the objective decides, not the number.

**Student try** `(3 min)`

Write one objective for your team in a sentence. List three numbers you track and mark which one is the KPI for that objective.

Success: One objective sentence is written, three numbers are listed, and exactly one or two are marked KPI with a one-line reason tying them to the objective.

---

## SEGMENT 4 — Writing a Metric Definition `(18 min)`

**Hook-in** `(30 sec)`

"Row 5 of the last table showed 70% on-time delivery. If I tell you my team's number is 80%, are we better? Possibly not. We may simply be defining 'on time' differently. This is why a metric needs a written definition."

**Concept** `(4 min)`

Analogy: A recipe says "add salt". One cook adds a pinch, another a tablespoon, and the dish tastes different each time. A recipe that says "5 grams" gives everyone the same dish. A metric definition is the "5 grams" for a number.

**A metric definition states the numerator (what is counted), the denominator (what it is divided by), the population (who or what is included or excluded), and the time window (the period it covers).**

Why it matters: Without a written definition, two people calculate the same-named metric and get two different numbers, and meetings turn into arguments about numbers instead of decisions.

**Implementation / Demonstration** `(9 min)`

Part A, write the repeat order rate definition piece by piece.

| Part | Definition for repeat order rate |
|---|---|
| Numerator | Customers with 2 or more delivered orders in the window |
| Denominator | Customers with at least 1 delivered order in the window |
| Population | Customers in Pune and Delhi; cancelled orders and internal test accounts excluded |
| Time window | 1 to 31 October 2026 |
| Result | 5 / 12 = 41.7% |

Part B, show how each part changes the number, using the same data.

| Change to the definition | Numerator | Denominator | Result |
|---|---|---|---|
| Baseline: all customers | 5 | 12 | 41.7% |
| Population changed to Pune only | 4 | 6 | 66.7% |
| Population changed to Delhi only | 1 | 6 | 16.7% |
| Population changed to new customers only | 1 | 5 | 20.0% |
| Population changed to existing customers only | 4 | 7 | 57.1% |

Part C, the on-time rate. The definition of "on time" was left open. Use Table B.

| Definition of on time | Orders counted as on time | Result |
|---|---|---|
| Actual minutes less than or equal to promised minutes | 101, 103, 105, 106, 108, 109, 110 = 7 | 7 / 10 = 70% |
| Actual minutes less than or equal to promised plus 5-minute grace | The 7 above plus order 102 (35 vs 30 + 5) = 8; orders 104 (52 vs 45) and 107 (41 vs 35) still late | 8 / 10 = 80% |

Expected:
```
Same 10 deliveries, same data: 70% or 80%, depending only on the definition.
Repeat rate: 41.7% overall, 66.7% Pune, 16.7% Delhi, 20.0% new, 57.1% existing.
```

Say: "Same data, two honest numbers. That is why the definition is written once and shared. When you receive any number in your job, ask four questions: what is counted, divided by what, for whom, and over which dates."

**Key point**

**A metric definition always names the numerator, denominator, population, and time window.**

**Room check** `(30 sec)`

> **Ask:** "Delhi's repeat rate is 16.7% and the overall rate is 41.7%. Which part of the definition did we change to get Delhi's number?"
>
> **Answer:** The population (Delhi customers only). The numerator and denominator both shrank with it.

**Student try** `(3 min)`

Write a full four-part definition for "cancellation rate" for QuickBite for the month of October 2026.

Success: The definition has a numerator (for example cancelled orders), a denominator (for example all orders placed), a population (which cities or order types), and a named time window; no part is left as "etc."

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: a defined metric tells us where we are. Now we say where we want to be, by when, and then test whether the KPI itself is any good."

---

## SEGMENT 5 — Setting a KPI Target and Checking a KPI `(18 min)`

**Hook-in** `(30 sec)`

"We defined repeat order rate as 41.7% for October. A manager now says 'let us improve it'. Improve to what, and by when? A KPI with no number and no date is a wish."

**Concept** `(4 min)`

Analogy: A runner who says "I want to get faster" will never know if they succeeded. A runner who says "10 km in under 55 minutes by 30 November" knows exactly what to train for and when to check.

**A KPI target states the metric, a number, and a date; and a good KPI passes three checks: it is measurable (defined so anyone can calculate it), attributable (the team can influence it), and timely (available often enough to act on).**

Why it matters: A target gives the team a shared finish line, and the three checks stop teams from steering by numbers they cannot calculate, cannot influence, or only see too late.

**Implementation / Demonstration** `(9 min)`

Part A, set a target. Start from the baseline and use a simple structure.

| Piece | QuickBite example |
|---|---|
| Metric | Repeat order rate, defined as in Segment 4 |
| Baseline | 41.7% in October 2026 |
| Target number | 50% |
| Date | Measured over March 2027, reported by 7 April 2027 |
| Full target | "Raise repeat order rate from 41.7% to 50% in March 2027." |

Sense-check the size of the target with arithmetic. Imagine 12,000 customers in a month instead of 12. At 41.7% that is 5,000 repeat customers; at 50% it is 6,000. So the target means 1,000 more repeat customers each month. If each makes just one extra order at the ₹430 average order value from Session 1.1, that is 1,000 × 430 = ₹4,30,000 extra order value per month. Say: "A target should be big enough to matter and small enough to be believable. Eight points in five months is a stretch, not a fantasy."

Weak versus strong target:

| Weak | Why weak | Strong |
|---|---|---|
| "Improve repeat orders" | No number, no date | "Raise repeat order rate from 41.7% to 50% in March 2027" |
| "Be number one in Pune" | Not defined, no number | "Reach 25% of Pune delivered orders by 31 March 2027, using the market-share definition in the metrics sheet" |

Part B, check a KPI. Apply the three checks to five proposed KPIs.

| Proposed KPI | Measurable? | Attributable? | Timely? | Verdict |
|---|---|---|---|---|
| Repeat order rate (defined, monthly) | Yes | Yes, retention team runs offers and reminders | Yes, monthly | Good KPI |
| "Customer happiness" | No, no definition or formula | Unclear | Unclear | Fails: not measurable until defined |
| India's GDP growth, for the Pune retention team | Yes | No, the team cannot influence it | Quarterly | Fails: not attributable |
| Annual customer survey score, to steer weekly offers | Yes | Partly | No, once a year | Fails: not timely |
| Share of orders delivered on time, within 5-minute grace (80% in our data) | Yes | Yes, operations team | Yes, daily | Good KPI for a delivery-reliability objective |

Expected:
```
Target sentence: metric + number + date, e.g. 41.7% -> 50% in March 2027
Size check: +1,000 repeat customers per 12,000, about Rs 4,30,000 extra order value per month
KPIs 1 and 5 pass all three checks; 2, 3, and 4 each fail at least one
```

Say: "Run the three checks out loud on any KPI someone proposes. If one fails, either fix the definition, change the team that owns it, or choose a faster signal."

**Key point**

**A KPI target is a metric, a number, and a date, and a good KPI is measurable, attributable, and timely.**

**Room check** `(30 sec)`

> **Ask:** "Target: 'Increase customer satisfaction.' What two things are missing?"
>
> **Answer:** A number and a date (and the metric itself is undefined, so it also fails the measurable check).

**Student try** `(3 min)`

Take the cancellation rate from Segment 4. Write a KPI target for it using a baseline of 6% and your own number and date. Then test the KPI against the three checks.

Success: The target sentence contains the metric, a number lower than 6%, and a specific date; each of measurable, attributable, and timely has a Yes or No with a reason.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Starting with the data instead of the question

**Wrong:** "Let us pull all October data and see what we find."

**Right:** "We want to know whether new customers order again. What data answers that?"

**Why it matters:** Without a question, the analysis wanders and the result does not support a decision.

### Mistake 2: Calling every number a KPI

**Wrong:** A dashboard with 30 "KPIs": app opens, downloads, page views, orders, repeat rate, and so on.

**Right:** One or two KPIs per objective, with other numbers labelled as supporting metrics.

**Why it matters:** When everything is key, nothing is, and the team cannot tell what to act on.

### Mistake 3: A metric with no written definition

**Wrong:** "On-time rate is 80%." (Was that actual at or below promised, or with a 5-minute grace?)

**Right:** "On-time rate: orders with actual minutes less than or equal to promised plus 5, divided by all delivered orders, for 12 November 2026. Result 80%."

**Why it matters:** The same 10 orders gave 70% under one definition and 80% under the other.

### Mistake 4: A target with no number or no date

**Wrong:** "Improve repeat rate this year."

**Right:** "Raise repeat order rate from 41.7% to 50% in March 2027."

**Why it matters:** You cannot tell success from failure without a number, and no one knows when to check without a date.

### Mistake 5: Choosing a KPI the team cannot influence or sees too late

**Wrong:** Giving the support team a yearly profit figure as their only KPI.

**Right:** Giving the support team first-response time, reviewed weekly.

**Why it matters:** A KPI the team cannot move or see in time cannot guide daily decisions.

**Live room check (Mistake 6, delivered as a question):**

> **Ask:** "Two analysts report repeat order rate for October: one says 41.7% and the other says 46.2%. Without looking at the code or the spreadsheet, what are the first two things you ask?"
>
> **Answer:** Ask for each definition (numerator, denominator, population, time window) and ask whether duplicates were removed. In our example the 46.2% came from counting C07 twice.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Describe the stages of an analytics workflow from business question to communicated insight | Ask, collect, clean, analyse, communicate; skipping clean turned 41.7% into 46.2%. |
| Rewrite a vague business request as a question the data can answer | Name a measure, a group, a comparison, and a period. |
| Classify a measure as a metric or a KPI by whether it tracks a stated business objective | Every KPI is a metric; it becomes a KPI only when tied to a stated objective. |
| Write a metric definition stating numerator, denominator, population and time window | Four written parts; change any one and the number changes. |
| Write a KPI target stating the metric, a number and a date | "Raise repeat order rate from 41.7% to 50% in March 2027." |
| Evaluate a proposed KPI against being measurable, attributable and timely | Three Yes or No checks; one No means fix or replace the KPI. |

**Recap quiz** `(5 min, cold-call or poll; answers in the Appendix)`

1. List the five stages of the analytics workflow in order.
2. At which stage do you remove duplicate rows?
3. Name the four parts of a data question.
4. "Customers are unhappy" is vague. Name one thing you would add to make it a question.
5. A team tracks 20 numbers. Which of them are KPIs?
6. Can the same number be a KPI for one objective and a metric for another? Give an example.
7. Name the four parts of a metric definition.
8. In our data, Pune customers' repeat rate is 4 of 6. What is it as a percentage?
9. What three things must a KPI target contain?
10. Name the three checks for a good KPI.

**Path forward:**
Problem Framing and Metric Trees: You can now write a precise question, metric, and KPI target. Next session we go one level up and learn to frame a messy business problem and break a big KPI, such as repeat order rate, into the smaller metrics that drive it, in a metric tree.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- This session is all reasoning, so keep students writing. Short individual writing followed by a cold call works better than open discussion in a virtual room.
- Do the numbers aloud once: 5 / 12 = 41.7%, 4 / 6 = 66.7%, 1 / 6 = 16.7%, 7 / 10 = 70%, 8 / 10 = 80%. Everyone should be able to repeat them.
- Sample sizes (12 customers, 10 orders) are for teaching. Say so each time you show a percentage, so nobody quotes 16.7% as a real Delhi finding.
- Students from non-retail backgrounds may find food delivery unfamiliar. Offer to translate: repeat rate is "returning clients" in a service business, on-time rate is "delivered by the promised date" in logistics.
- Do not introduce spreadsheet formulas yet; spreadsheets start in session 3.1. Metric trees come in session 2.1, so do not teach drill-down trees here beyond the single mention in the Path forward.

### Materials Checklist

- [ ] Table A (12 customers) and Table B (10 deliveries) ready on screen
- [ ] Segment 1 workflow diagram rendered, or the five stages ready to type in chat
- [ ] Segment 3 classification table with the Metric or KPI column hidden until reveal
- [ ] Segment 4 definition tables ready to show one at a time
- [ ] A calculator for percentages
- [ ] Paper or a notes app for each student
- [ ] Chat window open for cold-call answers

### Timing Contingencies

- Running short: In Segment 2, skip the fourth request row. In Segment 4, skip Part C (on-time definitions) and keep Parts A and B. In Segment 5, cut the weak-versus-strong target table.
- Running ahead: Ask students to propose a second KPI for the repeat-rate objective and run the three checks live. Or have them write the on-time rate definition for a service they know.

### Answer Key

- S1 Room check: Stage 3, Clean. Raw rows 13, clean rows 12.
- S1 Student try: Any five-line workflow that ends with an action.
- S2 Numbers: Delhi 1 / 6 = 16.7%; Pune 4 / 6 = 66.7%; on time 7 / 10 = 70%; new 1 / 5 = 20%; existing 4 / 7 = 57.1%.
- S2 Student try (sample): "In November 2026, what share of orders placed between 11 pm and 5 am were delivered within the promised time, compared with orders placed between 11 am and 5 pm?"
- S3 Room check: KPI, because the objective decides.
- S3 Student try: A KPI must be tied to the objective sentence by a reason.
- S4 Room check: Population.
- S4 Student try (sample): Numerator, orders cancelled before delivery; denominator, all orders placed; population, Pune and Delhi app orders excluding test accounts; window, 1 to 31 October 2026.
- S5 Size check: 12,000 × 41.67% = 5,000; 12,000 × 50% = 6,000; difference 1,000; 1,000 × ₹430 = ₹4,30,000.
- S5 Room check: A number and a date.
- S5 Student try (sample): "Reduce cancellation rate from 6% to 4% in March 2027." Measurable yes, attributable yes (operations and restaurant partners), timely yes (daily).
- Recap quiz answers:
  1. Ask, collect, clean, analyse, communicate.
  2. Clean (stage 3).
  3. Measure, group, comparison, period.
  4. Any of: which measure (for example complaints per 100 orders), which group, compared with what, over which period.
  5. Only the ones tied to a stated business objective; others are supporting metrics.
  6. Yes. On-time rate is a KPI for a reliability objective and a plain metric for a repeat-customer objective.
  7. Numerator, denominator, population, time window.
  8. 66.7%.
  9. The metric, a number, and a date.
  10. Measurable, attributable, timely.

### Glossary

- **Analytics workflow:** The sequence of ask, collect, clean, analyse, communicate.
- **Data question:** A question that names a measure, a group, a comparison, and a period.
- **Metric:** A quantified measure of something in the business.
- **KPI (key performance indicator):** A metric that tracks progress toward a stated business objective.
- **Numerator:** The count or amount on the top of a ratio.
- **Denominator:** The count or amount a ratio is divided by.
- **Population:** Who or what is included in, or excluded from, a metric.
- **Time window:** The date range a metric covers.
- **Baseline:** The current value from which a target is set.
- **KPI target:** A metric, a number, and a date.
- **Measurable, attributable, timely:** The three checks of a good KPI.
- **Repeat order rate:** Customers with 2 or more orders divided by customers with at least 1 order, in a window.
