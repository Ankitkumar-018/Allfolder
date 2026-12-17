# Instructor Reference: Session 4.1 — Applied Mini-Project: A Day's Work With AI

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Conceptual with no-code hands-on | Tools: ChatGPT (Free plan), Claude (Free plan), Gemini (Free plan); supplied `brightleaf_review_memo.txt` and `regional_sales.csv` | Prior: AI for Writing and Meeting Communication | Next: Python Basics for Working With AI | Visual load: Medium | Room: virtual (screen share)

**Goal:** Have learners design and run a three-task AI workflow (document, spreadsheet, writing) with a validation check after each step, compare one prompt across two free-tier tools, and write a help request when AI cannot finish.

**Student profile:** Non-technical working professionals who have used AI separately for documents, spreadsheets, writing and meeting communication, and now need to combine those skills reliably.

**Key outcome:** By the end, every learner has a written workflow card with a check per step, has run it in one free tool, has compared one prompt in a second tool and noted a gap, and has written a three-part help request.

| Block | Minutes |
|---|---|
| Segment 1 — Designing the day as ordered steps with a check after each | 20 |
| Segment 2 — Run a document, a spreadsheet and a writing task through one tool | 20 |
| Break 1 | 5 |
| Segment 3 — Compare one prompt across two free-tier tools | 20 |
| Segment 4 — The help request: tried, expected, happened | 20 |
| Break 2 | 5 |
| Segment 5 — Your own day: build and run your workflow card | 12 |
| Segment 6 — Common Mistakes | 10 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup (before class):** Share `brightleaf_review_memo.txt` (the memo, about 230 words) and `regional_sales.csv` (13 orders; columns `order_id, region, product, units, unit_price`) from this session folder. All data is invented. Learners need a free account in at least two of ChatGPT, Claude and Gemini, and a Google Sheet (free) to check totals. Free tiers limit file upload and messages per window; test the day before and keep the option of pasting both files as plain text. Instructor-only reference answers: region totals North 19,200; South 22,850; East 23,100; West 23,400; blank-region order 1013 = 3,000; grand total of all 13 rows = 91,550; named regions alone = 88,550. Product totals: Granola 39,750, Trail Mix 29,400, Oat Bars 22,400. Do not claim exact wording from any tool; judge by the checks.

---

## SEGMENT 1 — Designing the Day as Ordered Steps with a Check After Each `(20 min)`

> Instructor note: Last session (AI for Writing and Meeting Communication) taught emails, notes and status updates one at a time. Name it; today they are chained with other task types.

**Hook-in** `(30 sec)`

"Last session you wrote a clean email with AI. Now imagine that email quotes a number from a spreadsheet and a date from a memo. Where did those facts come from, and who checked them?"

**Concept** `(4 min)`

Analogy: A relay race. Each runner passes the baton to the next. If the second runner drops it, the fourth runner's speed makes no difference. A workday with AI works the same way, because the output of one step feeds the next.

**A multi-step AI workflow is a planned sequence of tasks where each step has a defined input, a defined output and a validation check you run before passing the result on.**

Why it matters: An error caught right after the step that caused it costs one minute; the same error copied into three later steps costs an afternoon.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Step 1: Document<br/>memo to decisions"] --> A2{"Check 1"}
    A2 --> B["Step 2: Spreadsheet<br/>CSV to region totals"]
    B --> B2{"Check 2"}
    B2 --> C["Step 3: Writing<br/>email using checked facts"]
    C --> C2{"Check 3"}
    C2 --> D["Send"]
