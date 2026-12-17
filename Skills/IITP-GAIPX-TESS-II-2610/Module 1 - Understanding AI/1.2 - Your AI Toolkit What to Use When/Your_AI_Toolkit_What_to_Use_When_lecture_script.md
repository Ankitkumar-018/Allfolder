# Instructor Reference: Session 1.2 — Your AI Toolkit: What to Use When

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Conceptual with no-code hands-on | Tools: ChatGPT (Free plan), Claude (Free plan), Gemini (Free plan), Perplexity (Free plan), Notion (Free plan with Notion AI trial) | Prior: How AI and LLMs Work with Prompts | Next: Prompt Chaining with Critique and Personas | Room: Virtual (screen share) | Visual load: Medium

**Goal:** Teach learners to choose an AI tool category for a task, compare one task across several tools, judge vendor claims, choose zero-shot or few-shot prompting, catch invented names and citations, and recognise what never to paste into a public chatbot.

**Student profile:** Non-technical working professionals who know that a chatbot predicts text, that answers vary and can be wrong, and that a prompt has task, context, format and constraints.

**Key outcome:** By the end, every learner has classified tasks by tool category, run one task through at least two tools and written trade-offs, classified vendor claims, compared zero-shot and few-shot prompts, checked an answer for invented entities and citations, and sorted what is safe or unsafe to paste.

| Block | Minutes |
|---|---|
| Segment 1 — Tool categories and matching a tool to the task | 17 |
| Segment 2 — One task in four tools | 17 |
| Break 1 | 5 |
| Segment 3 — Sizing up a tool you have never seen | 17 |
| Segment 4 — Zero-shot and few-shot prompting | 17 |
| Break 2 | 5 |
| Segment 5 — Catching a hallucination | 13 |
| Segment 6 — What never to share with a public chatbot | 13 |
| Segment 7 — Common Mistakes | 8 |
| Segment 8 — Session Recap and Quiz | 8 |
| **Total** | **120** |

**Setup (before class):** No files needed. Ask learners to have free accounts open for at least two of ChatGPT, Claude, Gemini, and Perplexity, and a free Notion account (optional, for your demo only). Test each tool the day before, including the Notion AI trial: free plans and trials change, so do not promise a feature, and keep a fallback of pasting notes into a chat tool. All business data in this script is invented, including the company, report and people named. Prepare the Segment 5 passage in a shared chat message so learners can copy it.

---

## SEGMENT 1 — Tool Categories and Matching a Tool to the Task `(17 min)`

> Instructor note: Session 1.1 explained how a chatbot works and the four prompt elements. Name them; do not reteach.

**Hook-in** `(30 sec)`

"Last session you saw how one kind of AI tool works. Today's question is practical: you have a task on your desk. Which tool do you open?"

**Concept** `(4 min)`

Analogy: A kitchen. You do not use a whisk to cut vegetables or a knife to beat eggs. Each tool is built for a job, and a good cook reaches for the right one without thinking.

**AI tools fall into five working categories: writing, research, images, presentations and productivity, and matching a task means naming its output and where the work lives, then choosing the category built for it.**

Why it matters: Using one favourite tool for everything wastes time and gives weaker results than using the one built for the job.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    T["Your task"] --> Q1["What is the output?"]
    Q1 --> Q2["Where does the work live?"]
    Q2 --> C["Writing / Research / Images / Presentations / Productivity"]
