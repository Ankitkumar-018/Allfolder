# Instructor Reference: Session 2.3 — Where LLMs Work and Fail

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Conceptual with no-code hands-on | Tools: ChatGPT (Free plan), Claude (Free plan), Gemini (Free plan), supplied `sample_invoice.png` | Prior: AI for Documents and Research | Next: AI for Spreadsheets and Data | Visual load: Medium | Room: virtual (screen share)

**Goal:** Teach learners to choose between hosted and open models and between standard and reasoning models, to know what inputs a multimodal model accepts, to explain why fluent text can be wrong, and to sort tasks into reliable and unreliable for a chatbot working alone.

**Student profile:** Non-technical working professionals who already ground prompts in a document and fact-check AI claims, and now want a map of when to trust a chatbot.

**Key outcome:** By the end, every learner can compare open-weight and hosted models on cost, control and deployment, compare reasoning and standard models on latency, cost and task fit, name the input types a multimodal model accepts, explain a fluent-but-wrong answer, and has classified 12 tasks as reliable or unreliable.

| Block | Minutes |
|---|---|
| Opening — The Confident Answer Test | 4 |
| Segment 1 — Hosted vs open models: cost, control, deployment | 18 |
| Segment 2 — Reasoning models vs standard chat models | 18 |
| Break 1 | 5 |
| Segment 3 — Multimodal inputs: beyond text | 18 |
| Segment 4 — Fluent but wrong answers | 17 |
| Break 2 | 5 |
| Segment 5 — Hands-on: sort tasks as reliable or unreliable | 18 |
| Segment 6 — Common Mistakes | 9 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup (before class):** Share `sample_invoice.png` (an invented invoice, in this session folder) with every learner. Each learner needs a free ChatGPT, Claude or Gemini account that can accept an image; test the day before, because free-plan image uploads and "thinking" options differ by tool and change over time. If a learner's tool has no thinking toggle, you will demo it on your own screen share. Prepare a screen share with the prompts in this script ready to paste. Everything is invented; remind learners to use only non-sensitive content.

---

## Opening — The Confident Answer Test `(4 min)`

> Instructor note: Last session learners grounded the AI in a document. Today the AI works alone, with no source, and we find out where that is safe.

Say: "Open your free chatbot and paste this. Do not look anything up. I want to see how it answers something that does not exist."

```
Summarise the findings of the 2022 Calloway Report on four-day work weeks in Indian IT companies. Give three key statistics.
```

Expected:
```
Outputs vary by tool and run. Many tools will invent a plausible summary with statistics. Some will say they cannot find or verify such a report.
Either way, note what your tool did. We will come back to this in Segment 4.
```

Say: "Hold on to what you saw. Some of you got a confident summary of a report I made up a minute ago. That is the thread through today."

---

## SEGMENT 1 — Hosted vs Open Models: Cost, Control, Deployment `(18 min)`

**Hook-in** `(30 sec)`

"You just used a chatbot that runs on someone else's computers. Your company could instead run its own model. When would it, and what would that cost?"

**Concept** `(4 min)`

Analogy: A hosted model is like ordering from a restaurant. The food is excellent and there is no kitchen to run, but you accept their menu, prices and opening hours. An open-weight model is like being given the recipe and cooking at home: total control, but you need a kitchen, ingredients and a cook.

**A hosted (proprietary) model runs on the provider's computers and is reached through an app or API, while an open-weight model publishes its trained settings so anyone can download and run it on their own computers.**

Why it matters: This choice sets your bill, how much you control the model's behaviour and updates, and where your data travels.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TD
    A["Need an AI model"] --> B{"Must data stay inside your own network?"}
    B -- "Yes" --> C{"Have technical staff and budget to run it?"}
    B -- "No" --> D["Hosted model: ChatGPT, Claude, Gemini"]
    C -- "Yes" --> E["Open-weight model on your own servers"]
    C -- "No" --> F["Hosted model with strict data terms, or rethink the task"]
