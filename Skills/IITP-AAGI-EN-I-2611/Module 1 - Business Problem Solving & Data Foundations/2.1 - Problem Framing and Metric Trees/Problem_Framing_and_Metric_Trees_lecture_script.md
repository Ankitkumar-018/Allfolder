# Instructor Reference: Session 2.1 — Problem Framing and Metric Trees

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Conceptual | Tools: ChatGPT (Free plan), Claude (Free plan), Gemini (Free plan) | Prior: Analytics Workflow with Metrics and KPIs | Next: Your Analysis Workflow with ChatGPT or Claude | Visual load: Medium | Room: Virtual (screen share)

**Goal:** Get students to turn a vague stakeholder request into a decision, a request type, a written problem statement, and a metric tree whose driver changes they can compute.

**Student profile:** Working professional with no coding yet, who knows what a KPI is from Session 1.2 but usually starts work the moment a request arrives.

**Key outcome:** By the end, every student can take one request, write its decision and problem statement, draw a three-level metric tree for the KPI, and state the rupee effect of a change in one driver.

| Block | Minutes |
|---|---|
| Segment 1 — The decision behind the request | 18 |
| Segment 2 — Descriptive, diagnostic, predictive, or prescriptive | 18 |
| Break 1 | 5 |
| Segment 3 — The problem statement: scope, exclusions, deliverable | 18 |
| Segment 4 — The metric tree, and asking an AI tool to check it | 18 |
| Break 2 | 5 |
| Segment 5 — The effect of one driver change | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** One running case for the whole session. Say it once and reuse it.

> **Case: QuickPlate.** QuickPlate is a food and grocery delivery app. The Pune city manager, Neha, is your stakeholder. In October, Pune had 40,000 active customers, who placed 2.5 orders each on average (100,000 orders). The average order value (AOV) was ₹400, so Pune GMV (Gross Merchandise Value, the total value of orders before discounts) was ₹4,00,00,000 (₹4 crore). QuickPlate keeps 20% of GMV as net revenue, which is ₹80,00,000. In September, Pune had 42,000 active customers at 2.5 orders each (105,000 orders).

**Materials:** a blank slide or whiteboard in the screen share, and one free AI chat tab (ChatGPT, Claude, or Gemini) for Segment 4.

---

## SEGMENT 1 — The Decision Behind the Request `(18 min)`

> Instructor note: Session 1.2 introduced metrics, KPIs, and the analytics workflow. Name it in one line and do not reteach. Today we work on the very first step of that workflow, which is understanding what is really being asked.

**Hook-in** `(30 sec)`

"In 1.2 you learned what a KPI is. But nobody walks up to you and says 'please compute a KPI'. They say, 'Can you send me a report on discounts?' Today we learn what to do in the first five minutes after that sentence."

**Concept** `(4 min)`

Analogy: A patient walks into a clinic and says, "Give me a blood test." A good doctor does not just draw blood. She asks, "What is worrying you? What will you do with the result?" The test is only useful if it helps one decision: treat, wait, or refer. An analysis request is the same. The words in the request are the test; the decision is the worry behind it.

**A business decision is a choice between two or more actions that a named person must make by a certain date, and the analysis exists only to make that choice better informed.**

Why it matters: An analysis with no decision behind it becomes a report nobody reads, and an analysis aimed at the wrong decision answers a question nobody asked.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Request: report on discounts"] --> B["Decision: renew the Rs 50 coupon or not"]
    B --> C["Question: do coupons bring orders we would not get anyway"]
    C --> D["Analysis and deliverable"]