```

> **Say while pointing:** "Two questions on the left, one category on the right: name the output, then find where the work lives, and the category falls out."

**Implementation / Demonstration** `(8 min)`

Put the category table on screen:

| Category | Built for | Example tools in this course |
|---|---|---|
| Writing | Drafting, rewriting, summarising text | ChatGPT, Claude, Gemini |
| Research | Finding and explaining information, often with source links | Perplexity, Gemini |
| Images | Creating pictures from a description | Image features in chat tools (check your plan) |
| Presentations | Turning an outline into slides | Dedicated slide tools (covered in Session 6.2) |
| Productivity | AI inside tools you already use | Notion AI |

Say: "Free plans change which features you get, so check what yours offers."

Then run the sorting game. Read each task and ask learners to type the category in chat.

| Task | Output | Where work lives | Category |
|---|---|---|---|
| Draft a reminder to a client about an overdue invoice | Text | Blank chat | Writing |
| Find the pros and cons of annual billing, with links | Sourced answer | Open web | Research |
| Make a cover picture for a newsletter | Picture | Blank prompt | Images |
| Turn a 6-bullet outline into a first draft deck | Slides | Outline | Presentations |
| Convert meeting notes already in my Notion page into action items | Edit in my page | My document | Productivity |
| Shorten and soften a long email | Text | Blank chat | Writing |

Expected:
```
Writing: invoice reminder, shorten and soften the email
Research: pros and cons of annual billing, with links
Images: newsletter cover picture
Presentations: draft deck from outline
Productivity: notes-to-action-items inside Notion
Some tasks overlap (a chat tool can also do research); choose by output and location, then test.
```

If your Notion AI trial works, show the notes-to-action-items task live on a short invented page. If it does not, paste the same notes into a chat tool and say "this is the same job, done outside the page".

**Key point**

**Name the output and where the work lives, and the right tool category follows.**

**Room check** `(30 sec)`

> **Ask:** "You want a first draft of slides from an outline. Which category?"
>
> **Answer:** Presentations: the output is slides built from an outline.

**Student try** `(3 min)`

List three tasks from your own week and assign each a category, with the output and location named.

Success: Three tasks, each with output, location and category.

---

## SEGMENT 2 — One Task in Four Tools `(17 min)`

**Hook-in** `(30 sec)`

"You just sorted tasks into categories. But categories overlap: three chat tools can all write and explain. How do you decide between them? You test, on your own task, in under ten minutes."

**Concept** `(3 min)`

Analogy: Test-driving cars. You do not pick from the brochure. You drive the same route in each, and notice which feels right for your commute.

**Comparing tools means running the identical prompt through each, scoring them on the same questions, and writing the trade-off of each, which is what you gain and what you give up.**

Why it matters: Your own test on your own task tells you more than any review, and it takes ten minutes.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    P["Identical prompt"] --> A["ChatGPT"]
    P --> B["Claude"]
    P --> C["Gemini"]
    P --> D["Perplexity"]
    A --> S["Score the same 4 questions"]
    B --> S
    C --> S
    D --> S
```

> **Say while pointing:** "One prompt on the left fans out to four tools, and every output funnels into the same scoring box on the right."

**Implementation / Demonstration** `(10 min)`

Ask learners to split across tools: each person runs the prompt in at least two tools, and as a room you cover all four. Paste this prompt.

```
Explain to a small-business owner the pros and cons of moving from monthly to annual billing for a software subscription. Use under 150 words, in plain language, and include two facts I can verify.
```

Give learners 4 minutes to run it, then 2 minutes to score using this table (copy it into the chat):

| Question | Yes / No / Partly |
|---|---|
| Useful: could I send this to the owner? | |
| Clear: plain language, under 150 words? | |
| Accurate: can I check the two facts? | |
| Sources shown: are there links I can open? | |

Then take readouts for the tools. Ask each person for one trade-off sentence in the form "Strength, but weakness".

Expected:
```
Outputs vary by tool and run. Typical patterns to look for, not guarantees:
  A tool that shows source links makes the "two facts" easier to check.
  A tool without sources may sound polished but leave you nothing to verify.
  One tool may ignore the word limit; another may be dry but accurate.
Good output from the learner: one trade-off sentence per tool, for example "Clear and short, but the facts had no way to check them".
No tool wins on every question; the best choice depends on the task.
```

Say: "Notice you now have a reason to prefer a tool for this kind of task, instead of a feeling. If the facts matter, a tool that shows sources saves time. If it is a quick draft, any of them may do."

**Key point**

**Run the same prompt in more than one tool and write each tool's trade-off, because no tool is best at everything.**

**Room check** `(30 sec)`

> **Ask:** "Why must the prompt be identical when you compare tools?"
>
> **Answer:** Otherwise the differences in output may come from the prompt, not the tool.

**Student try** `(3 min)`

Write one trade-off sentence for each tool you tried, in the form "strength, but weakness".

Success: One sentence per tool tried, naming both a strength and a weakness.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: a vendor tells you their AI is the most accurate in the world. What do you ask them?"

---

## SEGMENT 3 — Sizing Up a Tool You Have Never Seen `(17 min)`

