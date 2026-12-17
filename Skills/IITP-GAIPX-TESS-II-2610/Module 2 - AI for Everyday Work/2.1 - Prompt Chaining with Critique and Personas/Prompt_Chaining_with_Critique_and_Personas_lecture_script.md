# Instructor Reference: Session 2.1 — Prompt Chaining with Critique and Personas

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Conceptual with no-code hands-on | Tools: ChatGPT (Free plan), Claude (Free plan), Gemini (Free plan) | Prior: Your AI Toolkit: What to Use When | Next: AI for Documents and Research | Visual load: Medium | Room: virtual (screen share)

**Goal:** Teach learners to write complete prompts (task, context, format, constraints), use roles and self-critique to shape and improve answers, chain prompts across steps, and save a working prompt as a reusable template.

**Student profile:** Non-technical working professionals who have used a free AI chat tool and met the four prompt elements and hallucination briefly, but still send one-line requests.

**Key outcome:** By the end, every learner has run a full prompt, a persona prompt, a critique-and-revise loop, a three-step chain, and has saved one reusable template with named placeholders for a task from their own work.

| Block | Minutes |
|---|---|
| Segment 1 — A full prompt: task, context, format, constraints | 18 |
| Segment 2 — Role-based prompting: personas | 18 |
| Break 1 | 5 |
| Segment 3 — Self-critique: check and revise against a standard | 18 |
| Segment 4 — Prompt chaining: email, research, planning | 18 |
| Break 2 | 5 |
| Segment 5 — Reusable prompt template with placeholders | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup (before class):** Each learner needs a free account on at least one of ChatGPT, Claude, or Gemini (two is better, for the chain in Segment 4). Share the demo prompts in the chat so learners can copy them. All business details are invented (Brightwave Foods is a made-up snack maker). Free plans have message limits and model versions change, so run every prompt once the day before and keep a screenshot as a backup. Outputs vary by tool and by run; judge them by the criteria in each segment, not by exact wording.

---

## SEGMENT 1 — A Full Prompt: Task, Context, Format, Constraints `(18 min)`

> Instructor note: Session 1.1 introduced the four prompt elements and 1.2 compared tools. Name them in one line, then spend the time practising.

**Hook-in** `(30 sec)`

"In the toolkit session you ran one task through several tools. Many of you typed one short line and got a generic answer. Today we fix the input, because the biggest lever on the answer is your prompt."

**Concept** `(4 min)`

Analogy: Your first day at a new job, and your manager says only "write to the supplier". You would have questions: which supplier, what about, how long, what tone? An AI tool cannot ask those questions first, so it guesses. Brief the AI the way you would brief a smart new colleague who knows nothing about your situation.

**A well-formed prompt has four elements: the task (what to do), the context (facts the AI cannot guess), the format (the shape of the answer), and the constraints (rules and limits).**

Why it matters: Every element you leave out is a gap the AI fills with its most likely guess, and each guess is a chance to be wrong.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    T["Task"] --> P["Full prompt"]
    C["Context"] --> P
    F["Format"] --> P
    K["Constraints"] --> P
    P --> A["Answer with fewer guesses"]
```

> **Say while pointing:** "Four inputs feed one prompt. Remove any one and the AI fills that gap with a guess."

**Implementation / Demonstration** `(8 min)`

Share your screen in ChatGPT, Claude, or Gemini. Run the weak prompt first, in a new chat.

Weak prompt:
```
Write an email about the delayed shipment.
```

Then run the full prompt in a new chat:

```
Task: Write an email to a supplier asking for a new delivery date for a late order.
Context: I am a purchasing coordinator at Brightwave Foods, a mid-sized snack maker. Order #4471 (2,000 kg of roasted almonds) was due on 12 March and has not arrived. This supplier has been reliable for two years. Our packaging line needs the almonds by 20 March.
Format: A subject line plus a body of no more than 120 words, in three short paragraphs.
Constraints: Polite but firm. Do not threaten to cancel. Do not invent facts or dates beyond those given. End by asking for a confirmed delivery date by end of Friday.
```

Expected:
```
Weak prompt: a generic email full of placeholders such as [Name], [Order Number], [Company],
or the tool may ask you for details. It has no order number, no date, no tone decision.

