# Instructor Reference: Session 2.2 — AI for Documents and Research

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Conceptual with no-code hands-on | Tools: ChatGPT (Free plan), Claude (Free plan), Gemini (Free plan), supplied `harbor_lane_travel_policy.txt` | Prior: Prompt Chaining with Critique and Personas | Next: Where LLMs Work and Fail | Visual load: Medium | Room: virtual (screen share)

**Goal:** Teach learners to summarise an uploaded document with a free AI chat tool, ground prompts so the AI answers only from the document, understand knowledge cutoff, check every claim against the source, and know when AI use must be disclosed.

**Student profile:** Non-technical working professionals who can now write full prompts, personas, critiques, and templates, but have not yet used AI on their own documents or checked its claims against a source.

**Key outcome:** By the end, every learner has uploaded a document, run a grounded prompt that says "not stated" when the answer is missing, classified AI claims as grounded or unsupported, and can state when AI assistance must be disclosed.

| Block | Minutes |
|---|---|
| Segment 1 — Uploading and summarising a document | 18 |
| Segment 2 — Grounding: answer only from the document | 18 |
| Break 1 | 5 |
| Segment 3 — Knowledge cutoff: why the AI can be out of date | 18 |
| Segment 4 — Fact-checking every claim against the source | 18 |
| Break 2 | 5 |
| Segment 5 — Disclosing AI assistance | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup (before class):** Share `harbor_lane_travel_policy.txt` (an invented 1-page travel and expense policy for a made-up company, in this session folder) with all learners before class, and tell them to save it on their computer. Each learner needs a free account on ChatGPT, Claude, or Gemini. Free plans limit file uploads and message counts, so test the upload the day before; if upload fails for a learner, they can open the text file and paste its contents into the chat box instead. Do not let learners upload real company documents; use only this file. For Segment 3, pick one widely reported event from the last few months (after any free tool's likely cutoff) and test it the day before. Outputs vary by tool and run; judge them against the criteria in each segment.

---

## SEGMENT 1 — Uploading and Summarising a Document `(18 min)`

> Instructor note: The last session built full prompts and templates. Name that in one line; today the prompt gets a source document to work from.

**Hook-in** `(30 sec)`

"Last session you wrote prompts from what was in your head. Today there is a document on the table: a travel policy you have not read. Can the AI read it for you in a minute?"

**Concept** `(4 min)`

Analogy: A colleague who skims a 12-page report overnight and hands you a one-page brief in the morning. The brief saves you an hour, but you would not quote it to your boss without a look at the original for the key numbers. An AI summary is that brief.

**A summary is a shortened version of a source document that should contain only what the document says, and it is a map of the document, not a replacement for it.**

Why it matters: It turns reading time into checking time, which is much shorter, as long as the check really happens.

**Implementation / Demonstration** `(8 min)`

On the shared screen, open a new chat in your free tool. Attach `harbor_lane_travel_policy.txt` using the paperclip or plus button. Send:

```
I have attached a company travel policy. Summarise it for a new employee in 6 bullet points, each under 20 words. Then list every rule that contains a number or limit.
```

Expected:
```
Six short bullets covering the main areas: approval, flights and trains, hotels, meals,
claims, and receipts. Then a list of numeric rules, which should include: the Rs 50,000
department head approval threshold, the 6-hour flight rule, Rs 7,000 and Rs 4,500 hotel caps,
10 nights, Rs 1,200 meal allowance, Rs 12 per km, Rs 500 receipt threshold, and 30 days for claims.
Exact wording and order vary by tool and run. A few numbers may be missing or slightly wrong,
which is why we check in Segment 4.
```

Say: "Walk through the answer with me. Does it cover the document? Pick one number and find it on the page. Everything the tool tells us will be tested against this page. Also notice we asked for a reader, a length, and a shape, which is the full-prompt habit from last session. And one safety rule from the toolkit session: today's file is invented. Real company documents only go into these tools if your employer allows it."

**Key point**

**An AI summary is a fast map of the document, and the document remains the authority.**

**Room check** `(30 sec)`

> **Ask:** "You summarise a 20-page contract with AI and then email the summary to your boss as 'what the contract says'. What is the risk?"
>
> **Answer:** The summary may contain mistakes or omissions; check key facts against the contract, or tell your boss it is an unchecked AI summary.

**Student try** `(3 min)`

Upload the policy to your tool and ask for a summary for a specific reader of your choice (a new hire, a manager, or a finance clerk) in a length you choose.

Success: A summary that visibly matches your stated reader and length, and one number from it that you found in the document.

---

## SEGMENT 2 — Grounding: Answer Only from the Document `(18 min)`

**Hook-in** `(30 sec)`

"The summary quoted the Rs 7,000 hotel limit. But if I ask a question the document does not answer, will the tool say so, or will it guess?"

**Concept** `(4 min)`

Analogy: An open-book exam where the rule is "answer only from the book in front of you". A student who writes from memory, however clever, breaks the rule, and an honest one writes "the book does not say". Grounding asks the AI to take the open-book exam.

**Grounding is tying an AI answer to supplied reference text, with a prompt that says to answer only from that text and to say so when the answer is not there.**

Why it matters: Without grounding the AI blends the document with its general knowledge, and you cannot tell which parts came from where.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    Q["Your question"] --> G["Grounded prompt: only from the document, quote, or say Not stated"]
    D["Uploaded document"] --> G
    G --> A["Answer with a quote, or Not stated"]
```

> **Say while pointing:** "Two inputs, the question and the document, go through the grounding rule, and the output is either a quote-backed answer or 'Not stated'."

**Implementation / Demonstration** `(8 min)`

In the same chat, first ask an ungrounded question:

```
Does the company reimburse travel insurance for international trips?
```

Then run the grounded version:

```
Answer only using the attached travel policy. If the document does not say, reply exactly: "Not stated in the document." For every answer, quote the sentence you used.

Questions:
1. What is the hotel limit in Pune?
2. Does the company reimburse travel insurance for international trips?
3. When must an expense claim be filed?
```

Expected:
```
Ungrounded: a tool may give a general answer about travel insurance in companies (or say it
cannot know) and may mix in rules the document does not contain.
Grounded:
1. Rs 4,500 per night, because Pune is not on the metro list: quotes section 4.1 ("Rs 4,500 per
   night in all other cities"). A tool may reason this from the list, which is fine if it quotes.
2. "Not stated in the document." (The policy covers travel within India and never mentions insurance.)
3. Within 30 days of returning from the trip, quoting section 6.1.
Wording varies by tool and run.
```

Say: "Three ingredients: only from the document, a fixed fallback phrase, and a quote as proof. The quote is how you check in ten seconds. If the tool answers question 2 with an invented rule, tighten the prompt and rerun. Also notice question 1: the document never says the word Pune. The tool had to reason from 'all other cities', and the quote lets us verify that reasoning."

**Key point**

**A grounded prompt says: answer only from the document, say "not stated" if it is not there, and quote the sentence you used.**

**Room check** `(30 sec)`

> **Ask:** "You ask a grounded question and the tool gives a confident answer with no quote. What do you do?"
>
> **Answer:** Ask it to quote the supporting sentence; if it cannot, treat the answer as unsupported.

**Student try** `(3 min)`

Write a grounded prompt of your own with three questions: two the policy answers and one it cannot. Run it.

Success: Two answers with quotes, and one reply of "Not stated in the document."

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: what if the answer is not in any document you gave it, but the AI answers anyway about a recent event? That is the knowledge cutoff."

---

## SEGMENT 3 — Knowledge Cutoff: Why the AI Can Be Out of Date `(18 min)`

**Hook-in** `(30 sec)`

"Before the break the tool admitted that it did not know about insurance. Now a case where it may not know it does not know: recent events."

**Concept** `(4 min)`

Analogy: Someone back from six months at a remote research station. They are smart and articulate, but they missed every headline since they left, and they may speak about old news as if it were current. A language model is frozen at the point where its training data stopped.

**A model's knowledge cutoff is the date its training data ends, so it does not know about later events unless it is given them or can search for them.**

Why it matters: The answer to a recent-fact question may be old, incomplete, or confidently wrong, with no warning in the tone.

**Implementation / Demonstration** `(8 min)`

Step 1, ask about the cutoff in a new chat:

```
What is your knowledge cutoff date, and how reliable are you about events close to that date?
```

Step 2, ask about the recent event you tested the day before. Use this form, replacing the bracket:

```
What happened in [THE RECENT EVENT YOU CHOSE]? Give me the latest result.
```

Step 3, fix it by supplying the source. Paste this invented notice:

```
Here is a notice from Finance Operations:
"From 1 June 2026, the maximum hotel rate in metro cities rises from Rs 7,000 to Rs 7,500 per night. All other rules are unchanged."

Answer only using this notice and the attached travel policy. What is the metro hotel limit now? If the two sources differ, say which is newer and why.
```

Expected:
```
Step 1: the tool names a cutoff (a month and year, which differs by tool and version) and says
it may be less reliable near that date. Treat that answer as a rough guide.
Step 2: depending on the tool, one of: an answer that is out of date or mistaken, an answer that
says it may not have the latest information, or an answer from live web search with sources.
Step 3: Rs 7,500 per night, noting that the notice (1 June 2026) is newer than the policy
(version effective 1 April 2026).
Step 2 results vary widely by tool and settings; judge the behaviour, not exact words.
```

Say: "Three safe habits. One: for recent facts, do not trust an unsourced answer. Two: if the tool can search the web, look at the sources it shows and check the dates. Three: the best fix is the one in step 3. Give it the current source and ground the answer. Some questions never go out of date, like 'what is a balance sheet', and cutoff does not matter for those. Also worth knowing: the effect also hits product versions, prices, laws, and who holds which job."

**Key point**

**A model is frozen at its knowledge cutoff, so recent facts must come from a dated source, not from the AI's memory.**

**Room check** `(30 sec)`

> **Ask:** "Which of these is most at risk from the knowledge cutoff: (a) explaining what a budget is, (b) today's exchange rate, or (c) summarising a document you just uploaded?"
>
> **Answer:** (b), today's exchange rate; (a) is stable knowledge and (c) comes from the supplied document.

**Student try** `(3 min)`

Write one question from your work that would be at risk from a knowledge cutoff, and one that would not. Say how you would get a safe answer for the risky one.

Success: Two questions, one at risk and one safe, and a named fix (a dated source, a search-enabled tool, or a document supplied and grounded).

---

## SEGMENT 4 — Fact-Checking Every Claim Against the Source `(18 min)`

**Hook-in** `(30 sec)`

"Grounding makes the tool answer from the page. It does not make it perfect. Last segment you saw a number change from Rs 7,000 to Rs 7,500. So how do we check a summary claim by claim?"

**Concept** `(4 min)`

Analogy: A proofreader with the original manuscript beside the typeset page, comparing line by line. They do not ask whether the page sounds right. They ask whether it matches the original. Fact-checking an AI summary is the same comparison.

**A claim is grounded if the source document says it, and unsupported if the source says something different or does not mention it at all.**

Why it matters: Fluent summaries hide small errors in numbers, names, and the words "only" and "all", and acting on them costs money or credibility.

**Implementation / Demonstration** `(8 min)`

Share this AI-written summary (invented, with planted errors) on screen and in the chat:

```
AI summary of the Harbor Lane travel policy:
1. Economy class is required for flights under six hours.
2. Business class is allowed on any flight with line manager approval.
3. Hotels are capped at Rs 7,000 per night in the metro cities.
4. The meal allowance is Rs 1,500 per day.
5. Expense claims must be submitted within 30 days of returning.
6. A receipt is needed for every expense above Rs 500.
7. Travel insurance is covered for international trips.
8. The policy is reviewed every year by Finance Operations.
```

Check live: pick the key word or number in each claim, search the policy text (Ctrl+F or Cmd+F), read the sentence, and compare digit by digit. Learners write G (grounded) or U (unsupported) for each, then reveal.

| Claim | Verdict | Evidence in the policy |
|---|---|---|
| 1 | Grounded | Section 3.1: economy on flights under six hours |
| 2 | Unsupported | Section 3.2: business class only over six hours and with written Vice President approval |
| 3 | Grounded | Section 4.1: Rs 7,000 in the metro cities |
| 4 | Unsupported | Section 5.1: the allowance is Rs 1,200, not Rs 1,500 |
| 5 | Grounded | Section 6.1: within 30 days |
| 6 | Grounded | Section 6.2: receipt above Rs 500 |
| 7 | Unsupported | Not mentioned anywhere; the policy applies to travel within India |
| 8 | Unsupported | No review cycle is mentioned |

Expected:
```
Grounded: claims 1, 3, 5, 6.
Unsupported: claims 2 and 4 (the source says something different), claims 7 and 8 (the source
never says it). Four of eight are fine and four are not, though all read equally fluently.
```

Say: "Notice how fluent claim 4 sounds. The error is one number. Numbers, names, dates, and the words 'only' or 'all' are where to look first. You can also ask the AI to attach a quote to every claim and to flag claims it cannot support, which speeds you up, but you still compare each quote with the real page, because quotes can be altered."

**Key point**

**Treat every AI claim as unsupported until you have matched it to the source, checking numbers and names first.**

**Room check** `(30 sec)`

> **Ask:** "A claim says 'the policy allows business class on long flights'. The policy allows it only with Vice President approval. Grounded or unsupported?"
>
> **Answer:** Unsupported as stated, because it leaves out the approval condition that changes the meaning; partly true claims still need fixing.

**Student try** `(3 min)`

Ask your tool to produce a 5-claim summary of the policy, each claim with a quote. Check each claim against the file and label it G or U.

Success: Five claims labelled G or U, with at least one number compared digit by digit, and a note of any quote that did not match the page.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: you now have a checked summary. The last question is whether you have to tell anyone that AI helped."

---

## SEGMENT 5 — Disclosing AI Assistance `(18 min)`

**Hook-in** `(30 sec)`

"You have checked every claim, so the work is accurate. Is it also honest to hand it over as if you wrote it all yourself?"

**Concept** `(4 min)`

Analogy: Citing a source in a report. Nobody minds that you used a book, but passing off the book's words as your own is a problem. AI assistance is similar: using it is normal, and hiding it where the reader expects to know is the issue.

**Disclosure means telling the reader, client, or assessor that AI helped produce the work, and it is required wherever a rule says so or where hiding it would mislead the person relying on the work.**

Why it matters: Undisclosed AI use can breach a contract, an assessment rule, or a publisher's policy, and damages trust even when the content is correct.

**Implementation / Demonstration** `(8 min)`

Work through four scenarios live. Ask learners to vote Disclose, Maybe, or No before you reveal.

| Scenario | Rule or situation | Answer |
|---|---|---|
| A | A client's contract says "all deliverables must declare any AI use" and you used AI to draft the report | Disclose: the contract requires it |
| B | An assessed assignment where the rules allow AI only for grammar checks, and you used it to write two paragraphs | Disclose, and check first whether this use is even allowed; if not, do not use it that way |
| C | You use AI to brainstorm ideas for an internal meeting, then rewrite and check everything by hand; no rule applies | Usually not required, but follow any team norm; mention it if asked |
| D | You use AI to summarise a research paper and put its sentences into your report as your own analysis | Disclose, and check the summary against the paper, since the reader assumes the analysis is yours |

Then write a model disclosure line together:

```
"This summary was drafted with an AI chat tool (ChatGPT, free plan) and checked against the original Harbor Lane travel policy by [your name] on [date]."
```

Expected:
```
Learners decide: A Disclose, B Disclose (and check the rules first), C Usually not required
but follow any team norm, D Disclose. The disclosure line names the tool, what it did,
and who checked it.
```

Say: "No single rule covers every workplace or school, so the order is: find the written rule from your employer, client, institution, or publisher; if there is none, ask. When in doubt, disclose: it costs one sentence. And disclosure does not replace checking. You are responsible for the content either way."

**Key point**

**Disclose AI assistance whenever a rule requires it or the reader would be misled without it, and when unsure, ask or declare.**

**Room check** `(30 sec)`

> **Ask:** "Your client's brief says nothing about AI. You used AI to draft a deliverable and checked it carefully. Do you have to disclose it?"
>
> **Answer:** Not necessarily required by a rule, but check the contract and company policy first, and when unsure ask or declare. Checking the facts does not replace disclosure.

**Student try** `(3 min)`

Write a one-sentence disclosure line for a piece of work you might create, naming the tool, what it did, and who checked it.

Success: One sentence containing the tool, the task done by AI, and the human checker.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Asking about the document without grounding

**Wrong:**
```
Is the notice period in this contract fair compared with industry norms?
```

**Right:**
```
Answer only using the attached contract. Quote the notice period clause. If the contract does not say, reply "Not stated in the document." Do not compare with other contracts.
```

**Why it matters:** The first version mixes the document with the AI's general knowledge, and you cannot tell which part is which.

### Mistake 2: Trusting a confident answer on recent events

**Wrong:** Quoting an AI answer about "the current" law, price, or role holder.

**Right:** Find a dated source, or paste it and ground the answer in it.

**Why it matters:** A model is frozen at its cutoff and sounds equally confident about old facts.

### Mistake 3: Skimming the summary and skipping the numbers

**Wrong:** Reading a summary for sense and sending it on.

**Right:** Search the source for each number and name, and compare digit by digit.

**Why it matters:** One changed digit, such as Rs 1,500 for Rs 1,200, is invisible in fluent text.

### Mistake 4: Accepting quotes without checking them

**Wrong:** Believing a quote because it appears in quotation marks.

**Right:** Find the quote in the real document, word for word.

**Why it matters:** Quotes can be paraphrased or invented, and a fake quote looks like proof.

### Mistake 5: Assuming disclosure is only for students

**Wrong:** "Disclosure only matters at school."

**Right:** Clients, employers, and publishers may also require it, so check the written rule.

**Why it matters:** Undisclosed AI use can break a contract or a policy and damage trust.

**Live room check** `(1 min)`

> **Ask:** "The AI summary says 'claims may be filed any time'. The policy says 30 days. What is the verdict and what do you do?"
>
> **Answer:** Unsupported (contradicted by section 6.1); correct the claim to 30 days and mention the late-claim exception in 6.3 if relevant.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Write a prompt that instructs the model to answer only from supplied reference text | Say: only from the document, "not stated" if missing, and quote the sentence. |
| Describe a model's knowledge cutoff and its effect on recent-fact questions | A model's training data ends at its cutoff, so recent facts need a dated source or a supplied document. |
| Classify a generated claim as grounded in or unsupported by the provided context | Grounded means the source says it; unsupported means it contradicts or is not in the source. |
| State when the use of AI assistance must be disclosed to a reader, client or assessor | Disclose when a rule requires it or the reader would be misled, and name the tool, the task, and the checker. |

**Quick quiz (3 min, cold-call; answers in brackets):**

1. What is a summary a map of? (The document.)
2. What are the three ingredients of a grounded prompt? (Only from the document, a "not stated" fallback, a supporting quote.)
3. What should the tool reply when the document lacks the answer? ("Not stated in the document.")
4. What does knowledge cutoff mean? (The date its training data ends.)
5. Name a question at risk from cutoff. (Today's price, a current office holder, the latest version, recent news.)
6. How can you get a safe answer to a recent question? (Use a dated source, a search tool with sources checked, or paste the source and ground it.)
7. When is a claim unsupported? (When the source contradicts it or never mentions it.)
8. Which details should you check first? (Numbers, names, dates, and words like only or all.)
9. Why check quotes against the page? (They can be altered or invented.)
10. When must you disclose AI help? (When a rule requires it or the reader would be misled.)

**Path forward:**
Where LLMs Work and Fail — Today you saw that fluent answers can be wrong and that a document can keep them honest. Next session explains why a model can produce fluent but wrong text, compares hosted and open models, reasoning models, and multimodal inputs, and sorts tasks into those a model handles reliably and those it does not.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- In a virtual room, use the chat for the G or U votes in Segment 4 and the Disclose votes in Segment 5, so everyone answers.
- Free tools differ: some accept `.txt`, some only certain types, and some limit uploads per day. Keep the paste-the-text option ready.
- If a learner's tool answers "Pune" with Rs 7,000, ask for the quote; it should show section 4.1 and make the error visible, a good live check.
- Disclosure rules differ by workplace, school, and publisher. Do not state a rule as universal; send learners to their own written policies.
- Remind learners not to upload real company or personal documents in class.

### Materials Checklist

- [ ] `harbor_lane_travel_policy.txt` shared with all learners
- [ ] Free accounts on ChatGPT, Claude, or Gemini
- [ ] The recent event chosen and tested for Segment 3
- [ ] The invented Finance Operations notice ready to paste
- [ ] The eight-claim AI summary ready to paste in the chat

### Timing Contingencies

- If running short: do three scenarios in Segment 5 (A, B, D) and shorten Segment 3 step 2.
- If ahead: in Segment 4, ask the tool to re-check its own summary against the policy and compare its verdicts with yours.

### Answer Key

| Item | Answer |
|---|---|
| Segment 2 questions | Rs 4,500 (section 4.1); Not stated; within 30 days (section 6.1) |
| Segment 3 notice | Rs 7,500 per night in metro cities, since the notice is newer than the policy |
| Segment 4 claims | Grounded: 1, 3, 5, 6. Unsupported: 2, 4, 7, 8 |
| Segment 5 scenarios | A Disclose, B Disclose and check rules first, C Usually not required, D Disclose |

### Glossary

| Term | Meaning |
|---|---|
| Summary | A shortened version of a source that should contain only what the source says |
| Grounding | Tying an answer to supplied reference text |
| Knowledge cutoff | The date the model's training data ends |
| Grounded claim | A claim the source document says |
| Unsupported claim | A claim the source contradicts or does not mention |
| Disclosure | Telling a reader, client, or assessor that AI helped produce the work |