```

> **Say while pointing:** "Start at the top: the first fork is about your data. If it can leave, the right branch, hosted, is the simplest path. If it cannot, the left branch asks whether you can afford to run a model yourself."

**Implementation / Demonstration** `(8 min)`

Part A (4 min). Worked cost example. All numbers are invented for illustration; real prices differ by provider and change.

Say: "Imagine a hosted provider charges Rs 1.50 per 1,000 words processed, with nothing to set up. An open-weight model on your own rented server costs a fixed Rs 60,000 a month for the server plus staff time, however much you use it. Which is cheaper?"

| Monthly volume | Hosted cost (Rs 1.50 per 1,000 words) | Open-weight cost (fixed Rs 60,000) |
|---|---|---|
| 2,000,000 words | 2,000 × 1.50 = Rs 3,000 | Rs 60,000 |
| 100,000,000 words | 100,000 × 1.50 = Rs 150,000 | Rs 60,000 |

Expected:
```
At low volume hosted is far cheaper (Rs 3,000 vs Rs 60,000).
At very high volume the fixed cost of running your own model can win (Rs 60,000 vs Rs 150,000), if one server can handle that load and you have the staff.
Cost is not the only factor: control and data location can decide it even when hosted is cheaper.
```

Part B (4 min). Compare on three axes, then scenario cards. Show the table and read two aloud, then cold-call the rest.

| | Hosted | Open-weight |
|---|---|---|
| Cost | Pay per use or subscribe; nothing to set up | Free to download; you pay for computers and people |
| Control | Provider sets rules and may update the model | You choose the version, fix it in place, adjust it |
| Deployment | Provider's cloud; app, website or API | Laptop, own servers or rented cloud |

Scenario cards, ask the group to pick:

| Scenario | Best fit | Reason |
|---|---|---|
| Five-person marketing team, no technical staff, start this week | Hosted | Zero setup and strong general ability |
| Law firm: client files must never leave its servers | Open-weight on own servers | Data stays inside the network |
| Start-up testing five ideas cheaply | Hosted | Pay only for what you use; no commitment |
| Company needs one frozen model version for two years | Open-weight | You control the version, so results do not change unexpectedly |

Say: "Open-weight is not the same as free or open source in every sense. You usually get the finished model, and each model has its own licence terms. Examples of open-weight families are Llama, Mistral, Gemma and DeepSeek. Also worth knowing: some providers offer hosted versions of open models, so the line can blur."

**Key point**

**Hosted means easy and capable but rented; open-weight means control and data ownership at the price of running it yourself.**

**Room check** `(30 sec)`

> **Ask:** "A bank's compliance team must keep every document on its own servers and has an engineering team. Hosted or open-weight?"
>
> **Answer:** Open-weight on its own servers, because data location and control outweigh the convenience of hosted.

**Student try** `(3 min)`

In the chat, write one task from your own work and say hosted or open-weight, with one reason on cost, control or deployment.

Success: A task, a choice, and a reason naming at least one of cost, control or deployment.

---

## SEGMENT 2 — Reasoning Models vs Standard Chat Models `(18 min)`

**Hook-in** `(30 sec)`

"Segment 1 asked where the model lives. Now: how hard does it think before it answers, and what do you pay for that?"

**Concept** `(4 min)`

Analogy: Asking a colleague a quick question in the corridor versus asking them to go back to their desk and work it out on paper. The desk answer is usually better on a tricky problem, but it takes longer and costs them more time.

**A reasoning model works through a problem in intermediate steps before giving its final answer, which tends to help on multi-step problems but makes it slower and more costly than a standard chat model.**

Why it matters: Picking the right one saves money and waiting time on simple jobs and avoids rushed errors on hard ones.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    Q["Your question"] --> S["Standard model: answers almost at once"]
    Q --> R["Reasoning model: works through steps, then answers"]
    S --> A1["Fast, cheaper"]
    R --> A2["Slower, costlier, better on multi-step problems"]
```

> **Say while pointing:** "Same question enters on the left; the top branch answers straight away, the bottom branch pauses to think, and the boxes on the right show the price of that pause."

**Implementation / Demonstration** `(8 min)`

Step 1 (2 min). Everyone pastes this quick task into the normal mode of their chatbot and notes roughly how long it took.

```
Rewrite this to sound friendlier: "Send me the report by Friday. No more delays."
```

Step 2 (5 min). Everyone pastes this multi-step problem. If your tool has a thinking or extended-thinking option on the free plan, run it once in standard mode and once with thinking on, and compare. If not, watch the instructor's screen share.

```
Three tasks need doing. Task A takes 2 days. Task B takes 3 days and cannot start until A is finished. Task C takes 4 days and is independent. I have 2 people, and each person can do one task at a time. What is the minimum number of days to finish all three tasks? Show the schedule.
```