```

> **Say while pointing:** "Most people start at the right-hand box and run. We start at the left, walk to the decision box in the middle, and only then decide what analysis to do."

**Implementation / Demonstration** `(8 min)`

Worked example with real numbers. Walk it live.

Neha messages: "Can you send me a report on discount usage in Pune?" Ask three questions aloud and write the answers on screen.

| Question to ask | Neha's answer |
|---|---|
| What will you decide with this? | Whether to renew the ₹50 coupon for November. |
| Who decides, and by when? | Neha, by the 25th. |
| What are the options? | Renew as is, or stop it. |

Now the decision is clear, so the analysis becomes clear. In October, 18,000 of the 100,000 Pune orders used the ₹50 coupon.

- Cost of the coupon: 18,000 orders × ₹50 = ₹9,00,000.
- QuickPlate's net revenue per order: 20% of ₹400 = ₹80.
- The coupon pays for itself only if the extra orders it brings earn at least ₹9,00,000 in net revenue. So the break-even number of extra orders is ₹9,00,000 ÷ ₹80 = 11,250 orders.
- Out of 18,000 coupon orders, 11,250 is 62.5%. So the real analysis question is: "Would at least 62.5% of the coupon orders have been lost without the coupon?"

Expected:
```
Coupon cost            = 18,000 x 50   = Rs 9,00,000
Net revenue per order  = 0.20 x 400    = Rs 80
Break-even extra orders= 9,00,000 / 80 = 11,250
Share of coupon orders = 11,250/18,000 = 62.5%
```

Say: "Look at what happened. 'A report on discount usage' would have given Neha a count of coupon orders. The decision turned it into a break-even test with a number to beat. Same data, far more useful. Notice also that we did not open any data tool. Framing needs a conversation, not a spreadsheet."

Also worth knowing: if the stakeholder cannot name a decision, ask "What would you do differently if the answer were high versus low?" If the answer is "nothing", the request may not be worth doing.

**Key point**

**Before any analysis, find the decision, the decision-maker, the options, and the date.**

**Room check** `(30 sec)`

> **Ask:** "A manager says 'Send me delivery-time data for Mumbai.' What is the first thing you should ask?"
>
> **Answer:** "What decision will this help you make, and by when?" (Not "Which date range?", which is a detail question.)

**Student try** `(3 min)`

Pick this request: "Give me an overview of our repeat customers." Write the three questions you would ask the stakeholder, and invent one plausible decision behind it (for example, whether to launch a loyalty offer).

Success: Your answer has at least one question about the decision, one about who decides or when, and a named decision with two options.

---

## SEGMENT 2 — Descriptive, Diagnostic, Predictive, or Prescriptive `(18 min)`

**Hook-in** `(30 sec)`

"Neha's decision about the coupon needs a certain kind of analysis. Not all questions are the same kind, and mixing them up is how people spend a week answering the wrong one."

**Concept** `(4 min)`

Analogy: Think of a cricket commentary box. One person reads the scorecard: "India are 180 for 3." Another explains: "They lost wickets because the ball swung in the first six overs." A third forecasts: "At this rate they finish at 310." The coach then decides: "Send the left-hander at number four." Four people, four different jobs, all talking about the same match.

**Descriptive analysis says what happened, diagnostic says why it happened, predictive says what is likely to happen, and prescriptive says what action to take.**

Why it matters: Each type needs different data, different effort, and gives a different kind of answer; classifying the request first tells you how hard the job is and what to promise.

**Implementation / Demonstration** `(8 min)`

First show the reference table.

| Type | Question word | Typical Pune example | What you hand back |
|---|---|---|---|
| Descriptive | What happened? | Pune did 100,000 orders in October. | Numbers, tables, charts |
| Diagnostic | Why did it happen? | Orders fell from 105,000 to 100,000 because active customers fell from 42,000 to 40,000. | A cause with evidence |
| Predictive | What will happen? | December orders are likely to be around 110,000. | A forecast with a range |
| Prescriptive | What should we do? | Renew the coupon only for customers who ordered fewer than 2 times last month. | A recommended action |

Now classify live. Read each request, let students answer in chat, then reveal.

| # | Request | Type |
|---|---|---|
| 1 | "How many orders did Pune do last week?" | Descriptive |
| 2 | "Why did Pune orders fall 4.8% from September to October?" | Diagnostic |
| 3 | "How many orders will Pune do in December?" | Predictive |
| 4 | "Should we renew the ₹50 coupon, and for which customers?" | Prescriptive |
| 5 | "What share of Pune orders came from repeat customers?" | Descriptive |
| 6 | "Which delivery-time band is linked to the most complaints, and why?" | Diagnostic |

Check the arithmetic in request 2: (105,000 − 100,000) ÷ 105,000 = 4.76%, which rounds to 4.8%.

Expected:
```
Descriptive : #1, #5
Diagnostic  : #2, #6
Predictive  : #3
Prescriptive: #4
Fall in orders = (105,000 - 100,000) / 105,000 = 4.76%
```

Say: "Two traps. First, words like 'report' and 'overview' hide the type, so rewrite them as a question. Second, one stakeholder request often holds several types stacked. Neha's coupon decision is prescriptive at the top, but to answer it we first need descriptive (how many coupon orders) and diagnostic (do they bring extra orders). A prescriptive answer stands on the other three. In this course, for most of Module 1 you will deliver descriptive and diagnostic work; predictive and prescriptive come with more tools later."

Also worth knowing: Many teams also call descriptive "reporting" and diagnostic "root-cause analysis".

**Key point**

**Rewrite the request as a question, then match the question word to a type: what, why, what next, or what should we do.**

**Room check** `(30 sec)`

> **Ask:** "'Which Pune customers are likely to stop ordering next month?' Which type is it?"
>
> **Answer:** Predictive, because it asks what is likely to happen. (Choosing what to do about them would then be prescriptive.)

**Student try** `(3 min)`

Write one request of each of the four types for a business you know (retail, SaaS, or delivery). Then swap with your neighbour in chat and name the type of the other person's four.

Success: All four of your requests are classified the same way by your neighbour, or you can explain the difference.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: we have a decision and a type of question. Now we write both down in a form Neha can sign off, so we never discover in week two that we built the wrong thing."

---

## SEGMENT 3 — The Problem Statement: Scope, Exclusions, and Deliverable `(18 min)`

**Hook-in** `(30 sec)`

"Before the break we found Neha's decision and called it prescriptive. If we nod and start working, she will say in week two, 'I meant all cities' or 'I wanted a slide, not a spreadsheet'. A problem statement prevents that."

**Concept** `(4 min)`

Analogy: Before a builder starts work, the owner and builder agree on a work order: which rooms, which rooms are not included, and what will be handed over on the day. If the work order is missing, the owner expects the balcony tiled too. The problem statement is the work order for an analysis.

**A problem statement is a short written agreement that names the decision, the scope (what is included), the exclusions (what is deliberately left out), and the deliverable (what will be handed over, to whom, and by when).**

Why it matters: Most rework in analysis comes from silent assumptions about scope and format, and a written statement makes them visible in two minutes.

**Implementation / Demonstration** `(8 min)`

Show a weak statement first.

Weak: "Analyse discount usage in Pune."

Ask: what is missing? Let students name the gaps (no decision, no dates, no exclusions, no deliverable).

Now the strong version, built from Segment 1.

| Part | Content |
|---|---|
| Decision | Whether to renew the ₹50 coupon in Pune for November. Decision-maker: Neha, by the 25th. |
| Scope | Pune only. Orders placed 1 September to 31 October. All categories, meals and groceries. Compare orders with a coupon against orders without one. |
| Exclusions | Other cities. Corporate bulk orders. Orders that were refunded. Any forecast for December (that is a separate request). |
| Deliverable | One slide with a coupon versus non-coupon comparison table and a one-line recommendation, sent to Neha by the 22nd. |

Then read the exclusions row aloud and explain why it matters with a separate, hypothetical month (not the October case). Suppose a month had 100,000 orders, of which 3,000 were corporate bulk orders with an AOV of ₹1,200, while the other 97,000 averaged ₹400.

- Average with corporate orders mixed in: (97,000 × ₹400 + 3,000 × ₹1,200) ÷ 100,000 = ₹424.
- Average without them: ₹400.

Tell students this is an illustration only; the October QuickPlate figures stay as in the Setup block.

Expected:
```
Mixed average = (97,000 x 400 + 3,000 x 1,200) / 100,000
              = (3,88,00,000 + 36,00,000) / 100,000
              = 4,24,00,000 / 100,000 = Rs 424