Full prompt: a ready-to-send email with a subject line mentioning order #4471, three short
paragraphs, under about 120 words, mentioning 12 March and 20 March, polite but firm,
no threat to cancel, and a request for a confirmed date by end of Friday.
Exact wording varies by tool and run.
```

Walk through the full-prompt output and tick each element on screen: task (email asking for a date), context (order details appear), format (subject plus three paragraphs, count the words), constraints (no cancellation threat, ends with the Friday ask). Point out that where a constraint is missed, you can reply "You exceeded 120 words; shorten it" and the tool fixes it.

Say: "Also worth knowing: you can add extras like the audience, an example of the style you want, or things to avoid. These four are the core; the rest are refinements."

**Key point**

**A complete prompt gives the task, the context, the format, and the constraints, so the AI has fewer gaps to fill with guesses.**

**Room check** `(30 sec)`

> **Ask:** "A prompt says: 'Summarise this report for my director in 3 bullet points.' Which of the four elements is clearly present, and which is still thin?"
>
> **Answer:** Task (summarise), audience hint, and format (3 bullets) are present; context (what the director cares about) and constraints (what to leave out, tone) are thin.

**Student try** `(3 min)`

Take a task from your week. Write it as four labelled lines: Task, Context, Format, Constraints, and run it in your free tool.

Success: A prompt with all four labels, and an answer that needs no questions back from the tool.

---

## SEGMENT 2 — Role-Based Prompting: Personas `(18 min)`

**Hook-in** `(30 sec)`

"Your supplier email now has facts, shape, and limits. But you may have noticed it also has a voice. A role lets you choose that voice on purpose."

**Concept** `(4 min)`

Analogy: Ask three people "what is a service level agreement?": a friendly colleague at lunch, a lawyer in a contract meeting, and a CFO looking at costs. Same question, three different answers, because each speaks from a role. A persona tells the AI which of those people to be.

**Role prompting means telling the AI who it is speaking as, such as "act as a patient onboarding buddy", which sets the vocabulary, tone, and depth of its answer.**

Why it matters: You can aim one explanation at an intern, a lawyer, or a customer without changing the question.

**Implementation / Demonstration** `(8 min)`

Run the same question in three new chats, changing only the role line.

```
Act as a friendly onboarding buddy explaining to a new intern on their first day. Explain what a service level agreement (SLA) is in under 100 words, with one everyday example.
```

```
Act as a contract lawyer briefing a procurement manager. Explain what a service level agreement (SLA) is in under 100 words, and name two clauses to watch.
```

```
Act as a sceptical CFO. Explain what a service level agreement (SLA) is in under 100 words, and tell me what it costs us if the targets are missed.
```

Fill the comparison table together, live.

| Persona | Vocabulary | Depth | Focus |
|---|---|---|---|
| Onboarding buddy | Everyday words | Light, one simple example | Understanding |
| Contract lawyer | Terms such as uptime, remedies, penalties | More precise | Clauses to watch |
| Sceptical CFO | Cost and risk language | Moderate | Money at stake |

Expected:
```
Three answers to the same question: the buddy uses plain words and a simple example,
the lawyer uses formal terms and names clauses, the CFO talks about cost and risk.
Exact wording varies; the difference in vocabulary, depth and focus is what you look for.
```

Say: "Now the caution. Look at the lawyer answer: it sounds authoritative, but we did not hire a lawyer. A persona changes the voice, not the reliability of the facts. If the content matters, check it."

**Key point**

**A role changes how the AI speaks (vocabulary, tone, depth), but it does not make the facts more reliable.**

**Room check** `(30 sec)`

> **Ask:** "You prompt 'Act as a tax expert' and get a confident answer. Can you now skip checking it?"
>
> **Answer:** No. The role sets the style, not the accuracy; check facts against a trusted source.

**Student try** `(3 min)`

Pick one concept from your own field. Ask for an explanation twice, once for a beginner persona and once for an expert persona.

Success: Two answers visibly different in vocabulary and depth, and a one-line note on which persona suits your real audience.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: AI drafts that are 'fine' but not good. We will make the AI find its own weaknesses and fix them."

---

## SEGMENT 3 — Self-Critique: Check and Revise Against a Standard `(18 min)`

**Hook-in** `(30 sec)`

"Before the break the persona changed the voice. Now: you have a draft that is okay but flawed. Instead of rewriting it yourself, let the tool review its own work."

**Concept** `(4 min)`

Analogy: A good writer reads their draft once as the author and again as a strict editor with a checklist. The second read finds what the first missed. You can ask the AI to switch hats the same way.

**Self-critique means asking the AI to check its own output against a stated standard and then revise it to fix what fails.**

Why it matters: A checklist you write catches problems before the draft reaches your reader, and it costs one extra prompt.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    D["Draft"] --> C["Critique against your standard"]
    C --> R["Revised draft"]
    R --> H["You review and decide"]
```

