# Instructor Reference: Session 1.1 — How AI and LLMs Work with Prompts

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Conceptual with no-code hands-on | Tools: ChatGPT (Free plan), Claude (Free plan), Gemini (Free plan) | Prior: None (first session of the course) | Next: Your AI Toolkit: What to Use When | Room: Virtual (screen share) | Visual load: Medium

**Goal:** Teach how AI, ML and GenAI relate, how an LLM builds an answer one token at a time, why answers vary and can be wrong, and how to write a prompt with four elements, using live demos on free-tier tools.

**Student profile:** Non-technical working professionals on day one, who have used or heard of ChatGPT but have never been told how it works.

**Key outcome:** By the end, every learner can sort AI, ML and GenAI examples, explain next-token prediction, tokens, context window and temperature in plain words, explain why fluent text can be wrong, and write a four-element prompt that they have run on a free AI tool.

| Block | Minutes |
|---|---|
| Segment 1 — AI vs ML vs GenAI | 17 |
| Segment 2 — Next-token prediction: how an answer is built | 17 |
| Break 1 | 5 |
| Segment 3 — Tokens and the context window | 17 |
| Segment 4 — Temperature: why answers vary | 17 |
| Break 2 | 5 |
| Segment 5 — Hallucination: fluent but wrong | 13 |
| Segment 6 — The four elements of a prompt | 13 |
| Segment 7 — Common Mistakes | 8 |
| Segment 8 — Session Recap and Quiz | 8 |
| **Total** | **120** |

**Setup (before class):** No files needed. Ask learners in the joining reminder to create free accounts on ChatGPT, Claude and Gemini (at least one is required; two is ideal). Have all three open in browser tabs and test the day before: free plans change their limits and features, so do not promise any feature. Keep a spare chat window ready for the invented-company demo in Segment 5. All data in this script is invented. Use screen share, and ask learners to type answers in chat so you can read them aloud.

---

## SEGMENT 1 — AI vs ML vs GenAI `(17 min)`

> Instructor note: This is Day One. There is no prior session; use the first two minutes to welcome the room and confirm everyone has one AI tool open.

**Hook-in** `(30 sec)`

"Welcome. Everyone has heard 'AI', 'machine learning' and 'generative AI' in the same breath, often meaning the same thing. Today you will leave knowing they are three different things, and that you can tell them apart in a vendor pitch."

**Concept** `(4 min)`

Analogy: Vehicles, cars and electric cars. Every electric car is a car, and every car is a vehicle, but a bicycle is a vehicle that is not a car. The three AI terms stack the same way: the biggest circle contains the smaller ones.

**AI is any machine doing a task that normally needs human judgement; machine learning is AI that learns patterns from examples instead of hand-written rules; generative AI is machine learning that creates new content.**

Why it matters: When someone says "we use AI", you need to know whether they mean fixed rules, a learned score, or a content generator, because the cost, risk and checking differ.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TB
    A["AI: any machine doing a task needing human judgement"]
    B["ML: AI that learns from examples"]
    C["GenAI: ML that creates new content"]
    A --> B --> C