```

> **Say while pointing:** "Each diamond is a stop sign: nothing moves right until I have checked the box to its left, and the email at the end may only use facts that already passed a check."

**Implementation / Demonstration** `(8 min)`

Introduce the invented company: Brightleaf Foods sells Oat Bars, Granola and Trail Mix in four regions. Today's "day" has three tasks. Share the screen and fill in a workflow card together.

| Step | Input | Prompt in one line | Output | Validation check (about 1 min) |
|---|---|---|---|---|
| 1. Document | Memo | List every decision with owner and date and quote the source sentence | Decision list | Find 2 quoted sentences in the memo; do dates match? |
| 2. Spreadsheet | CSV | Total units x unit_price by region; state how many rows used | Region table | Add the region totals; equal to sum of all rows? |
| 3. Writing | Checked list and table | 120-word email, ask in the first line, only these facts | Email | Highlight each number and date; find each in Step 1 or 2 |

Then say: "Notice the order. Writing is last because it may only borrow facts that have passed a check. If I put the email first, I would be writing before I knew the facts."

Expected:
```
A completed three-row workflow card on screen with, for every step:
input, one-line prompt, output, and one check that takes about a minute.
Order: document -> spreadsheet -> writing, with a stop at each check.
```

**Key point**

**Plan the chain before you run it: every step gets an input, an output and a check, and later steps may only use facts that passed a check.**

**Room check** `(30 sec)`

> **Ask:** "In our card, why is the email step last and not first?"
>
> **Answer:** The email depends on facts from the memo and the spreadsheet; it may only use results that have already been checked.

**Student try** `(3 min)`

Open a notes page and write a two-step workflow for any real task of yours (input, one-line prompt, output, one check per step).

Success: Two rows, each with a named check that you could finish in about a minute.

---

## SEGMENT 2 — Run a Document, a Spreadsheet and a Writing Task Through One Tool `(20 min)`

**Hook-in** `(30 sec)`

"We have a card on paper. Now let us run it in one free tool and see which check fires first."

**Concept** `(4 min)`

Analogy: A kitchen counter with three jobs: chopping, cooking and plating. One chef (one tool) can do all three, and because the pans stay on the same counter, the plating step can see what was cooked. Staying in one conversation lets the tool see earlier results.

**Running tasks through one tool means keeping the document, spreadsheet and writing steps in a single conversation so each step can build on the outputs before it.**

Why it matters: One conversation keeps the facts in front of the tool, but it also means a mistake in Step 1 travels into Step 3 unless you check.

**Implementation / Demonstration** `(12 min)`

Use any one free tool. Share your screen and run each step, pausing for its check. Ask learners to follow along in their own tool.

Step 1 — paste the memo text, then send:

```
You are helping me prepare for a sales meeting. From the memo above, list every
decision or action as a table with these columns: what, owner, date. After the
table, quote the exact sentence each row comes from. If something is planned but
not yet approved, mark it "not approved".
```

Check 1 (live): pick two rows and find the quoted sentences in the memo.

Step 2 — paste the contents of `regional_sales.csv` (or attach it), then send:

```
Using the data above, calculate revenue as units x unit_price for each row, then
total revenue by region. Include rows with a blank region as "Unassigned". Show a
table with region and total revenue, tell me how many data rows you used, and show
the grand total of all rows.
```

Check 2 (live): in Google Sheets, import the CSV, add a column `=D2*E2`, and use SUM. Compare.

Step 3 — send:

```
Using only the decisions and totals above, write an email of about 120 words to the
regional managers. State the one thing I need from them in the first line, then
give the key facts below. Do not add any number or date that is not above.
```

Check 3 (live): highlight every number and date in the email and trace each one back.

Expected:
```
Step 1 table has five rows. What good looks like:
  South two-day delivery test | Rakesh Nair | starts 17 November (four weeks)
  Discount exceptions         | request to Anil Shah | 12 November
  East Granola shelf-space visits | Priya Menon | 14 November
  West Trail Mix sampling     | Sunil Kapoor, costed plan | 20 November, marked "not approved"
  October regional summary    | each manager, to Meera | 10 November
Step 2 table (the correct figures): North 19,200; South 22,850; East 23,100; West 23,400;
  Unassigned 3,000; grand total 91,550 from 13 rows.
