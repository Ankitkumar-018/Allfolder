# Instructor Reference: Session 2.2 — Your Analysis Workflow with ChatGPT or Claude

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Tool (AI chat) | Tools: ChatGPT (Free plan), Claude (Free plan), Gemini (Free plan) | Prior: Problem Framing and Metric Trees | Next: Spreadsheet Formulas and Data Cleaning | Visual load: Low | Room: Virtual (screen share)

**Goal:** Get students to use a free AI chat tool inside their analysis workflow: know where it helps, give it standing instructions, ask it for a summary from a CSV, and fix the layout of the table it returns.

**Student profile:** Working professional with no coding yet, who has chatted with an AI tool but types loose, one-line questions and accepts whatever comes back.

**Key outcome:** By the end, every student has a written system prompt, has attached the practice CSV, and has received a summary table with chosen columns and a stated row grain, which they have checked against known totals.

| Block | Minutes |
|---|---|
| Segment 1 — Where AI helps at each stage of an analysis | 18 |
| Segment 2 — Standing instructions for your analysis assistant | 18 |
| Break 1 | 5 |
| Segment 3 — A summary from a CSV in a chat tool | 18 |
| Segment 4 — Prompts that return a table in the layout you need | 18 |
| Break 2 | 5 |
| Segment 5 — The whole workflow, with checks | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Important note for the instructor on AI output:** An AI tool gives a different answer each time, and its wording, layout, and even small numbers can change between runs. This script therefore never promises exact model text. It gives the exact prompt to paste, the correct numbers (computed from the data and verified), and a description of what a good answer must contain. Students check the AI's answer against these known numbers. Never read out an AI response as if it were the fixed "expected output".

**Setup:** Same QuickPlate case as Session 2.1 (a food and grocery delivery app). Save the block below as `orders.csv` on every student's computer. It is invented data: 20 orders from 1 to 10 October 2026. Share it in chat as text so students can copy it into a plain text editor, or into a spreadsheet and export as CSV. If a student's tool will not accept a file, they can paste the text directly into the chat.

```
order_id,order_date,city,category,customer_type,order_value,delivery_mins
1001,2026-10-01,Pune,Meals,New,420,32
1002,2026-10-01,Pune,Groceries,Repeat,610,41
1003,2026-10-02,Mumbai,Meals,Repeat,380,29
1004,2026-10-02,Delhi,Snacks,New,150,24
1005,2026-10-03,Mumbai,Groceries,Repeat,720,45
1006,2026-10-03,Pune,Meals,Repeat,450,35
1007,2026-10-04,Delhi,Meals,Repeat,330,38
1008,2026-10-04,Mumbai,Snacks,New,210,27
1009,2026-10-05,Delhi,Groceries,New,540,52
1010,2026-10-05,Pune,Snacks,Repeat,180,22
1011,2026-10-06,Mumbai,Meals,New,500,31
1012,2026-10-06,Delhi,Meals,Repeat,360,36
1013,2026-10-07,Pune,Groceries,New,680,44
1014,2026-10-07,Mumbai,Groceries,Repeat,790,48
1015,2026-10-08,Delhi,Snacks,Repeat,120,21
1016,2026-10-08,Pune,Meals,New,400,33
1017,2026-10-09,Mumbai,Snacks,Repeat,240,26
1018,2026-10-09,Delhi,Groceries,Repeat,580,50
1019,2026-10-10,Pune,Meals,Repeat,470,34
1020,2026-10-10,Mumbai,Meals,Repeat,410,30
```

Known truths (keep for yourself, students discover them): 20 orders, total ₹8,540, average ₹427.00.

---

## SEGMENT 1 — Where AI Helps at Each Stage of an Analysis `(18 min)`

> Instructor note: In 2.1 students framed a request and built a metric tree, and used an AI tool to check a tree. Name that in one line. Today the AI moves from reviewer to working assistant across the whole workflow.

**Hook-in** `(30 sec)`

"In 2.1 you asked an AI tool to check your metric tree. Today we ask a bigger question: where in the analysis can this tool do real work, and where must it never be left alone?"

**Concept** `(4 min)`

Analogy: Think of a good junior colleague who is fast, well read, and eager but new to your company. You would happily give them first drafts, formatting, and number-crunching on a small file. You would not let them decide the discount policy, and you would double-check any figure before it went to your manager. An AI chat tool is that colleague, available at any hour.