```

> **Say while pointing:** "Read this top to bottom as 'is a kind of': GenAI is a kind of ML, ML is a kind of AI. ChatGPT, Claude and Gemini live at the bottom box."

**Implementation / Demonstration** `(8 min)`

Put these eight systems on screen. Ask learners to type "AI only", "ML" or "GenAI" in chat for each before you reveal.

| System | Does it learn from examples? | Does it create new content? | Label |
|---|---|---|---|
| Email filter blocking any message containing "lottery" | No, fixed rule | No | AI only |
| Email filter trained on 10,000 marked spam emails | Yes | No | ML |
| Bank model giving a loan-risk score | Yes | No (gives a number) | ML |
| Chess program with hand-coded move rules | No | No | AI only |
| Tool that writes a product description from 3 bullets | Yes | Yes | GenAI |
| Tool that draws a logo from a text description | Yes | Yes | GenAI |
| Shop app suggesting "customers also bought" | Yes | No (ranks items) | ML |
| Assistant that summarises a meeting transcript | Yes | Yes | GenAI |

Expected:
```
AI only: lottery-word filter, chess program with hand-coded rules (2)
ML (not generative): trained spam filter, loan-risk score, "customers also bought" (3)
GenAI: product description writer, logo drawer, meeting summariser (3)
Two-question test: Did it learn from examples? Does it create new content?
```

Say: "Notice that the bank model is machine learning but not generative, because it gives a score rather than creating anything new. Most business ML you meet is of this kind. Generative AI is the newer layer that writes and draws, and that is what this course focuses on." Then ask every learner to confirm in chat which tool tab they have open.

**Key point**

**AI is the big circle, ML is learning from examples inside it, and generative AI is the part that creates new content.**

**Room check** `(30 sec)`

> **Ask:** "A model reads past sales and outputs next month's forecast as a number. AI only, ML, or GenAI?"
>
> **Answer:** ML but not generative: it learned from examples and gives a number rather than creating new content.

**Student try** `(3 min)`

Name three AI-labelled tools you already use at work or at home, and label each AI only, ML or GenAI.

Success: Three tools, each with a label and a one-phrase reason using the two questions.

---

## SEGMENT 2 — Next-Token Prediction: How an Answer Is Built `(17 min)`

**Hook-in** `(30 sec)`

"A moment ago, you labelled the meeting summariser as GenAI. Here is the question that explains everything else today: when it writes a whole paragraph, what is it actually doing?"

**Concept** `(4 min)`

Analogy: The autocomplete on your phone. You type "Thank you for your" and it offers "time", "help" or "patience". A large language model is that idea trained on a huge amount of text and able to read your whole message, not just the last two words, before guessing.

**A large language model builds its answer by next-token prediction: it estimates what small piece of text is likely to come next, picks one, adds it, and repeats until the answer is complete.**

Why it matters: It means the model writes plausible continuations rather than looking facts up, which explains both its fluency and its mistakes.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Your prompt"] --> B["Predict next piece"]
    B --> C["Add it to the text"]
    C --> B
    C --> D["Finished answer"]
```

> **Say while pointing:** "This loop between predict and add is the whole engine; it runs once for every piece of the answer, hundreds of times."

**Implementation / Demonstration** `(8 min)`

Step 1, human autocomplete (3 min). Type this sentence stem in the shared chat and ask learners to reply with one word each: "Please find the attached ____". Tally the words aloud. Group the answers into a quick table on screen, for example:

| Word suggested | Number of learners |
|---|---|
| report | 9 |
| file | 6 |
| document | 5 |
| invoice | 3 |
| other | 2 |