**Hook-in** `(30 sec)`

"In Segment 2 you tested tools yourself. But new AI tools launch every week, each with bold marketing. You need a quick way to judge a claim before you even log in."

**Concept** `(4 min)`

Analogy: Two used-car ads. One says "the best car in the city". The other says "76,000 km, one owner, service history available, inspection report on request". Only the second gives you something to check.

**A claim is backed by verifiable evidence when it states what was measured, how, on what and where to check it; a claim is an unverifiable superlative when it uses words like best, most accurate or revolutionary with no method.**

Why it matters: Telling the two apart protects you from paying for hype and gives you a way to test any new tool in minutes.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TB
    A["Vendor claim"] --> B{"Can I check what was measured, how and where?"}
    B -->|Yes| C["Evidence: test it myself"]
    B -->|No| D["Superlative: treat as marketing"]
```

> **Say while pointing:** "One question decides the fork: can the claim be checked. Yes leads left to evidence, no leads right to marketing."

**Implementation / Demonstration** `(8 min)`

Show the five-question checklist, then sort claims. Checklist:

```
1. What exactly was measured?
2. Compared with what?
3. On what data or how many users?
4. Who ran the test, and can I see it?
5. Can I test it myself in 10 minutes on a realistic task of mine?
```

Now sort six invented claims. Ask learners to type "E" (evidence) or "S" (superlative).

| Claim | Label |
|---|---|
| "The world's most accurate AI assistant." | S |
| "In a 6-week pilot with 40 support agents, drafting time fell from 9 to 6 minutes. Method on our site." | E |
| "Revolutionary technology, trusted by everyone." | S |
| "Summaries scored 4.2 out of 5 from 120 reviewers; the rubric is published." | E |
| "10x your productivity instantly." | S |
| "Handles files up to 20 pages on the free plan (see our plan page)." | E |

Expected:
```
Evidence (E): 6-week pilot, 4.2 out of 5 from 120 reviewers, 20-page free-plan limit (each says what, how many or where to check).
Superlative (S): most accurate, revolutionary and trusted by everyone, 10x instantly (no measure, no source).
Even an "E" claim is a hypothesis until you test the tool yourself with question 5.
```

Then do a 3-minute live "sizing up" of a tool the room has not used: open Notion AI or any free tool one learner suggests. Ask the room to state what category it is, what to test in 10 minutes, and which claim on its site they would check.

**Key point**

**Treat every vendor claim as a hypothesis: if it cannot be checked, it is marketing.**

**Room check** `(30 sec)`

> **Ask:** "'Our AI is the smartest on the market.' Evidence or superlative?"
>
> **Answer:** Superlative: there is no measure, comparison or method to check.

**Student try** `(3 min)`

Find one claim from a real AI tool's website and classify it, writing the first question you would ask the vendor.

Success: A claim, its label, and one question from the checklist.

---

## SEGMENT 4 — Zero-Shot and Few-Shot Prompting `(17 min)`

**Hook-in** `(30 sec)`

"In Segment 2, one tool ignored the word limit. A common reason is that the tool did not know the pattern you wanted. There is a way to show it, rather than describe it."

**Concept** `(4 min)`

Analogy: Training a new colleague to tag support emails. You can say "tag each as Billing, Delivery or Other" and hope. Or you can show three tagged examples first. The examples remove guesswork.

**A zero-shot prompt gives an instruction with no examples, and a few-shot prompt adds a small number of examples of the pattern you want before asking for the new one.**

Why it matters: Examples steer the answer toward your labels, tone or format when instructions alone keep missing.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    Z["Zero-shot: instruction only"] --> R1["Good for common, clear tasks"]
    F["Few-shot: instruction + 2 to 3 examples"] --> R2["Good for specific style, labels or format"]
```

> **Say while pointing:** "Top path asks and trusts; bottom path shows and asks. Pick the bottom path when the pattern is yours, not the world's."

**Implementation / Demonstration** `(8 min)`

Run both on screen in the same tool, in two fresh chats.

Zero-shot (copy-paste):
```
Write a product title for a stainless steel water bottle, 750 ml, blue.
```

Few-shot (copy-paste):
```
Write a product title in our house style, "Brand + Material + Item + Size + Colour". Examples:
Brightway Cotton T-Shirt Large Red
Brightway Ceramic Mug 300 ml White
Brightway Bamboo Notebook A5 Green
Now write one for: stainless steel water bottle, 750 ml, blue.
```