**Generative AI helps most where the work is drafting, restating, or calculating on data you give it, and helps least where the work needs access, judgement about your business, or accountability.**

Why it matters: Knowing the line saves hours on the right tasks and prevents embarrassing errors on the wrong ones.

**Implementation / Demonstration** `(8 min)`

Use these six workflow stages. Say "the analytics workflow from Session 1.2, in the six steps we use today".

| Stage | What happens | Where AI can help |
|---|---|---|
| 1. Frame | Find the decision, write the problem statement | Draft clarifying questions and a first problem statement |
| 2. Get data | Obtain the file or access | Little; people and permissions control this |
| 3. Understand and clean | Check columns, spot odd values | Explain columns, suggest checks, flag odd rows (you verify) |
| 4. Analyse | Compute totals, averages, comparisons | Calculate on a small attached file (you verify) |
| 5. Interpret | Decide what the numbers mean for the business | Suggest explanations; you judge which fit |
| 6. Communicate | Write the summary for the stakeholder | Draft emails, bullets, and slide text |

Now use three labels for any task:

- **A: AI can assist.** Safe to delegate a first draft.
- **B: AI assists, human verifies.** Useful, but numbers or claims must be checked.
- **C: Human only.** Access, privacy, accountability, or the final decision.

Classify these tasks live. Read each, let students vote A, B, or C in chat, then reveal.

| # | Task | Stage | Label | Reason |
|---|---|---|---|---|
| 1 | Draft three clarifying questions for Neha about a coupon request | Frame | A | Wording task, low risk |
| 2 | Get read access to QuickPlate's order database | Get data | C | Needs a person with permission |
| 3 | Explain what each column of orders.csv probably means | Understand | A | Reads from what you attach |
| 4 | Clean 10 lakh rows of orders | Understand and clean | B | Free tools have file size limits and can drop rows; verify counts |
| 5 | Total order value by city from the 20-row file | Analyse | B | Calculation is possible, but you check the totals |
| 6 | Judge whether ₹427 AOV is good for QuickPlate | Interpret | B | Needs your business context |
| 7 | Upload customers' phone numbers to match with orders | Get data | C | Privacy; never put personal data in a free tool |
| 8 | Decide whether to renew the ₹50 coupon | Interpret | C | The decision and accountability are yours |
| 9 | Draft a four-line email summarising findings | Communicate | A | Drafting; you read and edit |
| 10 | Write the final recommendation to the city manager | Communicate | B | AI drafts, you own the claim |

Expected:
```
Label A: tasks 1, 3, 9
Label B: tasks 4, 5, 6, 10
Label C: tasks 2, 7, 8
```

Say: "The pattern is simple. If the task is about words or about numbers you can see on screen, the AI can help, and you check. If the task needs access, privacy, or accountability, it is yours. Note too that the tools differ in file limits and features from week to week on free plans, so always try a small file first."

**Key point**

**Let the AI draft and calculate, and keep access, privacy, and the final decision for yourself.**

**Room check** `(30 sec)`

> **Ask:** "A colleague wants to paste a list of 500 customers with names and phone numbers into a free AI chat to find repeat buyers. A, B, or C?"
>
> **Answer:** C. It is personal data, so it must not go into a free tool; use anonymised data or do it inside company systems.

**Student try** `(3 min)`

Write down three tasks from your own job. Next to each, write the workflow stage and the label A, B, or C, with a one-line reason.

Success: Each of your three tasks has a stage from the six-stage table, a label, and a reason, and at least one is labelled B or C.

---

## SEGMENT 2 — Standing Instructions for Your Analysis Assistant `(18 min)`

**Hook-in** `(30 sec)`

"Every time you open a new chat, the tool forgets who you are. You then retype 'be careful, show your working, use rupees' again and again, or you forget, and the answers drift. Standing instructions fix that."

**Concept** `(4 min)`

Analogy: When a new intern joins, you give them a one-page brief on day one: "You support the analytics team. Work only from files we give you. Show your steps. Ask me if something is unclear." You do not repeat the brief before every task. A system prompt is that day-one brief for the AI.