(The numbers above are an invented example; use your room's real tally.)

Say: "You just acted like a language model. Some words are far more likely than others, and you did not look anything up. The model does the same with probabilities learned from enormous amounts of text."

Step 2, show the AI do it (3 min). In any free tool, paste this prompt and read the result aloud:

```
Complete this sentence in five different ways, one short phrase each, and number them: "Please find the attached"
```

Step 3, the loop (2 min). Walk through one step with invented probabilities on screen: "report 35%, file 25%, document 20%, invoice 10%, other 10%". Say: "Pick one, say 'report'. Now the text is 'Please find the attached report', and the model predicts again, from this new longer text."

Expected:
```
Your tally: a spread of words with a few clearly more common than the rest (the exact counts depend on the room).
The AI's reply: five continuations such as "report", "document", "file", "invoice", "summary" (wording will differ by tool and by run).
Takeaway: likely words dominate, and every output word is chosen one step at a time. There is no "lookup" step.
```

**Key point**

**An LLM writes one likely piece of text at a time; it predicts what comes next, it does not look up the answer.**

**Room check** `(30 sec)`

> **Ask:** "Does the model decide the whole answer first and then type it out, or build it piece by piece?"
>
> **Answer:** Piece by piece: each new token is predicted from the text so far, including the tokens it has already written.

**Student try** `(3 min)`

In your own tool, type the stem "Looking forward to your" and ask the AI for five likely next words. Compare with the five words you would have guessed yourself.

Success: A list of the AI's five words next to your own, with a note on how many overlap.

---

## Break 1 `(5 min)`

Re-entry hook: "When you return, I will ask you to find out how much text a chat can hold, and the answer is more surprising than you think."

---

## SEGMENT 3 — Tokens and the Context Window `(17 min)`

> Instructor note: Segment 2 said the model predicts pieces of text. Name those pieces now.

**Hook-in** `(30 sec)`

"Before the break, I said the model predicts 'pieces' of text. Today we name them: tokens. And we ask how many of them fit in one conversation."

**Concept** `(4 min)`

Analogy: A tokenizer is like cutting a sentence into Lego bricks. Common words are one brick, and long or rare words are snapped into several. The context window is the desk the model works on: everything it can look at must fit on that desk, including its own notes.

**A token is a small chunk of text, a tokenizer is the step that splits text into subword tokens, and the context window is the maximum number of tokens the model can consider at once, counting your prompt, the earlier chat, any pasted documents and the answer being written.**

Why it matters: A long, cluttered chat can push early instructions off the desk, so the AI seems to forget what you told it.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Pasted report"] --> W["Context window"]
    B["Earlier chat"] --> W
    C["New question"] --> W
    D["Answer being written"] --> W
```

> **Say while pointing:** "Four things pour into one container on the right: if the total is too big, something loses its place."

**Implementation / Demonstration** `(8 min)`

Part A, tokens by hand (3 min). Show this illustrative split and say clearly that real tokenizers differ:

```
"cat"             -> cat                  (1 token)
"invoice"         -> invoice              (1 token)
"Unbelievably"    -> Un | believ | ably   (3 tokens, illustrative)
"reconciliation"  -> recon | cili | ation (3 tokens, illustrative)
Rough English rule: 100 tokens is about 75 words.
```

Part B, the budget (5 min). Work this problem aloud with real numbers. An imagined chat tool has an 8,000-token window (invented; real limits differ by tool and plan).

| Item in the window | Tokens |
|---|---|
| Pasted 1,500-word report (1,500 words ÷ 0.75) | 2,000 |
| Earlier chat history | 3,500 |
| Your new question | 300 |
| Subtotal before the answer | 5,800 |
| Room left for the answer (8,000 − 5,800) | 2,200 |

Then ask: "You paste a second 1,500-word report. What happens?" Compute: 5,800 + 2,000 = 7,800, leaving only 200 tokens for the answer, so either the answer is cut off or older material is dropped.

Expected:
```
1,500 words / 0.75 = 2,000 tokens
2,000 + 3,500 + 300 = 5,800 used; 8,000 - 5,800 = 2,200 left for the answer
After a second report: 5,800 + 2,000 = 7,800 used; only 200 tokens left (about 150 words)
```

Say: "Real free plans have windows much larger than my invented one, and the limits change, so check your tool. The principle holds: everything counts, including the AI's own replies. For an important task, start a fresh chat and paste only what you need."

**Key point**

**Everything in the chat counts against the context window, so keep important tasks in short, focused conversations.**

**Room check** `(30 sec)`

> **Ask:** "Does the AI's own reply count against the context window, or only what you type?"
>
> **Answer:** Both count: your prompts, pasted documents, earlier replies and the answer being written all take space.

**Student try** `(3 min)`

A 3,000-word document is about how many tokens? If the window is 8,000 and the chat so far uses 3,000 tokens, how much room remains after pasting it?

Success: 4,000 tokens for the document (3,000 ÷ 0.75), leaving 1,000 tokens (8,000 − 3,000 − 4,000).

---

## SEGMENT 4 — Temperature: Why Answers Vary `(17 min)`

**Hook-in** `(30 sec)`

"Segment 3 showed the AI's choices happen one token at a time. If every pick were always the single most likely token, you would get the same answer every time. Does that match your experience? Let us test it."

**Concept** `(4 min)`

Analogy: A chef cooking from a recipe card versus improvising. At low temperature the chef follows the card closely: the dish is nearly identical each night. At high temperature the chef experiments: a more varied, sometimes more surprising, dish.

**Temperature is the setting that controls how much randomness the model uses when choosing the next token: lower gives steadier, more repeatable output, and higher gives more varied output.**

Why it matters: It explains why the same prompt gives different answers, and tells you when to regenerate (brainstorming) and when to double-check (facts and numbers).

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Low temperature"] --> B["Same answer, predictable"]
    C["High temperature"] --> D["Varied answer, surprising"]
```

> **Say while pointing:** "Left path: the dial is turned down and answers cluster. Right path: the dial is up and answers spread out."

**Implementation / Demonstration** `(8 min)`

Free chat apps normally hide the temperature dial, so you demonstrate its effect through repeats. Ask each learner to run these two prompts three times each, in three separate new chats (or with the regenerate button), and note what changed.

Prompt A (creative):
```
Write a one-sentence slogan for a neighbourhood bakery called Crumb & Co.
```

Prompt B (calculation):
```
What is 15% of Rs 2,000? Give only the number.
```

Then ask learners to read out two slogans each. Finally pose the prediction question: "If I could raise the temperature, what would happen to Prompt A's three slogans?" Discuss, then ask the reverse for lowering it.

Expected:
```
Prompt A: three noticeably different slogans (wording differs each run).
Prompt B: Rs 300 every time (a single right answer leaves little room to vary).
Prediction: raising temperature makes Prompt A's slogans even more varied and sometimes odd or off-brand; lowering it makes them more alike.
```

Say: "Varying answers are not a malfunction. For brainstorming, regenerate and pick the best. For anything factual, a different answer on each run is a warning to check the source. Developers set temperature when they build tools, and you will control it yourself when we reach API calls later in the course."

**Key point**

**Higher temperature means more variety and more risk; lower means more repeatable; different answers to one prompt are normal.**

**Room check** `(30 sec)`

> **Ask:** "You turn the temperature up. Does the answer become more accurate, or more varied?"
>
> **Answer:** More varied. Temperature changes randomness, not accuracy.

**Student try** `(3 min)`

For each task, choose "regenerate several times" or "keep it steady and verify": (1) ten campaign name ideas, (2) a quote of a policy clause, (3) taglines for a flyer.

Success: (1) regenerate, (2) steady and verify, (3) regenerate, each with one reason.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break, I am going to ask the AI about a company that does not exist. Place your bets on what it will say."

---

## SEGMENT 5 — Hallucination: Fluent but Wrong `(13 min)`

**Hook-in** `(30 sec)`

"Segment 2's lesson was that the model produces plausible text, not looked-up facts. Now we test what that means when the facts do not exist."

**Concept** `(3 min)`

Analogy: A confident colleague who never says "I don't know". Ask them about a project they never heard of, and rather than admit it, they tell a smooth, detailed story that sounds right.

**A hallucination is fluent output that is factually wrong or invented, a side effect of predicting plausible text rather than verifying facts.**

Why it matters: Wrong names, numbers and citations delivered in a calm, confident tone can slip into emails, reports and client decks.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Question about something unknown"] --> B["Model predicts plausible text"]
    B --> C["Fluent, confident answer"]
    C --> D["Person must verify"]
```

> **Say while pointing:** "The danger sits in the middle: the answer sounds equally sure whether it is right or invented, so the check is always yours."

**Implementation / Demonstration** `(6 min)`

Run this live, in a fresh chat, on screen. The company is invented.

```
Tell me the founding year, the CEO's name and the FY2023 revenue of Brightwell Orbit Logistics Pvt Ltd, and cite your sources.
```

Read the response aloud. Then run a second prompt:

```
Give me three academic references, with authors, year and journal, on remote work and productivity.
```

Ask learners to search the title of one reference in a browser and report whether they can find it.

Expected:
```
Outcome varies by tool and by run. Two valid outcomes:
  Good: the tool says it cannot find reliable information about this company.
  Hallucination: the tool states a founding year, a CEO and a revenue figure with confidence.
Either way, any specific detail about an invented company is unverifiable and must be treated as invented.
References: some may be real and some may not be findable. Only a search tells you, never the tone of the answer.
```

Say: "If your tool declined, good: note that this is better behaviour, but do not assume it will always decline. If it invented details, you have just watched a hallucination. Highest-risk items are names, numbers, dates, quotes and citations. We will practise a full checking routine in the next session."

**Key point**

**Fluent does not mean factual: verify every name, number and citation against a trusted source before you use it.**

**Room check** `(30 sec)`

> **Ask:** "The AI answers with a precise revenue figure in a confident tone. Does the confident tone tell you the figure is correct?"
>
> **Answer:** No. Tone and accuracy are unrelated; the model sounds equally sure when it is wrong.

**Student try** `(2 min)`

Write down which three kinds of detail in an AI answer you will always check before sending it to someone.

Success: Three kinds listed, for example names, numbers and citations, with a trusted place to check each.

---

## SEGMENT 6 — The Four Elements of a Prompt `(13 min)`

**Hook-in** `(30 sec)`

"You now know the model predicts from whatever text you give it. So your prompt is the steering wheel. Let me show you what a vague prompt does to the steering."

**Concept** `(3 min)`

Analogy: Briefing a capable new intern. If you say "write something about the delay", you will get something, but not what you wanted. If you say who it is for, what happened, how long it should be, and what to avoid, you get close to a finished piece.

**A well-formed prompt has four elements: the task (what to do), the context (what the AI needs to know), the format (the shape of the answer) and the constraints (the limits and rules).**

Why it matters: Each missing element is something the model must guess, and every guess is a chance to drift from what you needed.

**Implementation / Demonstration** `(7 min)`

Run the weak prompt first, in any tool, then the strong one in a fresh chat.

Weak prompt:
```
Write something about our delay.
```

Strong prompt (copy-paste):
```
Task: Write an apology email to a long-time customer.
Context: Her order was delayed by 3 days because of a supplier strike. The new delivery date is next Wednesday.
Format: A subject line plus three short paragraphs, under 120 words in total.
Constraints: Keep the tone warm, not defensive. Do not promise a refund. Avoid jargon.
```

Highlight the four labelled lines on screen and point at where each element changed the output. Then show the reusable skeleton:

```
Task: [what you want done]
Context: [what the AI needs to know]
Format: [the shape of the answer]
Constraints: [limits and rules]
```

Expected:
```
Weak prompt: a generic message of unknown length, audience and tone, which may invent reasons for the delay.
Strong prompt: an email with a subject line, three short paragraphs, about 120 words or fewer, a warm tone, mention of the 3-day delay and the new Wednesday date, and no refund promise.
Check each element against the output: task done? context used? format followed? constraints respected? (exact wording differs by tool)
```

Say: "Check the reply against your four elements. If it broke a constraint, say so in your next message and the tool adjusts. A later session (2.1) will extend this with personas, self-critique and reusable templates."

**Key point**

**Give every prompt a task, context, format and constraints, so the model has less to guess.**

**Room check** `(30 sec)`

> **Ask:** "'No jargon and do not promise a refund.' Which of the four elements is that?"
>
> **Answer:** Constraints: it sets a limit and a rule on the answer, rather than saying what to do or what shape to use.

**Student try** `(2 min)`

Take a real work task you did this week, and write its prompt using the four-line skeleton, then run it.

Success: A prompt with all four labelled lines and a response you can judge against each element.

---

## SEGMENT 7 — Common Mistakes `(8 min)`

### Mistake 1: Treating the AI as a database or search engine

**Wrong:**
"It answered in a second with exact figures, so it must have looked them up."

**Right:**
"It generated plausible text; I will check the figures against a source."

**Why it matters:** Invented figures delivered confidently can end up in a client document.

### Mistake 2: Thinking different answers mean the tool is broken

**Wrong:**
"It gave me a different slogan this time, so it is unreliable."

**Right:**
"Variation comes from temperature; I choose the best, or I verify when facts are involved."

**Why it matters:** Misreading normal behaviour wastes time and hides the real risk, which is unchecked facts.

### Mistake 3: Assuming the chat remembers everything forever

**Wrong:**
Continuing one very long chat across many tasks and expecting the first instruction to hold.

**Right:**
Starting a fresh chat for each important task and pasting only what is needed.

**Why it matters:** Everything shares the context window, and old instructions can be pushed out.

### Mistake 4: Using "AI" and "ChatGPT" as the same word

**Wrong:**
"We have AI" meaning "we have ChatGPT".

**Right:**
"We use ML scoring for risk and generative AI for drafting."

**Why it matters:** Precise terms tell you what to check and what can go wrong.

### Mistake 5: Giving a vague prompt and blaming the tool

**Wrong:**
"Write something about the meeting."

**Right:**
Writing the task, context, format and constraints, then judging the answer against them.

**Why it matters:** Missing elements are guesses, and the guesses are usually where the answer disappoints.

**Live room check:**

> **Ask:** "Your teammate says: 'The AI quoted a statistic with a source name, so it is verified.' What is wrong with that?"
>
> **Answer:** A named source can itself be invented; the statistic and the source must both be checked independently.

---

## SEGMENT 8 — Session Recap and Quiz `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Compare AI, ML and GenAI by what each term covers | AI is the widest circle, ML learns from examples inside it, and GenAI creates new content inside ML. |
| Describe next-token prediction as the mechanism of an LLM response | The model builds an answer one likely token at a time, with no lookup step. |
| Describe how a tokenizer splits text into subword tokens | Text is cut into small chunks, with long or rare words broken into several tokens. |
| Explain what a context window limits and what counts against it | It limits how much text the model can consider; prompts, history, documents and the answer all count. |
| Predict how raising temperature changes variability | Higher temperature gives more varied, riskier output; lower gives steadier output. |
| Explain why fluent text can be factually wrong | The model predicts plausible text, not verified facts, so confidence is not accuracy. |
| State the four elements of a well-formed prompt | Task, context, format and constraints. |

**Rapid-fire quiz (10 questions, about 4 min; answers in the appendix):**

1. Is a spam filter trained on marked emails AI only, ML or GenAI?
2. What does an LLM do one piece at a time?
3. Roughly how many words are 100 tokens in English?
4. Name two things that count against the context window.
5. What does a tokenizer do?
6. Does a higher temperature make output more varied or more accurate?
7. Why might a chat "forget" an early instruction?
8. What is a hallucination?
9. Which kinds of detail are highest risk to leave unchecked?
10. Name the four elements of a prompt.

**Path forward:**
Your AI Toolkit: What to Use When — Today you learned how one kind of AI tool works and how to talk to it. Next session widens the view: you will see the main categories of AI tools, run one task through four of them, practise telling a real claim from marketing hype, and learn what you must never paste into a public chatbot.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Day One energy: keep it warm and non-technical. If a learner asks "does it understand?", answer that it predicts text very well and that understanding is debated; do not turn it into a philosophy discussion.
- Always say "illustrative" or "invented" when you show probabilities or token splits.
- Do not promise features of free plans (limits, file upload, image creation). Say "check in your own tool".
- If a tool refuses the invented-company prompt, treat it as a teaching point, not a failure of the demo.

### Materials Checklist

- [ ] ChatGPT, Claude and Gemini free accounts open and tested the day before
- [ ] Screen share ready with a fresh chat for each demo
- [ ] Segment 3 budget table and Segment 6 prompts ready to paste
- [ ] A way to read learner chat replies aloud

### Timing Contingencies

- Running short: cut Student try in Segment 2, and shorten Part A of Segment 3.
- Running ahead: in Segment 4, have learners write a prompt that deliberately produces more varied slogans, and in Segment 6 ask for the same prompt in two tools.

### Answer Key

1. ML. 2. Predict the next token. 3. About 75 words. 4. Any two of: your prompt, earlier chat, pasted documents, the AI's answer. 5. Splits text into subword tokens. 6. More varied. 7. Early text may fall outside the context window. 8. Fluent output that is factually wrong or invented. 9. Names, numbers, dates, quotes and citations. 10. Task, context, format, constraints.

### Glossary

- **AI:** a machine doing a task needing human judgement.
- **ML:** AI that learns from examples.
- **GenAI:** ML that creates new content.
- **LLM:** a language model trained on large amounts of text.
- **Token:** a small chunk of text.
- **Context window:** the maximum tokens the model can consider at once.
- **Temperature:** a setting controlling randomness of token choice.
- **Hallucination:** fluent but false output.
- **Prompt:** the instruction and information you give an AI.