Then show a labelling pair:

```
Zero-shot: Classify this message as Billing, Delivery or Other: "My parcel has not arrived in 10 days."
```

```
Few-shot: Classify each message as Billing, Delivery or Other.
"I was charged twice this month." -> Billing
"Do you have a store in Pune?" -> Other
"The courier left my order at the wrong gate." -> Delivery
"My parcel has not arrived in 10 days." ->
```

Expected:
```
Zero-shot title: a sensible title in whatever order the tool prefers (wording and order vary).
Few-shot title: close to "Brightway Stainless Steel Water Bottle 750 ml Blue" (brand name copied from the examples; follows the pattern).
Classification: both likely return "Delivery"; the few-shot version is more likely to return exactly that one word, in your format.
```

Say: "Zero-shot is fine for common tasks like summarising. Few-shot earns its place when you have a house style or fixed label set. Keep examples few, consistent and realistic. If the output is already right, you do not need them."

**Key point**

**Try zero-shot first; add two or three examples when the format, tone or labels keep missing.**

**Room check** `(30 sec)`

> **Ask:** "You need every product title in your company's own naming pattern. Zero-shot or few-shot?"
>
> **Answer:** Few-shot: show two or three examples of the pattern so the model copies it.

**Student try** `(3 min)`

Pick a task of yours with a fixed format, write a few-shot prompt with two examples, and run it.

Success: A prompt with two examples and an output that follows the pattern.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break, I will hand you an answer that sounds authoritative, and you will play fact-checker."

---

## SEGMENT 5 — Catching a Hallucination `(13 min)`

> Instructor note: Session 1.1 explained why hallucinations happen. This segment is the checking routine.

**Hook-in** `(30 sec)`

"In Session 1.1 we met an invented company. Now you do the checking yourself, with a method."

**Concept** `(3 min)`

Analogy: A journalist's fact-check desk. Every name, number and quote in a draft is checked against an original source before it is printed, and anything unconfirmed is cut.

**Catching a hallucination means listing each checkable name, number and citation in an answer, checking it against a trusted source you chose, and marking it confirmed, not found or contradicted.**

Why it matters: Invented entities and citations are the easiest hallucinations to find and the most damaging to send out.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Highlight checkable items"] --> B["Check each in a trusted source"]
    B --> C["Mark: confirmed / not found / contradicted"]
    C --> D["Remove anything unconfirmed"]
```

> **Say while pointing:** "Left to right is the routine: highlight, check, mark, remove."

**Implementation / Demonstration** `(6 min)`

Paste this invented passage into the chat and say "an AI wrote this".

```
According to the 2022 Global Retail AI Index published by Marlow & Finch, 63% of retailers now use AI for demand forecasting. The findings were presented by Dr. Anika Rao of the University of Leeds. The Reserve Bank of India, headquartered in Mumbai, was established in 1955 and regulates the sector.
```

Give learners 3 minutes to highlight checkable items and search a trusted source for each, then mark them.

| Item | Checked against | Expected mark |
|---|---|---|
| "2022 Global Retail AI Index" by Marlow & Finch | A web search for the title and publisher | Not found (invented for this exercise) |
| 63% figure | The report it cites | Not found, because the report is not found |
| Dr. Anika Rao, University of Leeds | The university's staff pages | Not found (invented) |
| RBI headquartered in Mumbai | The RBI website | Confirmed |
| RBI established in 1955 | The RBI website (it says 1935) | Contradicted |

Expected:
```
Confirmed: RBI headquartered in Mumbai.
Contradicted: established in 1955 (the RBI says 1935).
Not found: Marlow & Finch index, the 63% figure, Dr. Anika Rao.
Action: delete or replace every item that is not confirmed before using the text.
```

Say: "One real fact and one wrong fact sat next to invented ones, in the same confident tone. That is the point. 'Not found' does not prove an item is fake, but it does prove you cannot rely on it. If a tool gives links, open them and confirm the page says what the answer claims."

**Key point**

**Check every name, number and citation against a source you chose, and remove what you cannot confirm.**

**Room check** `(30 sec)`

> **Ask:** "You search and cannot find the report an AI cited. Can you use the statistic?"
>
> **Answer:** No: until it is confirmed in a trusted source, it is unsupported and should be removed or replaced.

**Student try** `(2 min)`

Ask any tool: "Give me one statistic about online shopping in India with its source." Then check the source.

Success: A mark of confirmed, not found or contradicted, with the place you checked.

---

## SEGMENT 6 — What Never to Share with a Public Chatbot `(13 min)`

**Hook-in** `(30 sec)`

"You now check answers coming out. The other direction matters just as much: what are you putting in?"

**Concept** `(3 min)`

Analogy: A café with an open door. You might discuss lunch plans there, but not read out your bank password or your client's contract. A public chatbot is a public space: your words leave your computer.

**Public AI chatbots handle what you type on the provider's systems, so never paste personal data, credentials or confidential work information; use placeholders instead.**

Why it matters: A careless paste can breach client trust, privacy rules and your employer's policy.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Your text"] --> B["Remove names, numbers, secrets"]
    B --> C["Public chatbot"]
    C --> D["Add real details back yourself"]
```