**A system prompt is a block of standing instructions that fixes the assistant's role (who it acts as), its scope (what it may use and cover), and its constraints (what it must always or never do).**

Why it matters: A good brief makes every later answer more consistent, safer, and easier to check, with no extra effort per question.

**Implementation / Demonstration** `(8 min)`

Part A, where to put it (2 min). Product screens change often and some options may not be on a free plan. Show the options and tell students to look for them, not to trust the script for exact menu names.

| Tool | Typical place for standing instructions |
|---|---|
| ChatGPT | Settings, Personalization, Custom instructions |
| Claude | A Project's instructions, or the profile preferences in Settings |
| Gemini | Saved instructions or Gems, where available |
| Any tool, any plan | Paste the block as your first message in the chat. This always works. |

Part B, the exact system prompt (3 min). Paste it on screen.

```
You are a careful junior data analyst assistant for a food and grocery delivery company in India.

Role: Help me with business analysis. For each request, first restate what I am asking in one line, then do the calculation, then explain the result in plain English.

Scope: Use only the data I attach or paste in this chat. Show money in rupees with comma separators. If I ask about something that is not in the data, say that it is not in the data. Do not guess.

Constraints:
- Never invent numbers, rows, or columns.
- Show in one line how you calculated each figure.
- If my request is unclear, ask one short clarifying question before answering.
- Keep answers under 150 words unless I ask for more.
- When I specify a table layout, follow it exactly and add no extra columns.
- Do not make the final business decision; give options and what the data shows.
```

Point out the three labelled parts: Role (who), Scope (what it may use), Constraints (rules). Also read the last constraint: the decision stays with us, as in Segment 1.

Part C, test it (3 min). In a fresh chat with the prompt active (or pasted as the first message), type: `Which city should we invest in next quarter?` with no file attached.

Expected (instructor note: a description of what to check, not fixed output):

- A good reply says there is no data in the chat and asks for it, or asks what "invest" means, rather than naming a city.
- It must not invent numbers. If it names a city or quotes a figure, the prompt is not working, so add "If there is no data attached, ask me for it" to Scope and test again.
- Without the system prompt, many tools will happily give general advice. Show the contrast if time allows.

Say: "We tested the brief before trusting it. A brief you have never tested is a guess."

**Key point**

**A system prompt names the role, the scope, and the constraints, and you test it with a question it should refuse to answer.**

**Room check** `(30 sec)`

> **Ask:** "Which part of the system prompt stops the AI from using numbers it remembers from the internet: role, scope, or constraints?"
>
> **Answer:** Scope: "Use only the data I attach or paste in this chat." The constraint "never invent numbers" supports it.

**Student try** `(3 min)`

Copy the system prompt and edit it for your own work: change the industry in the Role line and add one constraint of your own (for example, "Always show percentages to one decimal place"). Save it in a notes file, and place it in your tool or as the first message.

Success: Your version has labelled Role, Scope, and Constraints parts, includes your own added constraint, and you have tested it with at least one question.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: we attach a real file. The tool will compute things for you, and your job is to know in advance what the right answer should be."

---

## SEGMENT 3 — A Summary from a CSV in a Chat Tool `(18 min)`

**Hook-in** `(30 sec)`

"Your assistant now has a brief. Let us give it work: 20 QuickPlate orders in a file. Before we press Enter, note this: we already know the answer. That is on purpose."

**Concept** `(4 min)`

Analogy: A new cashier counts the till at the end of the day. A sensible manager does not just accept the number; for the first few days she counts it herself and compares. The first runs of a new tool are for building trust by checking.

**A CSV (comma-separated values) file is a plain text table where each line is a row and commas separate the columns, and a chat tool can read an attached CSV and summarise it when you tell it exactly which figures you want.**

Why it matters: A precise prompt on a small file gives you a result in a minute that would have taken twenty minutes by hand, provided you check it.

**Implementation / Demonstration** `(8 min)`

Step 1: start a new chat, with the system prompt active. Attach `orders.csv` using the paperclip or plus button. If the tool refuses the file, paste the text of the CSV into the message instead.

Step 2: paste this exact prompt.