Without corporate orders = Rs 400
```

Say: "A ₹24 swing in the average from three percent of orders. That is why exclusions are written down: they change the numbers. Also notice the deliverable line is specific: one slide, one table, one line of advice, a date. If Neha reads it and says 'yes', you have a contract."

Also worth knowing: Add an assumptions line when you must guess, for example "Assuming 'active customer' means at least one order in the month."

**Key point**

**A problem statement has four parts: decision, scope, exclusions, deliverable, and it is written before the analysis starts.**

**Room check** `(30 sec)`

> **Ask:** "Neha asks for 'the Pune coupon analysis'. You have written the scope. What two other things must the statement name?"
>
> **Answer:** The exclusions (what is left out) and the deliverable (what is handed over, to whom, by when). The decision should also be named.

**Student try** `(3 min)`

Write a four-line problem statement for this request: "Look into why our grocery category is slow in Delhi." Use the headings Decision, Scope, Exclusions, Deliverable. Invent sensible details.

Success: Each of the four headings has a specific line, and the deliverable names a format and a date.

---

## SEGMENT 4 — The Metric Tree, and Asking an AI Tool to Check It `(18 min)`

**Hook-in** `(30 sec)`

"Our statement says the KPI is Pune GMV. If GMV is ₹4 crore this month, which lever do we pull to make it ₹4.4 crore? A KPI alone cannot tell you. A metric tree can."

**Concept** `(4 min)`

Analogy: Think of a tree of a family business: the grandfather's total income splits into each son's income, and each son's income splits into shop sales and rent. To raise the total, you go down to the branch where change is easiest. A metric tree splits one big KPI into the smaller numbers that produce it.

**A metric tree is a diagram that breaks a top-line KPI into its drivers, level by level, where each level combines (usually by multiplying or adding) to give the level above.**

Why it matters: The tree turns "grow GMV" into specific levers such as customers, frequency, and basket size, and shows which team owns each lever.

Rules of a good tree, say them in one breath: each branch must combine to the parent using a clear operation; branches should not overlap; and together they should cover the parent completely.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TD
    A["Pune GMV = Rs 4,00,00,000"] --> B["Active customers = 40,000"]
    A --> C["Orders per active customer = 2.5"]
    A --> D["Average order value = Rs 400"]
    D --> E["Items per order = 3.2"]
    D --> F["Average price per item = Rs 125"]
```