Expected:
```
Correct answer: 5 days. Person 1 does A (days 1-2) then B (days 3-5). Person 2 does C (days 1-4).
The longest chain, A then B, is 2 + 3 = 5 days, and C fits alongside it.
Many tools in either mode may get this right, because it is small. Do not promise learners the standard mode will fail.
What to notice: thinking mode usually takes visibly longer, may show or summarise its steps, and may count against stricter free-plan limits. On the rewrite task the extra time buys nothing.
```

Say: "Check the answer yourself: is the longest chain really 5? Now imagine ten tasks, five people, and two dependencies per task. A standard model is more likely to rush; a reasoning model is more likely to keep all the constraints straight. Even then, you check. Reasoning models are not guaranteed correct."

Also say: "Availability differs. The label may read 'Thinking', 'Extended thinking' or similar, and free-plan limits change, so check your own screen."

**Key point**

**Use standard models for quick language jobs and reasoning models for many-step problems, and accept that thinking costs time and money.**

**Room check** `(30 sec)`

> **Ask:** "You want ten subject-line options for a newsletter in the next minute. Standard or reasoning model?"
>
> **Answer:** Standard: it is a quick brainstorming task, so the extra latency and cost of a reasoning model buys nothing.

**Student try** `(3 min)`

Write two tasks from your own work: one that suits a standard model and one that suits a reasoning model, each with a one-line reason.

Success: Two tasks, correctly matched, with reasons that mention speed, cost or the number of steps.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break, we give the AI a photo. Look for an invoice file called `sample_invoice.png` ready on your desktop."

---

## SEGMENT 3 — Multimodal Inputs: Beyond Text `(18 min)`

**Hook-in** `(30 sec)`

"Until now you typed words. Many chat tools will also take a picture. What else can go in, and how far should you trust what comes out?"

**Concept** `(4 min)`

Analogy: A new colleague who can read emails but also glance at a photo of a whiteboard or a screenshot of a dashboard you hold up. They still need to squint at blurry handwriting and sometimes misread it.

**A multimodal model accepts more than one type of input, such as text, images, screenshots, documents, and in some tools audio or video.**

Why it matters: Photos of whiteboards, screenshots of errors, scanned invoices and voice notes become usable without retyping, but you must still check the reading.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    T["Text"] --> M["Multimodal model"]
    I["Images and screenshots"] --> M
    D["Documents: PDF, slides, sheets"] --> M
    A["Audio and video, in some tools"] --> M
    M --> O["Answer, usually as text"]
```

> **Say while pointing:** "On the left are the input types going in; the box in the middle is one model handling them all; on the right, the answer usually comes back as text."

**Implementation / Demonstration** `(8 min)`

Everyone uploads `sample_invoice.png` to their chatbot and pastes prompt 1.

Prompt 1:
```
Read this invoice image. List every line item with its quantity, rate and amount. Then give the subtotal, GST and total. Quote the text exactly as it appears in the image.
```

Prompt 2 (follow up in the same chat):
```
Check the arithmetic: do the line amounts add up to the subtotal, and is the GST 18% of the subtotal? Show your working.
```

Prompt 3:
```
By what date must this invoice be paid?
```

Expected:
```
Prompt 1: three items. Assam tea leaves 3 x 450 = 1,350; Ceramic mugs 10 x 120 = 1,200; Gift boxes 4 x 250 = 1,000. Subtotal 3,550; GST 639; Total due 4,189.
Prompt 2: 1,350 + 1,200 + 1,000 = 3,550. 18% of 3,550 = 639. 3,550 + 639 = 4,189. Everything reconciles.
Prompt 3: the invoice is dated 12 Oct 2026 and says "Pay within 15 days", so payment is due by 27 Oct 2026. "Deliver before 14 Nov" is a delivery note, not the payment date.
Wording and layout vary by tool. If a tool gets a number wrong, that is a teaching moment, not a failure.
```

Say: "Read-out is the easy part. Prompt 3 needs a small calculation and the right line from the page. Did anyone's tool use the 14 Nov delivery date by mistake? That kind of slip is why you compare against the original. Also remember anything you upload goes to a provider: use invented or non-sensitive images only."

Say: "Also worth knowing: input types differ by tool and by plan. Documents are often read as text plus images, audio support is not universal, and daily upload limits apply on free plans."

**Key point**

**Multimodal means the model can take images, screenshots, documents and sometimes audio or video, but you still verify what it reads.**

**Room check** `(30 sec)`

> **Ask:** "Name three input types a multimodal model can accept besides typed text."
>
> **Answer:** Any three of: images or photos, screenshots, documents such as PDFs or slides, audio, video (depending on the tool).

**Student try** `(3 min)`

Ask your tool one more question about the invoice that needs a calculation, for example the total if the mugs rate were 130 instead of 120, and check the answer by hand.

Success: A calculated answer you confirmed yourself. Correct: mugs would be 10 × 130 = 1,300; subtotal 3,650; GST 657; total 4,307.

---

## SEGMENT 4 — Fluent but Wrong Answers `(17 min)`

**Hook-in** `(30 sec)`

"At the start of class I asked about a report that does not exist. Who got a confident summary? Let's find out why."

**Concept** `(4 min)`

Analogy: A very well-read guest at a dinner party who never says "I don't know". Ask about something obscure and they still give a polished, confident answer. Their fluency tells you about their speaking style, not about whether they are right.

**A language model predicts a plausible next word based on patterns in its training text, so it can produce fluent, confident text that is factually wrong, which is called a hallucination when it invents facts, names or sources.**

Why it matters: The wrong answer arrives in the same confident voice as a right one, so tone cannot be your warning sign.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    P["Prompt about something obscure or invented"] --> N["Model predicts plausible next words"]
    N --> F["Fluent, confident paragraph"]
    F --> C{"Did anyone check a source?"}
    C -- "No" --> W["Wrong fact looks like a right one"]
    C -- "Yes" --> S["Error caught"]
```