> **Say while pointing:** "Draft, then critique, then revise, and the last box is always you."

**Implementation / Demonstration** `(8 min)`

Paste this deliberately weak draft into a new chat, along with the critique prompt.

```
Here is a draft project update email:

"Hi team, hope you're well. Just wanted to circle back on the vendor onboarding workstream. We've been leveraging cross-functional synergies to align on the KPIs and there have been some learnings around the SOW. Let me know your thoughts when you get a chance. Thanks!"

Check this draft against the standard below. For each point, say PASS or FAIL with one reason.
1. The decision or action needed is in the first sentence.
2. It is under 100 words.
3. It has no jargon.
4. It names an owner and a deadline.

Then rewrite the email so that every point passes. Use these facts: the decision needed is whether to approve the vendor contract; the owner is Meera Shah; the deadline is Friday 14 March. Do not invent other facts.
```

Expected:
```
Critique (typical): Point 1 FAIL (the action is not stated up front), Point 2 PASS (the draft
is about 50 words), Point 3 FAIL (circle back, leveraging cross-functional synergies, KPIs, SOW),
Point 4 FAIL (no owner, no deadline).
Revised email: opens with a request to approve the vendor contract, names Meera Shah as owner,
gives Friday 14 March as the deadline, uses plain words, under 100 words.
Wording varies by tool and run; the pass/fail pattern should be close to the above.
```

Say: "Two lessons. First, the standard is mine: four checkable points. If I had only said 'make it better', the AI would choose its own standard and likely praise itself. Second, I still read the revision. If the tool says PASS to something that does not pass, I overrule it. A tip: if everything passes too easily, ask 'Now find two weaknesses anyway'."

**Key point**

**Self-critique works when you supply the standard, and you still make the final judgement.**

**Room check** `(30 sec)`

> **Ask:** "Why is 'Check and improve this' a weaker prompt than a four-point checklist?"
>
> **Answer:** It gives no standard, so the AI invents its own and may just praise its work; a checklist is checkable.

**Student try** `(3 min)`

Take any short draft of your own (or the example). Write a three-point standard, run the critique and revise prompt, and see which points failed.

Success: A pass/fail result for each of three points and a revised version.

---

## SEGMENT 4 — Prompt Chaining: Email, Research, Planning `(18 min)`

**Hook-in** `(30 sec)`

"Self-critique took one draft through two steps. Now a bigger job: planning a team offsite, which needs research, then a decision, then an email. One mega-prompt would be a mess."

**Concept** `(4 min)`

Analogy: An assembly line. One station cuts, the next assembles, the next paints, and each does one narrow job and hands the part along. You inspect between stations so a bad cut does not get painted. Prompt chaining is the same: small steps where one output becomes the next input.