> **Say while pointing:** "The top box multiplies the three boxes on the second row. The right-hand box splits one more level into items per order and price per item, so the tree has three levels."

**Implementation / Demonstration** `(8 min)`

Part A, build and verify the tree (4 min).

| Level | Metric | Value | Operation |
|---|---|---|---|
| 1 | GMV | ₹4,00,00,000 | Customers × Orders per customer × AOV |
| 2 | Active customers | 40,000 | Input |
| 2 | Orders per active customer | 2.5 | Input |
| 2 | Average order value (AOV) | ₹400 | Items per order × Price per item |
| 3 | Items per order | 3.2 | Input |
| 3 | Average price per item | ₹125 | Input |

Check the arithmetic live: 3.2 × ₹125 = ₹400; 40,000 × 2.5 = 100,000 orders; 100,000 × ₹400 = ₹4,00,00,000.

Part B, ask an AI tool to check the tree (4 min). Open ChatGPT, Claude, or Gemini on the free plan in the shared screen and paste this exact prompt.

```
I am a business analyst at a food and grocery delivery company. Below is a metric tree for monthly GMV (total order value before discounts) in one city. Please check it.

Tree:
GMV = Active customers x Orders per active customer x Average order value (AOV)
AOV = Items per order x Average price per item
Values: Active customers 40,000; Orders per active customer 2.5; Items per order 3.2; Average price per item Rs 125; GMV Rs 4,00,00,000.

Do three things:
1. Say whether each level is a correct breakdown of the level above.
2. List any driver that overlaps with another or is missing.
3. Re-do the arithmetic and tell me if the values are consistent.
Reply as a numbered list. If you find no problem in a point, say "No problem found".
```

Expected (instructor note: this is a description of what to check, not model output. AI responses vary each time, and you must never read out a response as if it were fixed):

- A good answer confirms that GMV is a product of three drivers, and that AOV is items times price.
- It should re-compute 3.2 × 125 = 400 and 100,000 × 400 = 40,000,000 (₹4 crore) and find the values consistent.
- It may suggest extra ideas, such as splitting customers into new and repeat, or defining "active". Treat these as suggestions to judge, not corrections.
- Always do the arithmetic yourself first. If the AI says the numbers are inconsistent, check which of you is right.

Say: "The AI is a second pair of eyes, not the owner of the tree. It is good at spotting a plus sign where a multiply belongs, or two branches that overlap. It is not responsible for whether the business meaning is right. You are."

**Key point**

**A metric tree splits a KPI into drivers that combine exactly to the parent, and an AI tool can review it but you verify the arithmetic.**

**Room check** `(30 sec)`

> **Ask:** "A tree says: GMV = Orders + Average order value. What is wrong?"
>
> **Answer:** The operation. GMV is Orders × AOV, not a sum, because adding a count to a rupee amount is meaningless.

**Student try** `(3 min)`