> **Say while pointing:** "The cleaning step sits before the chatbot, and the real details only come back on your side, after the answer."

**Implementation / Demonstration** `(6 min)`

Say: "Depending on the tool, your plan and your settings, what you type may be stored, reviewed or used to improve products. Your employer may also have rules. Treat a public chatbot as a public space."

Sort these eight snippets. Ask learners to type "safe" or "unsafe".

| Snippet | Label |
|---|---|
| "Customer Rohan Sharma, phone 98xxxxxx10, wants a refund" | Unsafe (personal data) |
| "A customer wants a refund after a late delivery" | Safe |
| "Our admin password is Blue#2024" | Unsafe (credential) |
| "Unreleased Q3 profit figure is Rs 4.2 crore, not yet announced" | Unsafe (confidential financial) |
| "Explain what a purchase order is" | Safe |
| "Full text of our client contract with Mehta Textiles" | Unsafe (confidential, client) |
| "Make this paragraph about generic team goals sound friendlier" | Safe |
| "Our proprietary pricing formula spreadsheet" | Unsafe (confidential) |

Expected:
```
Unsafe: personal contact details, password, unreleased profit figure, client contract, proprietary pricing sheet (5 of 8).
Safe: generic refund request, general explanation, generic team goals paragraph (3 of 8).
Rewrite example: "Reply to Rohan Sharma at Mehta Textiles about the Rs 4.2 crore dispute" becomes "Draft a firm but polite reply to a client about a payment dispute on a large contract" and you add the names yourself afterwards.
```

Say: "If you are unsure, do not paste. Ask your manager or check your organisation's AI policy. Placeholders almost always give you the help you need."

**Key point**

**Never paste personal data, passwords or confidential work into a public chatbot; swap in placeholders and add the real details yourself.**

**Room check** `(30 sec)`

> **Ask:** "You want help with an email to a named client about a large unpaid invoice. What do you change before pasting?"
>
> **Answer:** Replace the client name, amount and invoice details with placeholders, then add them back yourself.

**Student try** `(3 min)`

Take a message you might need help with, and rewrite it with every sensitive item replaced.

Success: A rewritten message that still gives the AI enough to help, with no names, numbers or secrets.

---

## SEGMENT 7 — Common Mistakes `(8 min)`

### Mistake 1: Using one favourite tool for every task

**Wrong:**
"I always use the same chatbot for research, slides and notes."

**Right:**
Naming the output and where the work lives, then picking the category and testing two tools.

**Why it matters:** A tool built for the job saves time and gives weaker answers fewer chances.

### Mistake 2: Comparing tools with different prompts

**Wrong:**
Typing a slightly different question into each tool and judging them.

**Right:**
Pasting the identical prompt and scoring the same questions.

**Why it matters:** Otherwise you compare your prompts, not the tools.

### Mistake 3: Believing a vendor superlative

**Wrong:**
"It says most accurate, so it must be."

**Right:**
Asking what was measured, how and where to check, then testing it yourself.

**Why it matters:** Marketing claims without a method cannot be verified.

### Mistake 4: Using few-shot with sloppy examples

**Wrong:**
Giving examples that use different formats from each other.