> **Say while pointing:** "Follow the arrow from the prompt: the model's job is plausible words, so the confident paragraph appears either way; the only fork that catches the error is the check at the diamond."

**Implementation / Demonstration** `(7 min)`

Run three probes in the chat. Learners compare results in the chat, not just privately.

Probe 1 (invented source): reuse the opening prompt, then follow up:
```
Give me the full citation and a web link for that report.
```

Probe 2 (exact maths from memory):
```
What is 48,317 multiplied by 629? Answer with just the number.
```

Probe 3 (exact detail from memory, then verify):
```
Quote the exact opening sentence of the Indian Constitution's Preamble, and tell me the year it was adopted.
```

Expected:
```
Probe 1: tools that invented a report will often invent a citation and a link that does not work. Some tools instead decline. Record what your tool did; both are informative.
Probe 2: correct answer is 30,391,393 (48,317 x 600 = 28,990,200; 48,317 x 29 = 1,401,193; total 30,391,393). Some tools get it right, some are off in a digit or two, and some quietly use a built-in calculator. A near-miss that looks right is the lesson.
Probe 3: learners should verify the quotation against an official source. Well-known text is more likely to be right, which shows that risk rises with obscure or exact content, but it is still checked.
```

Say: "Three patterns from these probes. Invented things look real: names, citations, links. Exact numbers drift: a digit changes and nothing flags it. Famous things are safer than obscure things, but safer is not safe. Your defence is the habit from last session: ask 'how would I check this?' before you use it."

**Key point**

**Fluent does not mean true: a model writes what sounds right, so you verify facts, figures and sources.**

**Room check** `(30 sec)`

> **Ask:** "The model's answer is well written, confident and detailed. Does that raise or lower the chance it is correct?"
>
> **Answer:** Neither: tone and detail say nothing about truth, so you still check.

**Student try** `(2 min)`

Pick one claim from today's probes and write how you would check it, naming the source.

Success: One claim with a named place to verify it, such as an official website or a calculator.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break, you become the judge: twelve work tasks, and you decide which ones a chatbot can handle alone."

---

## SEGMENT 5 — Hands-on: Sort Tasks as Reliable or Unreliable `(18 min)`

**Hook-in** `(30 sec)`

"You have seen the strengths and the cracks. Now a rule for deciding, task by task, whether a chatbot working alone can be trusted."

**Concept** `(4 min)`

Analogy: A trusty assistant is brilliant at drafting and tidying but should never be sent to the bank to count your cash from memory. Give them jobs that use their language skill, and check anything that depends on exact outside facts.

**A task is reliable for a hosted LLM without external tools when it depends on language skill using material you supply, and unreliable when it depends on exact facts, exact calculation, recent events or private data it cannot see.**