Draw a two-level tree for QuickPlate's Pune net revenue, which is GMV times the take rate. Then paste your tree into an AI tool using a prompt like the one above and read what it says.

Success: Your tree shows Net revenue = GMV × Take rate (20%) = ₹80,00,000, and you can point to one comment from the AI that you accept or reject with a reason.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the tree is not just a picture. You can ask 'if this one driver moves by this much, what happens at the top?' and answer in numbers within a minute."

---

## SEGMENT 5 — The Effect of One Driver Change `(18 min)`

**Hook-in** `(30 sec)`

"Neha asks, 'If we push basket size up by ₹20, how much does GMV move?' With the tree on the screen, you can answer without any data file."

**Concept** `(4 min)`

Analogy: A cook knows a recipe by heart: 4 cups flour, 2 cups sugar. If asked, "What happens if I add one more cup of flour?" he can tell the change without baking, because he knows how the parts combine. A tree is a recipe for the KPI, and a driver change is one ingredient changed while the rest stays the same.

**To find the effect of a driver change, change only that driver in the tree, recompute the top-line metric, and compare it with the original as a rupee difference and as a percentage.**

Why it matters: This lets you rank levers by impact before anyone spends money on them.

**Implementation / Demonstration** `(8 min)`

Start from GMV = 40,000 × 2.5 × ₹400 = ₹4,00,00,000, net revenue ₹80,00,000. Change one driver at a time and keep the rest fixed.

| Change (one driver only) | New GMV | Change in GMV | % change | New net revenue |
|---|---|---|---|---|
| AOV rises by ₹20 (₹400 to ₹420) | ₹4,20,00,000 | +₹20,00,000 | +5.0% | ₹84,00,000 |
| Orders per customer 2.5 to 2.6 | ₹4,16,00,000 | +₹16,00,000 | +4.0% | ₹83,20,000 |
| Active customers fall 5% (40,000 to 38,000) | ₹3,80,00,000 | −₹20,00,000 | −5.0% | ₹76,00,000 |
| Items per order 3.2 to 3.0 (AOV becomes ₹375) | ₹3,75,00,000 | −₹25,00,000 | −6.25% | ₹75,00,000 |
| Take rate 20% to 18% (GMV unchanged) | ₹4,00,00,000 | ₹0 | 0% | ₹72,00,000 |

Walk two rows in detail.

- Row 1: 40,000 × 2.5 × 420 = 100,000 × 420 = ₹4,20,00,000. Change = 4,20,00,000 − 4,00,00,000 = ₹20,00,000. Percent = 20,00,000 ÷ 4,00,00,000 = 5%.
- Row 4: the change flows through two levels. Items per order falls from 3.2 to 3.0, so AOV = 3.0 × 125 = ₹375. Then GMV = 100,000 × 375 = ₹3,75,00,000, which is a 6.25% fall.

Then show two lessons.

1. In a product tree, a 1% change in any one driver changes the top by 1%. The lever with the larger percentage room to move wins. Moving AOV by 5% (₹20) gives the same GMV gain as moving customers by 5% (2,000 people).
2. When two drivers change together, multiply the factors. Suppose customers rise 5% and orders per customer fall 2%: 1.05 × 0.98 = 1.029, so GMV rises about 2.9%, to ₹4,11,60,000 (not +3%, and not +7%).

Expected:
```
New GMV = 40,000 x 2.5 x 420 = Rs 4,20,00,000  (+5.0%)
Both change: 42,000 x 2.45 x 400 = Rs 4,11,60,000  (+2.9%)
Net revenue at 20% take rate = Rs 82,32,000
```

Say: "A caution: the tree assumes the other drivers stay put. In real life, giving a coupon to lift orders per customer may lower the average order value. The tree gives the arithmetic of the change; whether the other drivers really stay still is a business question you must raise."

Also worth knowing: for additive trees, such as GMV = Meals GMV + Groceries GMV + Snacks GMV, a change in one branch changes the total by exactly that rupee amount.

**Key point**

**Change one driver, recompute the top, and state the effect in both rupees and percent, while saying that the other drivers are assumed to stay fixed.**

**Room check** `(30 sec)`

> **Ask:** "Active customers rise from 40,000 to 44,000, everything else fixed. What is the new GMV?"
>
> **Answer:** 44,000 × 2.5 × 400 = ₹4,40,00,000, which is up ₹40,00,000 or 10%.

**Student try** `(3 min)`