**Prompt chaining splits a job into several narrow prompts, where the output of one prompt is carried into the next as its input.**

Why it matters: Narrow prompts give better answers and let you catch errors between steps; the chain can even cross tools, because you are the one who carries the output.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TB
    S1["Prompt 1 Research: venue options"] --> S2["Prompt 2 Planning: score and pick top two"]
    S2 --> S3["Prompt 3 Email: invitation draft"]
```

> **Say while pointing:** "Each arrow is you reading, checking, and pasting. The chain is only as good as the checks at the arrows."

**Implementation / Demonstration** `(8 min)`

Run the chain live. Use ChatGPT for steps 1 and 2 and a second tool (Claude or Gemini) for step 3, to show that chains cross tools.

Prompt 1 (research):
```
List 5 types of venue for a one-day offsite for 12 people in Pune with a budget of Rs 60,000 in total. For each type give an estimated cost range, one pro and one con. Say clearly which costs are estimates.
```

Read the output aloud. Delete any option that is clearly unrealistic, and note that prices are estimates to verify.

Prompt 2 (planning), pasting the cleaned list where indicated:
```
Here are venue options from an earlier step:
[PASTE THE LIST HERE]

Score each option out of 5 against these criteria: within budget, easy to reach by public transport, and has a quiet room for a 3-hour workshop. Show the scores in a table and recommend the top two.
```

Prompt 3 (email), in a second tool, pasting the recommendation:
```
Here is the recommended venue from an earlier step:
[PASTE THE TOP RECOMMENDATION HERE]