```
Attached is orders.csv, with 20 QuickPlate orders from 1 to 10 October 2026.
Columns: order_id, order_date, city, category, customer_type, order_value (in rupees), delivery_mins.

Task:
1. Tell me how many rows and columns you read.
2. Give the number of orders, the total order value, and the average order value across the whole file.
3. Give the same three figures for each city.
Show your calculation method in one line. If any row looks wrong, tell me before giving numbers.
```

Step 3: check the answer against the known numbers.

| Figure | Correct value |
|---|---|
| Rows and columns | 20 rows, 7 columns |
| Orders, whole file | 20 |
| Total order value | ₹8,540 |
| Average order value | ₹427.00 |
| Delhi | 6 orders, ₹2,080 total, ₹346.67 average |
| Mumbai | 7 orders, ₹3,250 total, ₹464.29 average |
| Pune | 7 orders, ₹3,210 total, ₹458.57 average |

Expected (instructor note: AI wording will differ; check only the numbers and the shape):

- A good answer confirms 20 rows and 7 columns, states the three overall figures, and gives three city lines with the numbers above, possibly rounded slightly differently (₹346.67 or ₹347).
- It gives a one-line method, such as "sum of order_value divided by number of orders".
- If it says 19 or 21 rows, or a different total, do not accept it. Ask: "How many rows did you read? List the first three and the last three order_id values." The first is 1001 and the last is 1020.

Say: "Look at what we did: we told it the columns and meaning of each, we asked for specific figures, we asked it to show its method, and we knew the answer. If the AI is wrong, a specific prompt makes the error easy to see. If we had typed 'summarise this', we would get a nice paragraph and no way to check it."

Also worth knowing: if your tool offers to run code or analysis behind the scenes, let it. The number of rows it read is the first thing to confirm.

**Key point**

**Name the file, describe the columns, ask for specific figures and the method, and compare the result with a number you can verify.**

**Room check** `(30 sec)`

> **Ask:** "The AI replies that total order value is ₹8,450. What do you do?"
>
> **Answer:** Do not accept it. The correct total is ₹8,540, so ask how many rows it read and how it calculated, then ask it to recompute. The digits were likely swapped.

**Student try** `(3 min)`

In the same chat, ask for the number of orders, the total order value, and the average order value for each customer_type (New and Repeat).

Success: New: 7 orders, ₹2,900 total, ₹414.29 average. Repeat: 13 orders, ₹5,640 total, ₹433.85 average. The two totals add to ₹8,540.

---

## SEGMENT 4 — Prompts That Return a Table in the Layout You Need `(18 min)`

**Hook-in** `(30 sec)`

"Last segment you asked for numbers, and they came in a paragraph with bullets. A manager wants a table she can paste straight into a slide, with the columns she expects. And here is the catch: the same data can be summarised at different levels, and you must say which."

**Concept** `(4 min)`

Analogy: Think of the attendance register of a school. It can have one row per student per day (very detailed), one row per class (summary), or one row per student per month (in between). Same raw facts, three different registers. Before you build one, you must say what one row stands for.

**The row grain of a table is what one row stands for, such as one order, one city, or one city and category pair, and a prompt that fixes the columns and the row grain makes the AI return exactly that layout.**

Why it matters: If you do not state the grain, the AI chooses for you, and a table at the wrong grain can look right while answering a different question.

**Implementation / Demonstration** `(8 min)`

Prompt A, grain: one row per city. Paste:

```
Using orders.csv, return a markdown table and nothing else.
Grain: one row per city, plus a final row called Total.
Columns, in this order: City, Orders, Total order value (Rs), Average order value (Rs), Average delivery minutes.
Round rupee averages to 2 decimals and minutes to 1 decimal.
```

Correct values to check:

| City | Orders | Total order value (Rs) | Average order value (Rs) | Average delivery minutes |
|---|---|---|---|---|
| Delhi | 6 | 2,080 | 346.67 | 36.8 |
| Mumbai | 7 | 3,250 | 464.29 | 33.7 |
| Pune | 7 | 3,210 | 458.57 | 34.4 |
| Total | 20 | 8,540 | 427.00 | 34.9 |

Prompt B, a finer grain: one row per city and category. Paste:

```
Using orders.csv, return a markdown table and nothing else.
Grain: one row per city and category combination (so each row is one city-category pair). No Total row.
Columns, in this order: City, Category, Orders, Total order value (Rs).
Sort by City, then by Category.
```