A tool that skips the blank-region row will show 12 rows and 88,550. That is the check working.
Step 3 email asks for the 10 November regional summary in the first line and uses only checked facts.
```

(Exact wording differs by tool; judge by the checks. If a tool omits "Unassigned", say "that is why Check 2 exists" and re-prompt with the instruction above.)

**Key point**

**Run the steps in one conversation, but stop at every check; the check, not the tool's confidence, decides whether the result moves on.**

**Room check** `(30 sec)`

> **Ask:** "The tool's region totals add up to 88,550 but the grand total of all rows is 91,550. What do you do?"
>
> **Answer:** Do not move on to the email; find the missing 3,000 (the blank-region row), re-prompt to include it as "Unassigned", and re-check.

**Student try** `(3 min)`

Run Step 2 in your own tool and perform Check 2 in Google Sheets.

Success: You can state whether your tool's totals match the sheet, and which rows or regions differ if not.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: we ran everything in one tool. How much would a second tool agree with the first?"

---

## SEGMENT 3 — Compare One Prompt Across Two Free-Tier Tools `(20 min)`

**Hook-in** `(30 sec)`

"Before the break, one tool either did or did not include the blank-region row. Is that the tool's fault, or is our prompt loose enough to be read two ways?"

**Concept** `(4 min)`

Analogy: Giving the same recipe to two cooks. One reads "a pinch of salt" as a quarter teaspoon and the other as a full spoon. Neither is wrong; the recipe was loose. Different AI tools interpret loose instructions differently.

**A model-specific instruction gap is a part of your prompt that two tools interpret differently, revealed when the same prompt gives different outputs.**

Why it matters: Finding the gap tells you which instruction to make explicit, and which facts to verify against the source.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TB
    P["One prompt, identical text"] --> A["Tool A output"]
    P --> B["Tool B output"]
    A --> C{"Compare against checklist written first"}
    B --> C
    C --> D["Differences = instruction gaps"]
    D --> E["Make instruction explicit, re-run both"]
```

> **Say while pointing:** "The checklist box in the middle is written before I look at either output, so I judge both tools against the same standard."

**Implementation / Demonstration** `(9 min)`

Write the checklist first (on screen), then run this one prompt, unchanged, in two different tools with the memo pasted.

Checklist:

- [ ] Exactly five rows, one per decision or action
- [ ] Owner and date present for every row
- [ ] Sampling campaign marked as not approved
- [ ] No facts that are not in the memo
- [ ] About 120 words in the email part

Prompt (paste identically in both tools):

```
Using the memo above, write (1) a table of decisions with owner and date, and
(2) a 120-word email to the regional managers. Ask first, then give detail.
```

Score each tool against the checklist, then record each gap and the fix.

| Checklist item | Tool A | Tool B | Gap and fix |
|---|---|---|---|
| Five rows | pass or fail | pass or fail | e.g. "list exactly five items" |
| Not-approved marked | pass or fail | pass or fail | e.g. "mark anything not approved" |
| About 120 words | pass or fail | pass or fail | e.g. "no more than 120 words, count them" |

Edit the prompt to close each gap, re-run both tools, and score again.

Expected:
```
Two outputs scored against the same five-item checklist.
It is normal for the tools to differ on at least one item (commonly length, the "not approved"
flag, or how the table is formatted). Each difference is recorded as an instruction gap with a fix.
After the fix, both tools should pass more items than before. Any remaining facts that differ
(a date, a name) are checked against the memo, not decided by picking a favourite tool.
```

**Key point**

**When two tools disagree, the gap is usually in your prompt; write the checklist first, make the loose instruction explicit, and check any conflicting fact against the source.**

**Room check** `(30 sec)`

> **Ask:** "Tool A's email is 90 words and Tool B's is 220 for a '120-word' prompt. What is the instruction gap, and what is the fix?"
>
> **Answer:** "About 120 words" was loose. Fix: state a hard limit ("no more than 120 words") and ask the tool to count.

**Student try** `(3 min)`

Run the five-row-table half of the prompt in two tools and tick the first three checklist items for each.

Success: A filled mini-table showing pass or fail for each tool and one named gap with a proposed fix.

---

## SEGMENT 4 — The Help Request: Tried, Expected, Happened `(20 min)`

**Hook-in** `(30 sec)`

"We just saw a gap we could fix with a better prompt. What about when you have tried three times and the tool still cannot do it? Who do you ask, and what do you write?"

**Concept** `(4 min)`

Analogy: Calling a mechanic. "My car is broken" starts a twenty-minute interview. "The engine stalls at traffic lights when it is cold, and I already replaced the battery" gets a diagnosis straight away. A help request is the second kind of call.

**A help request is a short message stating what you attempted, what you expected and what actually happened, so the reader can act without asking you basic questions.**

Why it matters: A clear request gets answered faster, and writing it often shows you the fix.

**Implementation / Demonstration** `(10 min)`

Present the scenario (invented): Asha is asked to total regional sales for Brightleaf. She asked a free tool three times to total `regional_sales.csv`. It returns four regions adding up to 88,550 each time, but the grand total of all rows is 91,550.

Show the weak version, ask the room what is missing, then show the strong version.

Weak:

```
The AI is wrong about my sales file. Can you help?
```

Strong:

```
Subject: Help needed - region totals do not reconcile (Brightleaf sales file)

What I tried: Asked ChatGPT (free plan) three times to total units x unit_price by
region from regional_sales.csv, pasted as text. I also asked it to include blank
regions as "Unassigned" on the third attempt.
What I expected: Four regions plus Unassigned, adding up to 91,550 (my SUM in Google Sheets).
What happened: Every attempt gave four regions totalling 88,550; the 3,000 from order 1013
is missing or put in the wrong region.
What I need from you: Either confirm how blank regions should be handled, or suggest a
safer way to total this data. I need it by 3 pm today.
```

Walk through the parts: tool and plan, what was pasted, the exact gap in numbers, a specific ask with a deadline. Remind them to leave out confidential details.

Expected:
```
A completed help request with exactly three labelled parts (tried, expected, happened),
plus a one-line ask. It names the tool and plan, includes concrete numbers
(88,550 vs 91,550), and can be understood by a colleague who did not see the chat.
```

**Key point**

**A good help request has three parts: what I tried, what I expected, what happened, followed by one clear ask.**

**Room check** `(30 sec)`

> **Ask:** "Which of the three parts is missing from this request: 'I asked the AI to total sales and the numbers were wrong. Please fix.'?"
>
> **Answer:** What was expected (the correct total) and the details of what happened; also the tool, the attempts and what is needed.

**Student try** `(3 min)`

Write a help request for this scenario: a free tool says "I cannot open that file" three times, and you need a summary of a 12-page PDF for a meeting at 3 pm.

Success: Three labelled parts, the tool and plan named, and one specific ask with a time.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: you build your own workflow card from your own working day and run one step in front of the room."

---

## SEGMENT 5 — Your Own Day: Build and Run Your Workflow Card `(12 min)`

**Hook-in** `(30 sec)`

"For the last hour we used Brightleaf's day. Now the mini-project is yours: three tasks, each with a check, and one run in a free tool."

**Concept** `(2 min)`

Analogy: A packing list before a trip. You do not pack by memory in a hurry; you write the list once and tick it off. The workflow card is a packing list for AI work.

**A workflow card is a one-page plan that lists each step's input, prompt, output and validation check, so the same sequence can be run and trusted again.**

Why it matters: A card turns a one-off lucky chat into a method you can reuse, share or hand to a colleague.

**Implementation / Demonstration** `(5 min)`

Show a model card built from a different day (invented): Priya, a clinic office manager.

| Step | Input | Prompt (short) | Check |
|---|---|---|---|
| 1. Document | Supplier price letter | Extract each price change with the quoted sentence | Match two quotes to the letter |
| 2. Spreadsheet | Last month's order sheet | Total spend by supplier; state rows used | Sum equals sheet total |
| 3. Writing | Checked facts | 100-word email to supplier asking to confirm changes, ask first | Trace each number back |

Learners build their own with real or invented material, then run step 1 only.

Expected:
```
A three-row workflow card on each learner's page, with a check per step.
Priya's card shows the pattern: document -> numbers -> writing, with each check named.
```

**Key point**

**Write the workflow card first; then every run of the day follows a plan you can check.**

**Room check** `(30 sec)`

> **Ask:** "What are the four columns in a workflow card?"
>
> **Answer:** Input, prompt, output, validation check (the step name is the row label).

**Student try** `(3 min)`

Complete your own three-row card and run Step 1 in a free tool.

Success: A card with three rows, each having an input, a prompt and a named check, and Step 1's output checked.

---

## SEGMENT 6 — Common Mistakes `(10 min)`

### Mistake 1: One giant prompt for the whole day

**Wrong:**
"Summarise the memo, total the sales by region and write the email" in one message, reading only the email.

**Right:**
Three steps with a check after each.

**Why it matters:** A wrong total or date is invisible once it is buried in a polished email.

### Mistake 2: Checking only at the end

**Wrong:**
Checking the final email and finding the number looks odd.

**Right:**
Checking each step right after it runs.

**Why it matters:** At the end you know something is wrong but not which step caused it.

### Mistake 3: Treating a tool's disagreement as a winner-takes-all contest

**Wrong:**
"Tool A said 12 rows and Tool B said 13; I will just use the one I like."

**Right:**
Check the conflicting fact against the source and tighten the instruction.

**Why it matters:** Preferring a tool without checking just chooses an unverified answer.