Write an invitation email to my team of 12 about the offsite. Under 100 words. State the date as "to be confirmed". Do not invent prices or addresses that are not in the text above.
```

Expected:
```
Step 1: a list of five venue types (for example hotel meeting room, co-working space, resort
day package) with rough cost ranges and a pro and a con each, labelled as estimates.
Step 2: a table with scores per criterion and two recommended options.
Step 3: a short invitation email naming the chosen venue, with the date "to be confirmed"
and no invented prices or addresses.
Exact options, scores and wording vary by tool and run.
```

Say: "Three habits in this chain. One: each step does a single job. Two: I checked between steps, and the cost figures are estimates, not facts. Three: step 3 knew nothing except what I pasted, so I gave it what it needed. This one chain also covered research, planning, and an email: the three everyday scenarios of this session."

**Key point**

**Break a big job into small prompts, carry each output into the next, and check between steps.**

**Room check** `(30 sec)`

> **Ask:** "Step 1 listed a venue that is obviously outside the budget. You do not notice and pass it on. What happens?"
>
> **Answer:** The error flows into steps 2 and 3 and may end up in the email; check outputs between steps.

**Student try** `(3 min)`

Design a three-step chain for a job in your own work (research, plan, then write). Write the three prompts in one line each, and say what you will check between the steps.

Success: Three one-line prompts in order, with the output of each named as the input of the next, and one check named per arrow.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: you have built four good prompts today. Let's make sure you never have to write them from scratch again."

---

## SEGMENT 5 — A Reusable Prompt Template with Placeholders `(18 min)`

**Hook-in** `(30 sec)`

"In Segment 1 the supplier prompt worked. Next month there is another late order and a different supplier. Do you rewrite it from scratch?"

**Concept** `(4 min)`

Analogy: A letterhead with blanks, like a standard form your office uses: Name ____ Date ____ Amount ____. The structure stays, you fill in the blanks. A prompt template is the same form for prompts.

**A reusable prompt template is a saved prompt with named placeholders, written in curly braces, for the inputs that change each time.**

Why it matters: You get the same quality every week with a two-minute fill-in, and nothing gets forgotten because the blanks remind you.

**Implementation / Demonstration** `(8 min)`

Show the template, then fill it in twice. Save the template as a note or document.

```
You are {{ROLE}}.
Task: Write a {{DOCUMENT_TYPE}} to {{AUDIENCE}} about {{TOPIC}}.
Context: {{BACKGROUND_FACTS}}
Format: {{FORMAT}}
Constraints: {{CONSTRAINTS}}. Do not invent facts that are not in the context.
Before answering, check your draft against the constraints, fix anything that fails, and show only the final version.
```

Fill 1 (email):
```
You are a purchasing coordinator at Brightwave Foods.
Task: Write an email to a supplier named Greenfield Packaging about a delayed delivery.
Context: Order #5120 (10,000 cartons) was due on 3 April and has not arrived. They have been reliable for a year. We need the cartons by 10 April.
Format: A subject line plus three short paragraphs, under 120 words.
Constraints: Polite but firm. Do not threaten to cancel. Ask for a confirmed date by end of Friday. Do not invent facts that are not in the context.
Before answering, check your draft against the constraints, fix anything that fails, and show only the final version.
```

Fill 2 (a different job, same template):
```
You are a market research assistant.
Task: Write a short research brief to a sales manager about what three competitors charge for a basic subscription.
Context: Our product is a team scheduling app priced at Rs 400 per user per month. The competitors are called AlphaPlan, BetaTime and Calendo (invented names for this exercise). I have no pricing data; this brief should list what I must verify.
Format: A table with competitor, what to verify, and where to look, then two lines of recommendation.
Constraints: Do not state any actual price. Mark everything as "to verify". Do not invent facts that are not in the context.
Before answering, check your draft against the constraints, fix anything that fails, and show only the final version.
```

Expected:
```
Fill 1: a short email to Greenfield Packaging mentioning order #5120, the 3 April due date and
the 10 April need, with a request for a confirmed date by Friday and no cancellation threat.
Fill 2: a table of the three competitors with items to verify and where to look, and no actual
prices stated, because the constraints forbid it.
Same structure each time; only the blanks changed. Wording varies.
```

Say: "What stayed fixed: the structure, the 'do not invent' rule, and the built-in critique step from Segment 3. What changed: the named blanks. If you notice you keep forgetting something, add a placeholder for it. Also worth knowing: use clear names like {{CUSTOMER_NAME}}, not {{X}}, so you or a colleague can fill the blanks in a minute."

**Key point**

**A template keeps the structure that works and turns everything that changes into a named blank.**

**Room check** `(30 sec)`

> **Ask:** "In the supplier template, which parts are fixed and which are placeholders?"
>
> **Answer:** Fixed: the labels, the 'do not invent facts' rule, and the check-and-fix step. Placeholders: role, document type, audience, topic, background facts, format, constraints.

**Student try** `(3 min)`

Write a template for a repeated task of yours, with at least five named placeholders, and fill it in once.

Success: A template with five or more named placeholders and one filled-in version that runs.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: The one-line request

**Wrong:**
```
Write a proposal for the client.
```

**Right:**
```
Task: Write a one-page proposal for a 3-month social media support contract.
Context: The client is a local bakery chain with 4 outlets. Budget Rs 90,000 total.
Format: Headings: Scope, Timeline, Cost. Constraints: no jargon, do not invent past results.
```

**Why it matters:** Without context the tool guesses the client, scope, and cost, and the draft will be generic or wrong.

### Mistake 2: Trusting a persona's facts

**Wrong:** "Act as a lawyer" and then copying the answer into a client letter.

**Right:** Use the persona for tone and depth, then check facts against a trusted source or a real expert.

**Why it matters:** The persona changes how it sounds, not whether it is right.

### Mistake 3: Vague critique

**Wrong:** "Make it better."

**Right:** "Check against these 4 points, mark each PASS or FAIL, then revise."

**Why it matters:** With no standard the AI judges itself by its own, often generous, measure.

### Mistake 4: Passing unchecked output down a chain

**Wrong:** Pasting step 1 into step 2 without reading it.

**Right:** Read and fix each output, especially names, numbers and claims, before you carry it forward.

**Why it matters:** An early error is copied into every later step and becomes harder to spot.

### Mistake 5: Overwriting your best prompt or leaving blanks unfilled

**Wrong:** Editing a template in place until the good version is lost, or sending it with {{AUDIENCE}} still in it.

**Right:** Keep a master copy, make a filled copy each time, and search for "{{" before you run it.

**Why it matters:** A lost or half-filled template wastes the time it was meant to save.

**Live room check** `(1 min)`

> **Ask:** "A colleague's chain gives an email that quotes a venue price of Rs 20,000. Where do you look first for the cause?"
>
> **Answer:** At step 1, where the AI gave cost estimates: if they were not verified, the number was carried forward as if it were a fact.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| State the four elements of a well-formed prompt: task, context, format and constraints | Task says what, context supplies facts, format sets the shape, constraints set limits. |
| Apply role prompting to set the vocabulary and depth of an answer | A persona changes voice and depth, never the reliability of the facts. |
| Apply self-correction by asking the model to critique and revise its own output | Give a checkable standard, ask for PASS or FAIL, then revise, and you make the final call. |
| Apply prompt chaining so one prompt's output becomes the next prompt's input | Small narrow steps with a check at each hand-off, even across tools. |
| Build a reusable prompt template with named placeholders for the variable inputs | Keep the structure fixed and make every changing input a named blank. |

**Quick quiz (3 min, cold-call; answers in brackets):**

1. Name the four elements of a full prompt. (Task, context, format, constraints.)
2. Which element tells the AI the order number and due date? (Context.)
3. Which element sets "under 120 words, three paragraphs"? (Format.)
4. What does a persona change? (Vocabulary, tone and depth.)
5. What does a persona not change? (The reliability of the facts.)
6. What must you supply for a good self-critique? (A checkable standard.)
7. Who makes the final call after a critique? (You.)
8. In a chain, where do you check the AI's output? (Between steps.)
9. Can a chain use two different tools? (Yes, you carry the output across.)
10. What marks the changing inputs in a template? (Named placeholders in curly braces.)

**Path forward:**
AI for Documents and Research — So far the AI wrote from what you typed and from its general knowledge. Next session you will upload a document and instruct the AI to answer only from it, learn why it can be out of date, and practise checking every claim against the source before you use it.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- In a virtual room, ask learners to paste their answers in the chat for the room checks, so quieter people take part.
- Learners on a free plan may hit a message limit. Open a new chat for each persona run, because earlier messages in the same chat influence later answers.
- If a tool refuses or misses a constraint, reply in the same chat naming the constraint that failed; this is a good live example of critique.
- Learners may paste real confidential work into prompts. Remind them of the "what never to share" rule from the toolkit session; use invented data in class.

### Materials Checklist

- [ ] Free accounts on ChatGPT, Claude, or Gemini (ideally two)
- [ ] All demo prompts copied into the chat panel or a shared document
- [ ] Notes app or document for saving the template
- [ ] A screenshot backup of each demo output

### Timing Contingencies

- If running short: skip the third persona in Segment 2 and shorten the filled-in Fill 2 in Segment 5.
- If ahead: in Segment 3, ask the tool to critique its own critique, or let learners swap standards and run each other's.

### Answer Key

| Item | Answer |
|---|---|
| Segment 1 room check | Task, audience, format present; context and constraints thin |
| Segment 2 room check | No, a persona is style only |
| Segment 3 draft | Fails points 1, 3 and 4, passes point 2 |
| Segment 5 student try | At least five named placeholders, one filled copy |

### Glossary

| Term | Meaning |
|---|---|
| Prompt | The instruction and information you give an AI tool |
| Context | Facts the AI cannot guess and must be told |
| Persona or role | A stated identity that shapes tone, vocabulary and depth |
| Self-critique | Asking the AI to check and revise its own output against a standard |
| Prompt chaining | Passing one prompt's output into the next prompt |
| Placeholder | A named blank in a template, such as {{AUDIENCE}} |