Average price per item rises by ₹10 (from ₹125 to ₹135) with items per order fixed at 3.2. Compute the new AOV, the new GMV, and the change in GMV.

Success: AOV = 3.2 × 135 = ₹432; GMV = 100,000 × 432 = ₹4,32,00,000; change = +₹32,00,000 (+8.0%).

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Starting the analysis before knowing the decision

**Wrong:**
Neha says "report on discounts", and you spend two days counting coupon orders by day.

**Right:**
Ask what she will decide, then compute the break-even of 11,250 extra orders against 18,000 coupon orders.

**Why it matters:** A report with no decision behind it gets read once and ignored.

### Mistake 2: Mislabelling the type of request

**Wrong:**
Treating "Why did orders fall?" as descriptive and returning a table of daily orders.

**Right:**
Recognise it as diagnostic and return a cause: customers fell from 42,000 to 40,000 while orders per customer stayed at 2.5.

**Why it matters:** A table of what happened does not tell the manager why, and the "why" is what she asked for.

### Mistake 3: A problem statement with no exclusions

**Wrong:**
"Scope: Pune orders in October."

**Right:**
"Scope: Pune, 1 Sep to 31 Oct. Exclusions: corporate bulk orders, refunded orders, other cities."

**Why it matters:** In our example, leaving corporate orders in moved the average from ₹400 to ₹424.

### Mistake 4: Branches that overlap or the wrong operation

**Wrong:**
GMV = Orders + AOV, or a tree with both "total customers" and "new customers" as separate sibling drivers.

**Right:**
GMV = Active customers × Orders per customer × AOV, with new and repeat customers shown only as a split of active customers.

**Why it matters:** Overlapping branches double-count, and a wrong operation gives a top-line figure that cannot be reproduced.

### Mistake 5: Trusting the AI check without doing the arithmetic

**Wrong:**
Pasting a tree into a chat tool and accepting "this looks correct" or "your total should be ₹3.9 crore" without checking.

**Right:**
Recompute 40,000 × 2.5 × 400 yourself and treat the AI's comments as suggestions.

**Why it matters:** AI tools can make arithmetic or logic slips and sound confident, and you own the number you present.

**Live room check:**

> **Ask:** "A tree shows GMV = Customers × Orders per customer × AOV. Someone adds a fourth branch called 'Number of orders'. What is wrong?"
>
> **Answer:** It overlaps. Orders is already Customers × Orders per customer, so it would be counted twice.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Describe the decision a stakeholder must make and the analysis it needs | Ask what will be decided, by whom, between which options, and by when; the decision shapes the analysis (the coupon became a break-even of 11,250 extra orders). |
| Classify a business request as descriptive, diagnostic, predictive or prescriptive | Rewrite the request as a question: what happened, why, what next, or what should we do. |
| Write a problem statement naming the scope, the exclusions and the deliverable | Four parts, decision, scope, exclusions, deliverable, written down before work starts. |
| Construct a metric tree decomposing a top-line KPI into its drivers | Split GMV into customers × orders per customer × AOV, then AOV into items × price; branches must not overlap and must combine exactly. |
| Compute the effect on a top-line metric of a stated change in one driver | Change one driver, recompute the top, report rupees and percent; combine two changes by multiplying the factors. |

Quick fire (2 min, cold-call): "What are the four types of analysis? What are the four parts of a problem statement? If AOV rises from ₹400 to ₹440, by what percent does GMV move? Who owns the arithmetic, you or the AI?"

Recap quiz (3 min): Read questions 1 to 5 from the appendix aloud and take answers in chat. Share the full 10-question list as a take-home.

**Path forward:**
Your Analysis Workflow with ChatGPT or Claude — Today you framed a request on paper. Next session, you will learn where an AI chat tool helps at each stage of an analysis, set up standing instructions for your own assistant, and prompt it with a CSV to get a summary table in the exact layout you need.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- All figures are for the fictional QuickPlate case. They were computed and cross-checked; do not change one number without re-running the chain (customers × orders × AOV).
- The AI check in Segment 4 will give a different answer each time. Never present a response as "the correct output". Teach students to check what it says against their own arithmetic.
- Students often try to open a spreadsheet in Segment 1. Gently redirect: the aim is to find the decision, which needs a conversation.
- Use free-plan tools only. If a tool is slow or rate-limited, switch to one of the other two.
- Privacy line to say once: do not paste real customer data or confidential company figures into a free AI tool; the numbers today are invented.
- Virtual room: keep chat open for the classification exercise in Segment 2 and ask for answers all at once ("type your answer, press Enter on my count of three").