### Mistake 4: A vague help request

**Wrong:**
"The AI is not working. Please help."

**Right:**
"I tried X, expected Y, and got Z."

**Why it matters:** The helper has to ask questions before helping, which delays the fix.

### Mistake 5: Letting the writing step invent facts

**Wrong:**
Asking for an email without "use only the facts above" and sending a date the AI made up.

**Right:**
Restricting the writing step to checked facts and tracing every number.

**Why it matters:** The email is the most visible output and carries your name.

**Live room check:**

> **Ask:** "You run the whole day in one prompt, and the email states total sales of Rs 88,550. The real total is Rs 91,550. At which step was the error introduced and how would a step-by-step design have shown it?"
>
> **Answer:** At the spreadsheet step, where the blank-region row was left out; a check after that step (region totals against SUM of all rows) would have shown the gap before the email was written.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Design a multi-step generative AI workflow for an analysis or reporting task with a validation check after each step | Order the steps, give each an input, output and check, and let later steps use only checked results. |
| Run a document task, a spreadsheet task and a writing task through one free-tier AI tool | Keep them in one conversation, ask each step to show its source, and stop at every check. |
| Compare one prompt's output across two models to identify model-specific instruction gaps | Write a checklist first, score both outputs, and make any loosely worded instruction explicit. |
| Write a help request stating what was attempted, what was expected and what happened | Three labelled parts plus one clear ask, with tool, plan and concrete numbers. |

Quick fire quiz (cold-call, 3 min):

1. Why is the writing step last? (It may only use checked facts.)
2. What are the three things every step needs? (Input, output, check.)
3. When do you run a check? (Right after the step, before passing on.)
4. What does "state how many rows you used" help you check? (Whether rows were skipped.)
5. Region totals sum to 88,550 and all rows to 91,550. What is likely wrong? (A blank-region row was left out.)
6. What is an instruction gap? (A loose part of a prompt that two tools read differently.)
7. Why write the checklist before reading the outputs? (So both are judged by the same standard.)
8. If tools disagree on a date, how do you decide? (Check the source.)
9. Name the three parts of a help request. (Tried, expected, happened.)
10. What should a help request leave out? (Confidential data and guesses presented as facts.)

**Path forward:**
Python Basics for Working With AI — So far everything ran in chat tools. Next session we open Google Colab, run a first cell, store values in variables, format text with f-strings and learn to read an error message, the first skill you need for repeatable, scripted versions of the steps you built today.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- The blank-region row (order 1013) is deliberate. Do not reveal it until learners' Check 2 fires, so they discover the reconciliation gap themselves.
- Free tiers may refuse file uploads or limit messages. Fall back to pasting text and say so out loud; it models the help-request habit.
- Keep Segment 3 about the prompt, not about which brand is better. Do not state claims about any vendor's capabilities.
- Learners who finish early can run the whole chain in a second tool.

### Materials Checklist

- [ ] `brightleaf_review_memo.txt` and `regional_sales.csv` shared with every learner
- [ ] Accounts on at least two of ChatGPT, Claude, Gemini (free plans)
- [ ] Google Sheets open for checking totals
- [ ] Workflow card table and the Segment 3 checklist on a slide
- [ ] Instructor-only reference totals (see Setup)

### Timing Contingencies

- Running short: Skip the Priya model card in Segment 5 and have learners start their cards straight away.
- Running ahead: Ask learners to add a fourth step (a two-line status update from the email) with its own check.

### Answer Key

- S1 Student try: Two rows, each with a one-minute check.
- S2 Student try: Tool totals compared with Sheets; a missing 3,000 means the blank-region row was skipped.
- S3 Student try: Pass or fail per tool and one gap with a fix such as "list exactly five items".
- S4 Student try: Tried (three attempts, tool and plan), expected (a summary of the PDF), happened (cannot open file), ask (a text export or a colleague to summarise by 3 pm).
- S5 Student try: Three-row card with named checks.
- Pre-read exercise 1: A writing task, B spreadsheet task, C document task, D two-tool comparison.

### Glossary

- **Workflow:** An ordered sequence of tasks where one output feeds the next.
- **Validation check:** A quick test against the source that confirms a step's output before it is used.
- **Reconcile:** Show that parts add up to the whole.
- **Instruction gap:** A loose part of a prompt that different tools interpret differently.
- **Help request:** A short message stating what was tried, expected and what happened.