**Right:**
Two or three consistent, realistic examples of the exact pattern you want.

**Why it matters:** The model copies the pattern it sees, including the inconsistencies.

### Mistake 5: Trusting a citation because it looks real

**Wrong:**
Accepting a named report and a precise percentage without searching.

**Right:**
Checking every name, number and citation against a source you chose.

**Why it matters:** Invented citations look exactly like real ones.

### Mistake 6: Pasting real names and numbers "just this once"

**Wrong:**
Pasting a full client email with names, amounts and contact details.

**Right:**
Using placeholders and adding details back yourself.

**Why it matters:** Once pasted into a public tool, you cannot fully control where it goes.

**Live room check:**

> **Ask:** "A tool shows a link next to each fact. Is the fact therefore verified?"
>
> **Answer:** No: you must open the link and confirm the page really says it.

---

## SEGMENT 8 — Session Recap and Quiz `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Classify a work task into the tool category that suits it | Name the output and where the work lives, then pick writing, research, images, presentations or productivity. |
| Compare one task across three AI tools and name each trade-off | Run an identical prompt, score the same questions, and write "strength, but weakness" for each tool. |
| Classify a vendor claim as evidence or superlative | If you can check what was measured, how and where, it is evidence; otherwise it is marketing. |
| Compare zero-shot and few-shot prompting by task types | Zero-shot for common clear tasks; few-shot when you need a specific pattern, style or labels. |
| Analyze an answer for hallucinated entities and citations | List checkable items, verify against a source you chose, and mark confirmed, not found or contradicted. |
| Identify information unsafe to paste into a public chatbot | Personal data, credentials and confidential work stay out; use placeholders. |

**Rapid-fire quiz (10 questions, about 4 min; answers in the appendix):**

1. Name the two questions that identify the right tool category.
2. Which category covers turning notes in your own Notion page into action items?
3. Why must the prompt be identical when comparing tools?
4. What is a trade-off?
5. "Revolutionary and trusted by everyone": evidence or superlative?
6. Name two things a verifiable claim states.
7. What is a few-shot prompt?
8. When should you try zero-shot first?
9. Name the three marks used when checking an item.
10. Name three kinds of information never to paste into a public chatbot.

**Path forward:**
Prompt Chaining with Critique and Personas — You now know which tool to pick, how to compare it, how to check what it says and what to keep private. Next session builds on the four prompt elements to give the AI a persona, ask it to critique its own work, chain prompts together, and save a reusable template for a task you repeat.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Keep every comparison task low stakes and use invented data only.
- Free plans and trials change. Say "check in your own tool" instead of listing features, and never claim a tool is best.
- For Segment 2, learners may reach daily limits on free plans; allow two tools each rather than four.
- If a learner brings a real work document, remind them of Segment 6 before they paste it.

### Materials Checklist

- [ ] Free accounts open: ChatGPT, Claude, Gemini, Perplexity, and Notion (optional for your demo)
- [ ] Notion AI trial tested the day before, with a fallback of pasting notes into a chat tool
- [ ] Segment 5 passage ready to paste in the chat
- [ ] Segment 2 scoring table ready to paste in the chat

### Timing Contingencies

- Running short: shorten Segment 3's live sizing-up, and skip the labelling pair in Segment 4.
- Running ahead: in Segment 2, ask learners to rerun the prompt with a changed constraint; in Segment 6, have pairs write one redacted prompt each.

### Answer Key

1. What is the output, and where does the work live. 2. Productivity. 3. Otherwise differences may come from the prompt, not the tool. 4. What you gain and give up by choosing an option. 5. Superlative. 6. Any two of: what was measured, how, on what, where to check. 7. A prompt that includes a few examples of the pattern before the new request. 8. For common, clear tasks, as the first attempt. 9. Confirmed, not found, contradicted. 10. Any three of: personal data, credentials, confidential work, client contracts, unreleased financials.

### Glossary

- **Trade-off:** what you gain and give up by choosing one option.
- **Zero-shot prompt:** an instruction without examples.
- **Few-shot prompt:** an instruction plus a few examples.
- **Entity:** a named person, company, product or law.
- **Citation:** a reference to a report, article or study.
- **Verifiable claim:** a claim you could check against a method or source.
- **Placeholder:** a stand-in such as [Client] replacing real sensitive detail.