### Materials Checklist

- [ ] Screen share ready with a blank slide or whiteboard
- [ ] QuickPlate case card (Setup block) visible to students
- [ ] One free AI chat tab open and logged in (ChatGPT, Claude, or Gemini)
- [ ] The Segment 4 prompt copied into a notes file for quick pasting
- [ ] A calculator or spreadsheet cell open for live arithmetic
- [ ] Take-home quiz (10 questions below) ready to share in chat

### Timing Contingencies

- Running short: In Segment 2, classify only requests 1 to 4. In Segment 5, show only the AOV and customers rows and skip the two-driver combination.
- Running ahead: Add a sequential attribution: September GMV was 42,000 × 2.6 × ₹390 = ₹4,25,88,000, October is ₹4,00,00,000, a fall of ₹25,88,000. Customers explain −₹20,28,000, orders per customer −₹15,60,000, and AOV +₹10,00,000, which together equal −₹25,88,000. Ask students which driver to investigate first. Note: this September profile differs from the main case in which Sept orders per customer is 2.5, so state clearly that it is a new example.

### Answer Key

- S1 Student try: Questions might be "What will you do with the repeat-customer view?", "Who decides and by when?", "What are the options?". Decision example: launch a loyalty offer for customers with 3 or more orders, or not.
- S2 Student try: Examples: descriptive "How many Pune orders last week?"; diagnostic "Why did Delhi grocery orders fall?"; predictive "How many grocery orders next month?"; prescriptive "Which cities should get the offer?".
- S3 Student try: Example: Decision: whether to add a grocery promotion in Delhi next month. Scope: Delhi grocery orders, last 8 weeks. Exclusions: other categories, other cities, bulk orders. Deliverable: two slides to the Delhi lead by Friday.
- S4 Student try: Net revenue = GMV (₹4,00,00,000) × take rate (20%) = ₹80,00,000.
- S5 Student try: 3.2 × 135 = 432; 100,000 × 432 = ₹4,32,00,000; change +₹32,00,000, +8.0%.
- S5 Room check: 44,000 × 2.5 × 400 = ₹4,40,00,000.

**Recap quiz answers (10 questions)**

| # | Question | Answer |
|---|---|---|
| 1 | What is a business decision, in one sentence? | A choice between options that a named person must make by a date. |
| 2 | A manager asks for a "sales overview". What do you ask first? | What decision it will help with, and by when. |
| 3 | Classify: "Why did repeat orders drop in Mumbai?" | Diagnostic. |
| 4 | Classify: "How many orders will we get on New Year's Eve?" | Predictive. |
| 5 | Classify: "Which three restaurants should we drop?" | Prescriptive. |
| 6 | Name the four parts of a problem statement. | Decision, scope, exclusions, deliverable. |
| 7 | Why write exclusions? | They change the numbers and prevent silent assumptions (for example corporate orders moved the average from ₹400 to ₹424). |
| 8 | GMV = 50,000 customers × 2 orders × ₹300 AOV. What is GMV? | ₹3,00,00,000. |
| 9 | In question 8, AOV rises to ₹330. What is the percent change in GMV? | 10% (₹3,30,00,000). |
| 10 | An AI tool says your tree is correct. What do you do? | Re-check the arithmetic and the logic yourself; the AI is a second opinion. |

### Glossary

- **Decision:** A choice between actions made by a named person by a date.
- **Descriptive analysis:** Says what happened.
- **Diagnostic analysis:** Says why it happened.
- **Predictive analysis:** Says what is likely to happen.
- **Prescriptive analysis:** Says what action to take.
- **Problem statement:** A written agreement of decision, scope, exclusions, and deliverable.
- **Scope:** What the analysis includes.
- **Exclusion:** What the analysis deliberately leaves out.
- **Deliverable:** The thing handed over, with format, receiver, and date.
- **Metric tree:** A diagram breaking a KPI into drivers.
- **Driver:** A smaller metric that feeds into a larger one.
- **GMV:** Gross Merchandise Value, total order value before discounts.
- **AOV:** Average order value, GMV divided by number of orders.
- **Take rate:** The share of GMV that the platform keeps as net revenue.
