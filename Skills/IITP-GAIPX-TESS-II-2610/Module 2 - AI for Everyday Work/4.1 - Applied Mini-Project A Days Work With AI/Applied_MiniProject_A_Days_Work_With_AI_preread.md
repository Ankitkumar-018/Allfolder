# Applied Mini-Project: A Day's Work With AI

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>AI for Writing and Meeting Communication</b><br/><i>&#40;Emails, Meeting Notes&#41;</i><br/>You wrote emails, meeting notes and status updates with AI that lead with the ask and name owners and next steps."])
  end
  CS{{Current Session<br/><b>Applied Mini-Project: A Day's Work With AI</b><br/><i>Chain a document task, a spreadsheet task and a writing task into one checked workflow</i><br/>One Tool &middot; Checkpoints &middot; Two-Tool Comparison &middot; Help Requests}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>Skills Become a Routine</b><br/>This project joins the document, spreadsheet and writing skills from earlier weeks into one repeatable routine you will reuse in the later automation and domain modules."])
    RV(["Real-Life Value<br/><b>A Reliable Working Day</b><br/>Real work arrives as a mix of reading, numbers and writing, and a checked sequence of AI steps saves time without letting a silent error reach your manager."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>Python Basics for Working With AI</b><br/><i>&#40;Variables, Error Messages&#41;</i><br/>Moves from chat tools to a first look at Python in Google Colab."])
    F2(["Upcoming Session<br/><b>Careers in AI: Who Does What</b><br/><i>&#40;Roles, Job Postings&#41;</i><br/>Steps back to see how AI developed and who builds and runs it."])
    F3(["Upcoming Module<br/><b>Module 3: AI for Creation &amp; Automation</b><br/><i>&#40;Images, Workflows&#41;</i><br/>Covers generating images and slides and building your first automated workflows."])
  end
  P1 ==>|&nbsp;Combine Skills&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Try Code&nbsp;| F1
  F1 ==>|&nbsp;Widen the View&nbsp;| F2
  F2 ==>|&nbsp;Automate&nbsp;| F3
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

- Why a "day's work" with AI is really a chain of small steps, and why the order of the steps matters
- The one habit that keeps a chain safe: a quick validation check after every step, not just at the end
- How to run a document task, a spreadsheet task and a writing task through a single free AI tool and carry results from one to the next
- Why the same prompt can behave differently in two tools, and a simple method for spotting the gaps
- How to write a short help request when AI could not finish a task, so that a colleague can fix it quickly

---

## Detailed Explanation

### A day's work is a chain, not a single prompt

Think of a relay race. Each runner takes the baton from the one before. If the second runner drops it, the fourth runner's speed no longer matters. Work with AI behaves the same way: the output of one step becomes the input of the next.

A **multi-step workflow** is a planned sequence of AI tasks where each step has a clear input, a clear output and a named owner of the next step. Take the sample day in this project at an invented company, Brightleaf Foods:

```
Step 1  Document task      Read the monthly review memo, pull out decisions and dates
Step 2  Spreadsheet task   Total last month's sales by region from a small CSV
Step 3  Writing task       Write one email to regional managers using Steps 1 and 2
```

Order matters here. The email (Step 3) cannot be right if the summary (Step 1) or the totals (Step 2) are wrong, so the writing step comes last and borrows only facts that were already checked. Before running anything, write the workflow on paper: for every step list **input**, **what you ask**, **output** and **how you will check it**.

> **Key mental model:** Design the chain first, run it second. A planned sequence with named inputs and outputs is easier to fix than a long chat where everything was asked at once.

---

### Running three kinds of task through one free-tier tool

You already practised each task type separately. The project is to run all three inside one free AI tool (ChatGPT, Claude or Gemini on a free plan) in one conversation, so the tool can see earlier results.

```
Document task      Paste or attach the memo
                   Ask: "List every decision, its owner and its date. Quote the
                   sentence each one comes from."

Spreadsheet task   Attach or paste the CSV
                   Ask: "Total units x unit_price by region. Show the table and
                   say how many rows you used."

Writing task       Ask: "Using only the decisions and totals above, write a
                   120-word email to regional managers. Ask first, detail below."
```

Notice the small phrases that make later checking possible: "quote the sentence", "say how many rows you used", "using only the decisions and totals above". They force the tool to show where its answer came from. Free tiers have limits on file upload, message count and long text, so if an attachment fails, paste the content as plain text instead and note that in your workflow.

> **Habit worth building:** Ask every step to show its working (a quote, a row count, a source). An answer you cannot trace is an answer you cannot check.

---

### A validation check after every step

A **validation check** is a small, fast test you do yourself to confirm a step's output matches the real source before using it. The cheapest time to catch an error is right after the step that caused it, because the same error copied into later steps becomes hard to find.

```
Step               Example check (about 1 minute)
Document task      Pick 2 decisions; find each sentence in the memo. Dates match?
Spreadsheet task   Add the region totals by hand or with SUM in Google Sheets.
                   Do they equal the grand total of all rows?
Writing task       Highlight every number and date in the email.
                   Can each one be found in Step 1 or Step 2?
```

With the sample file, the region totals add up to Rs 88,550, but all 13 rows sum to Rs 91,550. The Rs 3,000 gap is one order with a blank region that some tools quietly leave out. A check at the end of the day would only show "the email number looks odd". A check after Step 2 shows exactly which row was missed.

> **Common misconception:** "If the answer sounds confident and neat, it is probably right." A neat table can still skip a row. Confidence is not evidence; reconciliation is.

---

### Comparing one prompt across two free-tier tools

Different AI tools read the same instructions differently. A **model-specific gap** is a difference in output that comes from how a particular model interprets your wording, for example one tool follows "120 words" closely while the other writes 200, or one lists the blank-region row while the other ignores it.

Method: take one prompt you care about, paste the identical text into two tools, and compare against a short checklist you wrote before looking.

```
Prompt (identical in both tools)
   |
   +--> Tool A output ----+
   |                      +--> Compare with checklist:
   +--> Tool B output ----+      Followed every instruction?
                                 Same facts and numbers?
                                 What did only one tool do?
```

Where the outputs differ, you have found an **instruction gap**: a part of your prompt that was loose enough for tools to guess differently. The fix is usually to make that instruction explicit ("include rows with a blank region as 'Unassigned'"), then test again in both tools. Disagreement also tells you which facts need checking against the source.

> **Forward connection:** In the later automation sessions, a workflow may run on one tool without you watching. Finding instruction gaps now makes those workflows safer.

---

### Writing a help request when AI could not finish

Sometimes after honest attempts the tool still cannot do the job: it cannot open your file, keeps returning a wrong total, or refuses a step. At that point, ask a person. A **help request** is a short message that states **what you attempted**, **what you expected** and **what actually happened**, so the helper does not have to start by asking questions.

```
Weak:    "The AI is not working for my sales file. Can you help?"

Strong:  Subject: Help needed - region totals do not reconcile (sample sales file)
         What I tried: Asked ChatGPT (free) to total units x price by region
         from regional_sales.csv, pasted as text. Two attempts.
         What I expected: Four region totals adding up to Rs 91,550.
         What happened: Totals add up to Rs 88,550; Rs 3,000 is missing.
         Next step I need: Someone who knows whether blank regions should
         be assigned, or a better way to handle blank cells.
```

Include the tool and plan, what you pasted, the exact wording that failed (or attach it), and what you want from the reader. Leave out guesses presented as facts and any confidential data.

> **Habit worth building:** Write the help request in the same three parts every time. Often the act of writing "what I expected" shows you the fix yourself.

---

### Bringing it together: your day's workflow card

```
1. List the tasks of your day that involve a document, numbers and writing
2. Put them in order; later steps may only use checked results
3. For each step write: input, prompt, output, one validation check
4. Run in one tool; stop and fix at the first failed check
5. Re-run the key prompt in a second tool to spot instruction gaps
6. If still stuck, send a help request: tried, expected, happened
```

> **Forward connection:** Next session brings in Python in Google Colab. Chats are great for one-off tasks; short scripts will let you repeat the same steps exactly, and reading error messages is a first skill you will need.

---

## Practice Exercises

**1. Pattern Recognition — Which step, which check?**

Match each problem to the workflow step where a check would have caught it earliest.

- A. The email says the South test starts on 24 November; the memo says 17 November.
- B. Region totals add up to less than the grand total of all rows.
- C. The summary lists a decision that is not in the memo.
- D. Tool A wrote 90 words and Tool B wrote 220 for the same "120-word" request.

Choose from: document task, spreadsheet task, writing task, two-tool comparison.

---

**2. Spot The Error — The one-shot day**

A colleague pastes a memo, a CSV and an instruction "summarise, total by region, and write the email" in one prompt, reads only the final email, and sends it. List at least three things that can go wrong, and say what a better design would look like.

---

**3. Real-Life Application — Design your own day**

Pick a real morning from your job (or invent one). Write a three-step workflow with a document, a spreadsheet and a writing step. For each step give the input, the prompt in one sentence, and one validation check you can finish in a minute.

---

**4. Concept Detective — Same prompt, different answers**

You paste an identical prompt into two free AI tools. One returns four regions and the other returns five, including "Unassigned". Neither tool is "broken". Explain what likely happened, which output you would trust more and why, and how you would rewrite the prompt so both tools agree.

---

**5. Planning Ahead — Draft the help request**

You asked a free AI tool three times to read an attached spreadsheet and each time it said it could not see the file. You need the answer by 3 pm. Write a four-line help request to a colleague with what you attempted, what you expected and what happened, and state the one thing you need from them.