Correct values to check (9 rows, because all 9 combinations exist):

| City | Category | Orders | Total order value (Rs) |
|---|---|---|---|
| Delhi | Groceries | 2 | 1,120 |
| Delhi | Meals | 2 | 690 |
| Delhi | Snacks | 2 | 270 |
| Mumbai | Groceries | 2 | 1,510 |
| Mumbai | Meals | 3 | 1,290 |
| Mumbai | Snacks | 2 | 450 |
| Pune | Groceries | 2 | 1,290 |
| Pune | Meals | 4 | 1,740 |
| Pune | Snacks | 1 | 180 |

Prompt C, same data in a different shape: a grid with one row per city and one column per category. Paste: `Using orders.csv, return a markdown table with one row per city and one column each for Groceries, Meals, and Snacks showing total order value, plus a Total column and a Total row.`

Correct values to check:

| City | Groceries | Meals | Snacks | Total |
|---|---|---|---|---|
| Delhi | 1,120 | 690 | 270 | 2,080 |
| Mumbai | 1,510 | 1,290 | 450 | 3,250 |
| Pune | 1,290 | 1,740 | 180 | 3,210 |
| Total | 3,920 | 3,720 | 900 | 8,540 |

Expected (instructor note: AI wording and formatting vary; check the structure and numbers):

- The reply contains only a table, as asked, with the exact column names and order given.
- Prompt A has 4 rows (3 cities + Total), Prompt B has 9 rows, Prompt C has 4 rows and 5 columns.
- If the AI adds a commentary paragraph or an extra column, reply: "Return only the table with exactly the columns I listed." That is an editing prompt, and it works.
- Also worth knowing: if you leave out the grain, you may get one row per order (20 rows) or one row per category. Try it once for contrast: ask "Summarise sales from orders.csv in a table" and count the rows.

Say: "Three things to put in every table prompt: the grain, the column names in order, and the rounding. Then count the rows. If you asked for one row per city and got 20 rows, the grain is wrong. Count first, read second."

**Key point**

**Fix the row grain and the exact columns in the prompt, then count the rows to confirm you got that layout.**

**Room check** `(30 sec)`

> **Ask:** "You asked for 'one row per city and category'. How many rows should the table have for this file, and why?"
>
> **Answer:** Nine rows, because 3 cities × 3 categories give 9 combinations and every combination has at least one order.

**Student try** `(3 min)`

Write and run a prompt that returns one row per category, with columns Category, Orders, Total order value (Rs), and Average delivery minutes, plus a Total row. State the grain in the prompt.

Success: Groceries 6 orders, 3,920, 46.7 minutes; Meals 9 orders, 3,720, 33.1 minutes; Snacks 5 orders, 900, 24.0 minutes; Total row 20 orders and 8,540.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: we put the whole chain together, system prompt, file, table, and then the habit that separates careful analysts from risky ones, which is a checking routine."

---

## SEGMENT 5 — The Whole Workflow, with Checks `(18 min)`

**Hook-in** `(30 sec)`

"You now have four tools: knowing where AI helps, a brief, a precise summary prompt, and a layout prompt. Let us run them as one workflow for a manager, and add the step that keeps your name safe: checking."

**Concept** `(4 min)`

Analogy: A pilot never flies on trust alone, even with an autopilot. Before take-off, there is a checklist: fuel, flaps, instruments. The autopilot does the flying, but the checklist keeps everyone safe. Our checklist for AI output is short, and we use it every time.

**A reconciliation check compares what the AI returned against totals and counts you can verify independently, so that an error is caught before it reaches the stakeholder.**

Why it matters: You are accountable for every number you send, and the AI is not.

**Implementation / Demonstration** `(8 min)`

Run the full workflow in a fresh chat with the system prompt active.

Step 1, Frame (30 sec). Say: "Neha wants to know which city to focus a weekend grocery campaign on. This is a prescriptive request, so the AI cannot decide; it can prepare the figures."

Step 2, Analyse. Attach `orders.csv` and paste Prompt C from Segment 4 (the city by category grid).

Step 3, Check using this routine.