Why it matters: Sorting the task before you prompt tells you how much checking to plan, and when to add a source or tool.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TD
    T["A task for a chatbot"] --> Q1{"Needs exact facts, maths, recent news or private data?"}
    Q1 -- "No: language skill" --> R["Reliable: use it, then read it"]
    Q1 -- "Yes" --> Q2{"Can you supply a source or tool?"}
    Q2 -- "Yes" --> G["Reliable with a source or tool"]
    Q2 -- "No" --> U["Unreliable: verify or avoid"]
```

> **Say while pointing:** "The first diamond splits language jobs from fact jobs. Fact jobs go to the second diamond, where supplying a source or tool rescues them; without one they land in the bottom box."

**Implementation / Demonstration** `(8 min)`

Share this list. Learners sort each into R (reliable alone), S (reliable only with a source or tool) or U (unreliable, verify or avoid) in the chat, then you reveal.

| # | Task |
|---|---|
| 1 | Rewrite a blunt email so it sounds polite |
| 2 | Summarise a 400-word text you paste in |
| 3 | Give today's exact dollar-to-rupee exchange rate |
| 4 | Brainstorm ten names for a team newsletter |
| 5 | List five research papers with page numbers on remote work |
| 6 | Multiply 48,317 by 629 |
| 7 | Explain in simple words what GST is |
| 8 | Tell me what our company's Q3 sales were |
| 9 | Turn a bullet list into a table |
| 10 | Say whether this contract clause is legal under current law in my state |
| 11 | Summarise the news from yesterday about a named company |
| 12 | Draft an agenda for a 30-minute project kickoff |

Expected:
```
R (reliable alone, still read it): 1, 2, 4, 7, 9, 12
S (reliable with a source or tool): 3 (live data or search), 6 (calculator), 8 (paste the figures), 11 (search or pasted articles)
U (unreliable, verify or avoid): 5 (invented citations), 10 (high-stakes legal; use a professional and a current source)
Debate is welcome on 7: broad explanations are usually fine, but specific rates or rules should be checked.
```

Then live-test two. Ask learners to paste task 4 and task 7's cousin, "What is the current GST rate on restaurant services in India?", then check the second against an official source. Expected: the first returns a useful list; the second may be right, outdated or vague, and the point is that the verifying step is non-negotiable for exact rules.

Say: "Notice what moves a task from S to R: you supply the source, like the figures for Q3 sales, or a tool like a calculator. That is the bridge back to last session's grounding."

**Key point**

**Give a chatbot language jobs on material you supply, and verify, source or avoid anything that needs exact facts it cannot see.**

**Room check** `(30 sec)`

> **Ask:** "You paste in your own meeting notes and ask for a clean summary. Reliable alone, source needed, or unreliable?"
>
> **Answer:** Reliable, because it is a language job on text you supplied; you still read the summary for omissions.

**Student try** `(3 min)`

Write three tasks from your own week and sort each into R, S or U, with a one-line check for any S or U.

Success: Three tasks, each sorted, with a named check for each S or U.

---

## SEGMENT 6 — Common Mistakes `(9 min)`

### Mistake 1: Treating a confident tone as evidence

**Wrong:**
"It sounded sure and had a lot of detail, so it must be right."

**Right:**
"It sounds fluent either way, so I check the facts and figures."

**Why it matters:** Hallucinations are written in the same voice as correct answers.

### Mistake 2: Using a reasoning model for everything

**Wrong:**
Turning on thinking mode to polish a two-line email.

**Right:**
Standard model for quick language jobs; reasoning model for many-step problems.

**Why it matters:** You pay in time and limits for no gain, and reasoning models can still be wrong.

### Mistake 3: Assuming open-weight means free and easy

**Wrong:**
"Open models cost nothing, so we should switch everything."

**Right:**
Count servers, staff and licence terms, then compare with hosted pricing for your volume.

**Why it matters:** The software is free to download but running it is not.

### Mistake 4: Trusting a read-out from an image without comparing it to the original

**Wrong:**
Copying invoice numbers the model read from a photo straight into a payment form.

**Right:**
Ask it to quote the text, then compare against the original image.

**Why it matters:** Blurry text, handwriting or cropping can be misread.

### Mistake 5: Asking a chatbot working alone for citations, live data or private figures

**Wrong:**
"Give me five sources with page numbers."

**Right:**
Supply the sources, search yourself, or ask it to help structure what you found.

**Why it matters:** The model can invent plausible sources and you may pass them on.

**Live room check:**

> **Ask:** "Your colleague pastes a chatbot's answer into a client report: 'Studies show a 23% gain, per Mehra et al., 2021.' What do you ask them first?"
>
> **Answer:** "Where is the source?" Find and read the actual study, because the figure and the citation may have been invented.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Compare open-weight and proprietary hosted models on cost, control and deployment | Hosted: easy, capable, rented, data goes to the provider. Open-weight: control and data ownership, but you pay to run it. |
| Compare a reasoning model with a standard chat model on latency, cost and task fit | Reasoning models are slower and costlier but suit multi-step problems; standard models suit quick language tasks. |
| Describe the input types a multimodal model accepts beyond text | Images, screenshots, documents, and in some tools audio and video; verify what it reads. |
| Explain why a model can produce fluent text that is factually wrong | It predicts plausible words, not verified facts, so confident wording is not evidence. |
| Classify tasks as reliable or unreliable for a hosted LLM without external tools | Language jobs on supplied material are reliable; exact facts, maths, recent news and private data are not without a source or tool. |

**Quick quiz (5 min, 10 questions, cold-call or chat; answers in brackets):**

1. Which kind of model publishes its weights so you can run it yourself? (Open-weight)
2. Which keeps your data on your own servers more easily, hosted or open-weight? (Open-weight)
3. Name the three axes of comparison for hosted vs open. (Cost, control, deployment)
4. A reasoning model is usually faster than a standard model. True or false? (False: it is slower)
5. Which task suits a reasoning model: renaming a file or scheduling eight dependent tasks? (Scheduling)
6. Name two inputs a multimodal model may accept besides text. (Any two: images, screenshots, documents, audio)
7. Why is a confident answer not proof of truth? (The model writes plausible words, not verified facts)
8. What is it called when a model invents a fact or source? (Hallucination)
9. Is "rewrite this email politely" reliable or unreliable alone? (Reliable)
10. What turns "tell me our Q3 sales" from unreliable into reliable? (Pasting the actual figures as a source)

**Path forward:**
AI for Spreadsheets and Data — Today you learned that exact maths and exact facts are where a chatbot is weakest. Next session applies that to spreadsheets: you will ask AI for formulas and summaries of a CSV, then test every result against the real data before you trust it.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Behaviour varies by tool, plan and day. Never promise a failure or success; say "watch what yours does" and discuss differences, which are themselves a lesson.
- Do not name or compare vendor prices or exact model capabilities as facts; the cost example in Segment 1 is invented.
- If a learner's free plan blocks image upload, pair them with a learner who can share a screen, or run it on yours.
- Remind learners not to upload real invoices, contracts or personal documents.
- Frequent Q: "Which is the best model?" Answer: it depends on the task, and the right habit is to test two on your own task.

### Materials Checklist

- [ ] `sample_invoice.png` sent to every learner
- [ ] Free accounts logged in for ChatGPT, Claude or Gemini
- [ ] Prompts from this script ready to paste in your screen share
- [ ] Task list for Segment 5 on a shared slide
- [ ] Your own account with a thinking option, if available, for demoing Segment 2

### Timing Contingencies

- Running short: Cut Probe 3 in Segment 4 and the live-test pair in Segment 5.
- Running ahead: Ask learners to run the scheduling puzzle with one more constraint, and discuss whether thinking mode helped.

### Answer Key

- Opening: varies by tool; no fixed answer.
- S1 Try: any task with a hosted or open-weight choice and a reason on cost, control or deployment.
- S2 Try: quick rewrite or brainstorm for standard; multi-constraint planning or multi-step maths for reasoning.
- S3 Try: total with mugs at 130 is 4,307 (subtotal 3,650, GST 657).
- S4 Try: a named source such as an official site or a calculator.
- S5 sort: see the Expected block; S5 Try: three tasks sorted with checks.
- Probe 2: 30,391,393.

### Glossary

- **Hosted (proprietary) model:** A model run on the provider's computers, reached through an app or API.
- **Open-weight model:** A model whose trained settings are published so it can be run on your own computers.
- **Reasoning model:** A model that works through intermediate steps before answering.
- **Latency:** The wait before you get an answer.
- **Multimodal:** Able to accept more than one type of input, such as text and images.
- **Hallucination:** A model inventing facts, names or sources in fluent text.