- [ ] Row count: 3 cities plus a Total row means 4 rows, and 5 columns.
- [ ] Add up the city totals: 2,080 + 3,250 + 3,210 = 8,540.
- [ ] Add up the category totals: 3,920 + 3,720 + 900 = 8,540. Both agree with the known file total.
- [ ] Spot-check one cell by hand: Delhi's six orders are 150, 330, 540, 360, 120, and 580, which add to 2,080.
- [ ] Ask the AI "How many rows did you read?", expecting 20.

Step 4, Interpret and communicate. Paste this follow-up:

```
Using only the table above, write two sentences for a city manager who is choosing where to run a weekend grocery campaign. Quote only figures that appear in the table. Do not recommend a city; say what the data shows and what it cannot show.
```

Expected (instructor note: wording varies; check each claim against the table):

- A good reply says that Mumbai has the highest grocery value (₹1,510) and Delhi the lowest (₹1,120), perhaps noting Pune at ₹1,290.
- It should say what 20 orders cannot show, such as small sample size, ten days only, or no cost or margin data.
- Check each number it quotes against the table. If it quotes a figure not in the table, or recommends a city despite your instruction, tell it so and ask it to redo the answer.

Step 5, test a trap. Paste: `What was the profit margin on these orders?` Expected: a good reply says profit margin cannot be calculated because the file has no cost or margin data. If it gives a percentage, it has invented one; point this out to the room.

Say: "A fair point to repeat: the AI prepared the figures and the draft. The choice of city, and the claim that goes to Neha, are yours. Two more habits. Keep one chat per task, because very long chats make the tool lose track of earlier details. And never upload real customer or company-confidential data to a free tool; today's file is invented."

**Key point**

**After every AI table, run the same checks: count the rows, add the totals back to the source, spot-check one cell by hand, and test a question it cannot answer.**

**Room check** `(30 sec)`

> **Ask:** "The AI's city totals are 2,080, 3,250, and 3,300. What does your check tell you?"
>
> **Answer:** They add to 8,630, not 8,540, so at least one figure is wrong (Pune should be 3,210). Do not use the table until the AI is corrected.

**Student try** `(3 min)`

Run the follow-up prompt on your own table and verify every number in the two sentences it writes. Mark each as matched or not matched against your table.

Success: Every figure in the two sentences is marked matched, or you have asked the AI to correct a mismatch and then marked it matched.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: A vague system prompt

**Wrong:**
```
You are a helpful assistant that is good at data.
```

**Right:**
```
Role, Scope, and Constraints written out, including "use only the data I attach" and "never invent numbers".
```

**Why it matters:** A vague brief changes nothing, and the tool keeps guessing and filling gaps with confident text.

### Mistake 2: Accepting a summary you cannot check

**Wrong:**
```
Summarise this file.
```

**Right:**
```
Give the number of orders, total order value, and average order value for the whole file and for each city, and show your method.
```

**Why it matters:** A paragraph hides errors, while specific figures can be compared with a known total such as ₹8,540.

### Mistake 3: Not stating the row grain

**Wrong:**
```
Give me a table of sales from orders.csv.
```

**Right:**
```
Grain: one row per city and category pair. Columns: City, Category, Orders, Total order value (Rs).
```

**Why it matters:** The tool chooses a grain for you, and a table at the wrong grain answers a different question (20 order rows instead of 9 pair rows).

### Mistake 4: Sending personal or confidential data to a free tool

**Wrong:**
Pasting a list of customer names and phone numbers, or the company's real, unreleased revenue, into a free chat.

**Right:**
Use invented, anonymised, or aggregated data, or work inside company-approved tools.

**Why it matters:** You may breach privacy rules or company policy, and a free tool may keep or learn from what you paste.

### Mistake 5: Letting the AI make the decision

**Wrong:**
"Which city should we invest in?" and forwarding the reply to Neha.

**Right:**
Ask the AI for the figures and the limits of the data, then make the recommendation yourself.

**Why it matters:** You are accountable for the decision, and the AI does not know QuickPlate's margins, plans, or constraints.

**Live room check:**

> **Ask:** "The AI returned a table with 20 rows when I asked for a city summary. What went wrong and what is the fix?"
>
> **Answer:** The row grain was not fixed, so it listed one row per order. Fix the prompt with "Grain: one row per city" and name the columns.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Classify analytics tasks by workflow stage and by whether generative AI can assist | Six stages from Frame to Communicate; label each task A (AI assists), B (AI assists, human verifies), or C (human only). |
| Write a system prompt that fixes the assistant's role, scope and constraints | Role says who, scope says what data to use, constraints set the rules; test it with a question it should refuse. |
| Write a prompt that returns a stated summary from a CSV attached in a chat tool | Name the file and columns, ask for specific figures and the method, and compare with a known total (20 orders, ₹8,540). |
| Write a prompt that fixes a result table's columns and row grain so the AI returns that layout | State what one row stands for, list the exact columns in order, set rounding, and count the rows returned. |

Quick fire (2 min, cold-call): "Name the three parts of a system prompt. What is row grain? How many rows for one row per city and category on our file? Name one thing you must never paste into a free AI tool."

**Path forward:**
Spreadsheet Formulas and Data Cleaning — You have learned to use an AI tool as a checked assistant on a small file. Next session you move into Google Sheets, where you will type the formulas yourself and clean messy data, and that skill is exactly what lets you verify any number an AI gives you.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Every correct value in this script was computed from the 20-row file with a script and cross-checked. The AI will often round differently (346.67 versus 347), which is fine; a different total or order count is not.
- Free-plan tools change their menus, file limits, and features often. Rehearse the session in the same tool you will demonstrate, on the day. If file upload is not available, paste the CSV text into the chat.
- If a student's tool gets a figure wrong, treat it as a gift: it shows why checks exist. Do not hide it.
- Students will ask which tool is best. Answer honestly: use whichever is available; the skills carry over, and results can differ between tools.
- Privacy line to repeat: invented data only. Remind students of any company AI-use policy they work under.
- Virtual room: ask everyone to share their row count and total in chat after Segment 3, and look for a mismatch to discuss.

### Materials Checklist

- [ ] `orders.csv` saved and shared in chat as text for students
- [ ] A free account for at least one of ChatGPT, Claude, or Gemini for each student
- [ ] The system prompt from Segment 2 in a notes file, ready to copy
- [ ] The Segment 3, 4, and 5 prompts in a notes file for quick pasting
- [ ] A spreadsheet or calculator open to verify totals live
- [ ] Known-values tables from this script open on your second screen

### Timing Contingencies

- Running short: In Segment 4, run only Prompts A and B and skip Prompt C. In Segment 1, classify only tasks 1 to 6.
- Running ahead: Ask the AI to list the orders with delivery_mins above 40. The correct answer is six orders: 1002, 1005, 1009, 1013, 1014, and 1018. Or ask for average delivery minutes by category: Groceries 46.7, Meals 33.1, Snacks 24.0.

### Answer Key

- S1 Student try: Answers vary. Check that each task has a stage, a label (A, B, or C), and a reason; examples: "draft weekly sales email, Communicate, A".
- S2 Student try: Check for labelled Role, Scope, and Constraints plus the added constraint and one test question.
- S3 Student try: New 7 orders, ₹2,900, ₹414.29. Repeat 13 orders, ₹5,640, ₹433.85. Total ₹8,540.
- S4 Student try: Sample prompt: "Using orders.csv, return a markdown table only. Grain: one row per category, plus a Total row. Columns: Category, Orders, Total order value (Rs), Average delivery minutes (1 decimal)." Result: Groceries 6, 3,920, 46.7; Meals 9, 3,720, 33.1; Snacks 5, 900, 24.0; Total 20, 8,540, 34.9.
- S5 Student try: The two sentences should cite only values in the grid, for example Mumbai 1,510 and Delhi 1,120 for groceries.
- S5 Room check: 2,080 + 3,250 + 3,300 = 8,630, which is 90 more than 8,540.

### Glossary

- **Generative AI:** A tool that produces text, tables, or code from a prompt.
- **Prompt:** The instruction you type to the AI.
- **System prompt:** Standing instructions that fix role, scope, and constraints.
- **Role:** Who the assistant acts as.
- **Scope:** What data and topics the assistant may use.
- **Constraint:** A rule the assistant must always follow.
- **CSV:** Comma-separated values; a plain text table.
- **Row grain:** What one row of a table stands for.
- **Reconciliation:** Checking that parts add back to a known total.
- **Hallucination:** A confident answer containing invented content.
- **Free plan:** The no-cost tier, which may have limits on files and features.
