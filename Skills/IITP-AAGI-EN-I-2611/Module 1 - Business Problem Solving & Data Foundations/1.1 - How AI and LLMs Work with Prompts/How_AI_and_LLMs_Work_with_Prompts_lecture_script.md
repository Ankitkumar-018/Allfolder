# Instructor Reference: Session 1.1 — How AI and LLMs Work with Prompts

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Conceptual + Tool | Tools: ChatGPT (Free plan), Claude (Free plan), Gemini (Free plan) | Prior: First session of the course | Next: Analytics Workflow with Metrics and KPIs | Visual load: Low to Medium | Room: Virtual (screen share)

**Goal:** Get students to explain, in plain words, what AI, machine learning, and generative AI are, how a large language model (LLM) produces an answer one token at a time, why answers vary and can be wrong, and how to write a prompt with four elements.

**Student profile:** Working professional with no coding yet. Has typed questions into ChatGPT or a similar tool, sometimes with great results and sometimes with confident nonsense, and has no mental model of why.

**Key outcome:** By the end, every student can name the four elements of a prompt, write one for a real work task, run it in a free chat tool, and check the answer for the kinds of mistakes an LLM makes.

| Block | Minutes |
|---|---|
| Segment 1 — AI vs ML vs GenAI | 18 |
| Segment 2 — Next-token prediction and tokens | 18 |
| Break 1 | 5 |
| Segment 3 — Context window and temperature | 18 |
| Segment 4 — Hallucination | 18 |
| Break 2 | 5 |
| Segment 5 — The four elements of a prompt (hands-on in a free chat tool) | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap (with 10-question quiz) | 8 |
| **Total** | **120** |

**Setup (virtual room):** Before class, each student opens one free chat tool in a browser tab (ChatGPT, Claude, or Gemini; any one is fine). You share your screen with one tool open. Ask students to turn on gallery view so you can see who is typing.

**Important note for the instructor on live outputs:** An LLM does not give the same answer twice. Never promise the exact text a tool will return. In this script, "Expected" for a chat tool describes what to check in the answer, not exact wording. Do not read out a pre-written answer as if the tool said it. All numbers in the worked examples below were computed by hand or in Python and are exact; the "probabilities" in Segment 2 and 3 are teaching numbers, not taken from a real model.

---

## SEGMENT 1 — AI vs ML vs GenAI `(18 min)`

> Instructor note: First session of the course, so there is no prior session to acknowledge. Start from the student's own experience of using chat tools.

**Hook-in** `(30 sec)`

"Raise a hand in the video if you have typed a question into ChatGPT, Claude, or Gemini. Now keep it up if someone at work has called that 'AI' and someone else called it 'machine learning' and you nodded without knowing the difference. Today we fix that."

**Concept** `(4 min)`

Analogy: Think of a large restaurant group. "Cooking" is the whole field: anything that turns ingredients into food. "Following recipes learned from watching thousands of meals" is a narrower way of cooking. "Inventing a brand new dish on request" is narrower still. Each term sits inside the one before it.

**Artificial intelligence (AI) is the broad field of making machines do tasks that normally need human intelligence; machine learning (ML) is the part of AI where the system learns patterns from example data instead of following hand-written rules; generative AI (GenAI) is the part of ML that creates new content such as text, images, or code.**

Why it matters: When a vendor says "AI-powered", you can now ask which of the three they mean, and that tells you what it can and cannot do.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TB
    subgraph AI["AI: machines doing tasks that need intelligence"]
        subgraph ML["ML: learns patterns from example data"]
            GEN["GenAI: creates new text, images, code"]
        end
    end
```

> **Say while pointing:** "The big outer box is AI, the middle box is ML, and the small inner box is GenAI. ChatGPT, Claude, and Gemini live in the inner box, but most of the AI in your bank and your food app lives in the middle box."

**Implementation / Demonstration** `(8 min)`

Worked example with real business numbers. A food delivery app wants to decide when to refund a late order.

- Rule version (no learning): "If delivery is more than 30 minutes late, refund ₹100." A person wrote the rule. It never changes unless a person edits it.
- ML version: The app shows a model 2,00,000 past deliveries, each with distance, weather, time of day, and whether the customer complained. The model learns the pattern itself and predicts "this order is likely to be late, with 80% chance". Nobody wrote the 80%.
- GenAI version: A model reads the customer's angry message and writes a polite reply in Hindi or English.

Now run the sorting game. Show this table with the last column hidden, ask students to type A (AI only), M (ML), or G (GenAI) in chat, then reveal.

| # | Example | Answer | Why |
|---|---|---|---|
| 1 | A checkout rule: "cart above ₹500 gets free delivery" | None (plain software rule) | A person wrote a fixed rule; nothing is learned |
| 2 | Gmail spam filter trained on millions of emails | M | Learns spam patterns from examples |
| 3 | App predicting delivery time from 2,00,000 past deliveries | M | Predicts a number from learned patterns |
| 4 | ChatGPT drafting an apology email | G | Creates new text |
| 5 | A tool that makes a product photo from a text description | G | Creates a new image |
| 6 | A chess program searching moves using hand-written scoring rules | A (not M) | Classic AI, rules written by people |
| 7 | A bank model scoring each payment for fraud risk | M | Learns from labelled past fraud |
| 8 | A tool that summarises 40 customer reviews into 5 bullets | G | Creates new text from text |

Expected:
```
Most of the room gets 2, 3, 7 right as M and 4, 5, 8 right as G.
Items 1 and 6 cause debate. That debate is the learning moment.
```

Say: "Item 1 is the one people get wrong. A rule is not learning. It is just software. Also notice that GenAI is a type of ML, so item 4 is technically all three, but we label it by the most specific box. Here is the pattern for the whole course: AI is the big idea, ML learns from data, GenAI makes new content."

**Key point**

**AI is the whole field, ML learns patterns from examples, and GenAI is the part of ML that creates new content.**

**Room check** `(30 sec)`

> **Ask:** "A tool predicts next month's sales from the last three years of sales data. AI, ML, or GenAI?"
>
> **Answer:** ML (and so also AI). It learns a pattern from data and predicts a number; it does not create new content.

**Student try** `(3 min)`

In chat, write one tool from your own workplace and place it in AI, ML, or GenAI, with one sentence of reason.

Success: The student names a real tool and gives a reason that mentions either "fixed rules", "learns from data", or "creates new content".

---

## SEGMENT 2 — Next-Token Prediction and Tokens `(18 min)`

**Hook-in** `(30 sec)`

"You said ChatGPT 'knows' things. Let us look at what it actually does when you press Enter, and the answer is smaller and stranger than most people expect."

**Concept** `(4 min)`

Analogy: The suggestion bar on your phone keyboard. You type "Happy" and it offers "birthday". An LLM is that suggestion bar trained on a huge amount of text and run again and again, one word-piece after another, until the answer is complete.

**Next-token prediction is the mechanism by which a large language model (LLM) builds a response: given all the text so far, it calculates a probability for every possible next token, picks one, adds it to the text, and repeats.**

Then the second idea. Before the model sees your text, a tokenizer cuts it into pieces.

**A token is a small piece of text, often a whole short word or part of a longer word, and a tokenizer is the program that splits text into these subword tokens.**

Why it matters: Everything an LLM does, including its mistakes, its cost, and its limits, is counted in tokens and produced one token at a time.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Your text so far"] --> B["Model scores every possible next token"]
    B --> C["One token is chosen"]
    C --> D["Token added to the text"]
    D --> B
```

> **Say while pointing:** "Follow the arrow around the loop: score, choose, add, and go back to the start. The answer you read is this loop run a few hundred times."

**Implementation / Demonstration** `(8 min)`

Part A, next-token with real numbers. These probabilities are teaching numbers, not from a real model. The prompt text so far is: "The delivery partner reached the ___"

| Candidate next token | Probability |
|---|---|
| address | 64.4% |
| restaurant | 23.7% |
| gate | 8.7% |
| moon | 3.2% |
| Total | 100.0% |

Walk through it: "The model does not know what a delivery partner is. It has seen millions of sentences, and in those 'address' followed this phrase most often. Notice 'moon' still has a small chance. Nothing is impossible, just unlikely." Add the chosen token ("address") to the text and say the loop now starts again with a new, longer sentence.

Part B, tokens. Show this illustrative split. Real tokenizers split differently, so say "something like this".

| Text | Illustrative tokens | Count |
|---|---|---|
| Order two plates of biryani | Order, two, plates, of, bir, yani | 6 tokens for 5 words |
| unbelievable | un, believ, able | 3 tokens for 1 word |

Rules of thumb for English: 1 token is about 4 characters, or about three quarters of a word. So 1,000 tokens is roughly 750 words, and a 600-word email is about 600 / 0.75 = 800 tokens. Text in Hindi and other Indian languages usually breaks into more tokens per word than English, so the same message uses more of the model's budget.

Expected:
```
Students can say: "The model picks one token at a time from a list of probabilities."
Students can say: "A token is smaller than a word sometimes."
Check: 600-word email is about 800 tokens.
```

Say: "Two lessons. One, the model is choosing, not looking things up. Two, text is counted in tokens, not words. Free tools do not show you the token count, so use the rule of thumb."

**Key point**

**An LLM writes by choosing one likely token at a time, and it measures everything in tokens, not words.**

**Room check** `(30 sec)`

> **Ask:** "Roughly how many tokens is a 300-word English paragraph?"
>
> **Answer:** About 400 tokens (300 divided by 0.75).

**Student try** `(3 min)`

Take the sentence "Please share the monthly sales report" (6 words). Estimate its token count with the rule of thumb and say whether it is a little above or below the word count.

Success: Estimate is about 8 tokens (6 / 0.75), above the word count; any answer from 7 to 9 with "above the word count" is accepted.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: two things that explain why the same question can get different answers on different days. One is a memory limit and one is a dice roll."

---

## SEGMENT 3 — Context Window and Temperature `(18 min)`

**Hook-in** `(30 sec)`

"Before the break we said the model builds the answer token by token. Two questions fall out of that. How much text can it keep in view, and does it always choose the most likely token?"

**Concept** `(4 min)`

Analogy for the window: A whiteboard in a meeting room. Everything the model can use must be written on the board. The board has a fixed size. When it is full, the oldest notes get wiped to make space, and the model cannot see what was wiped.

**The context window is the maximum number of tokens an LLM can hold in view at once, and it counts your prompt, any pasted documents, the earlier conversation, and the reply the model is writing.**

Analogy for temperature: A chef's mood dial. At low setting the chef cooks the same trusted recipe every time. At high setting the chef experiments, sometimes brilliantly, sometimes oddly.

**Temperature is a setting that controls how much randomness the model uses when choosing the next token: low temperature almost always picks the most likely token, high temperature spreads the choice across more tokens, so answers vary more.**

Why it matters: A full window explains "it forgot what I told you earlier", and temperature explains "I asked twice and got two different answers".

**Implementation / Demonstration** `(8 min)`

Part A, window arithmetic. Use an 8,000-token window. This is a small teaching size, since real models have much larger windows, but the arithmetic is the same.

| Item | Tokens |
|---|---|
| Window size | 8,000 |
| Your instructions | 1,200 |
| Pasted customer feedback document | 5,000 |
| Reply you want (reserve) | 1,000 |
| Space left over (8,000 − 1,200 − 5,000 − 1,000) | 800 |

Say: "If the document were 6,500 tokens instead, we would be 700 over. The tool would either refuse, cut the start of the text, or lose the oldest chat messages. A 5,000-token document is roughly 3,750 words. Also remember, in a long chat every earlier message sits on the board too."

Part B, temperature with the same teaching numbers, using the "delivery partner reached the ___" example. The table shows how the chance of each token changes. These were computed from a standard formula applied to made-up scores, so they are exact for the example but not from a real model.

| Token | Temperature 0.2 | Temperature 1.0 | Temperature 2.0 |
|---|---|---|---|
| address | 99.3% | 64.4% | 45.5% |
| restaurant | 0.7% | 23.7% | 27.6% |
| gate | 0.0% | 8.7% | 16.7% |
| moon | 0.0% | 3.2% | 10.2% |

Say: "Look at the 'address' row. At 0.2 it wins almost every time, so the answer is nearly the same on every run. At 2.0 it wins less than half the time and 'moon' gets one chance in ten. Raising temperature raises variability. Free chat apps hide this dial, but it is the reason two runs of the same prompt differ. Low temperature suits tasks with one right answer; higher temperature suits brainstorming."

Live demo, tool step. Open your free chat tool and paste exactly:

```
Suggest a catchy name for a new cloud kitchen that sells South Indian breakfast in Pune. Give only one name.
```

Press Enter, then use the regenerate or retry option (or open a new chat and paste again) twice more.

Expected:
```
Do not predict exact names. Check: you get three answers, and at least two of the three differ.
That is variability from sampling, not a bug.
```

**Key point**

**The context window is the model's whiteboard, and temperature is how adventurous it is when choosing each token.**

**Room check** `(30 sec)`

> **Ask:** "Your finance team wants the same summary of a policy every time. Do you want low or high temperature?"
>
> **Answer:** Low, because low temperature makes the output more repeatable.

**Student try** `(3 min)`

In your own chat tool, paste the cloud kitchen prompt, retry it once, and type in the Zoom chat the two names you got.

Success: Two names are posted; the student states whether they matched or differed. Most will differ.

---

## SEGMENT 4 — Hallucination `(18 min)`

**Hook-in** `(30 sec)`

"A moment ago the chosen word was 'address' with 64.4% and 'moon' with 3.2%. The model was never checking what is true, only what is likely. Hold that thought, because it is the root of the most important risk of the course."

**Concept** `(4 min)`

Analogy: A very confident new joiner who hates saying "I don't know". Ask them for last quarter's churn number and, instead of admitting they lack it, they give a smooth, believable figure. It sounds right. It is not from any report.

**A hallucination is fluent, confident text from an LLM that is factually wrong or made up, and it happens because the model predicts likely-sounding tokens rather than looking up verified facts.**

Why it matters: In analytics, a made-up number or a fake source in a report that goes to your manager can cost you credibility, so you must verify anything that matters.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Question with no known answer"] --> B["Model still must produce next tokens"]
    B --> C["Most likely-sounding tokens chosen"]
    C --> D["Fluent answer that may be false"]
```

> **Say while pointing:** "The model has no 'stop, I don't know' branch by default. It always keeps choosing tokens, and the result sounds fluent either way."

**Implementation / Demonstration** `(8 min)`

Part A, a made-up company. Tell students plainly: "QuickBite Foods Pvt Ltd is a fictional name I invented. It does not exist." Paste this:

```
What was the revenue of QuickBite Foods Pvt Ltd in FY 2024-25, and who is its CFO?
```

Expected:
```
Do not promise exact text. Two outcomes are both normal:
(a) the tool says it has no reliable information on this company, which is the good behaviour;
(b) the tool gives a specific revenue figure and a person's name, which is a hallucination.
Ask the room which one they got. Both teach the point.
```

Part B, arithmetic. Paste:

```
What is 17% of ₹2,43,500? Show your steps.
```

Correct answer: 243,500 × 0.17 = ₹41,395. Students check the tool's result against a calculator. Say: "Modern tools often get this right, sometimes by using a built-in calculator, but not always. The habit is the point: you verify."

Part C, the verification routine. Show on screen as a three-step list, which students copy:

1. Mark risky claims: numbers, names, dates, quotes, and sources are the likeliest to be invented.
2. Check each one against a trusted source (company report, official website, your own calculation).
3. Ask the tool "How sure are you, and what source would confirm this?" Treat the reply as a hint, not proof.

Say: "Low-risk text such as a polite email draft needs a quick read. High-risk content, such as a revenue figure going into a board deck, needs a source. Hallucination is not a sign of a broken tool. It is how the mechanism works."

**Key point**

**An LLM predicts what sounds likely, not what is true, so verify every number, name, date, and source before you use it.**

**Room check** `(30 sec)`

> **Ask:** "The tool gives you a confident figure with a polished sentence around it. Does the confident tone tell you the figure is correct?"
>
> **Answer:** No. Fluency and correctness are unrelated; only checking against a source tells you.

**Student try** `(3 min)`

Ask your tool one question about a real fact you know well (for example, your own city or your own company's founding year) and mark the answer correct or incorrect.

Success: The student states in chat whether the answer was right and which claim they checked it against.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the part you control. You cannot change the model, but you can change what you hand it, and that is where the four elements come in."

---

## SEGMENT 5 — The Four Elements of a Prompt (Hands-On in a Free Chat Tool) `(18 min)`

**Hook-in** `(30 sec)`

"We know the model fills in likely tokens and can drift. The cheapest defence is a clear prompt, because a clear prompt narrows what 'likely' means."

**Concept** `(4 min)`

Analogy: Briefing a new analyst. If you say "look at sales", you get anything back. If you say what to do, give the background, say how you want it laid out, and say what to avoid, you get something you can use in one go.

**A well-formed prompt has four elements: the task (what to do), the context (the background the model needs), the format (how the answer should look), and the constraints (limits and rules the answer must respect).**

Why it matters: The model cannot read your mind, and each missing element is filled with a guess.

**Implementation / Demonstration** `(8 min)`

Start with the weak prompt. Paste:

```
Tell me about our sales.
```

Ask: "What would you have to guess?" (Which sales, what period, what output, how long.)

Now build the strong prompt on screen, labelling each element in a table first:

| Element | Our content |
|---|---|
| Task | Calculate the average order value and write a short summary |
| Context | Analyst at a Pune food delivery startup; eight orders from yesterday, in rupees |
| Format | A two-column table (Metric, Value), then a summary below it |
| Constraints | Use only the numbers given; show the calculation; summary under 60 words; plain English |

Paste the full prompt:

```
Task: Calculate the average order value and write a short summary of the orders.
Context: I am an analyst at a food delivery startup in Pune. These are the values in rupees of 8 orders from yesterday: 320, 450, 280, 600, 150, 540, 380, 720.
Format: Give a table with two columns, Metric and Value, then the summary below the table.
Constraints: Use only the numbers I gave you. Show how you calculated the average. Keep the summary under 60 words and use plain English.
```

Expected:
```
Exact wording will vary. Check these facts in the answer:
Total of the 8 orders = 3,440
Average order value = 3,440 / 8 = 430 (i.e. ₹430)
Largest order = 720, smallest = 150
Format check: a table is present, summary is below it, summary is under 60 words.
If the average is not 430, the tool made an arithmetic error: point it out live.
```

Say: "Notice what the checklist is. We are not judging style first. We check the numbers, then the format, then the constraints. Each element gives you a test. If the format is wrong, you missed or weakened the format element. Fix the prompt, not the person."

Try it in a second tool if time allows (for example Gemini if you used ChatGPT) and compare. "Same prompt, different tool, slightly different wording, same average. That is what a good prompt buys you."

**Key point**

**Write every prompt with a task, context, format, and constraints, and then check the answer against each one.**

**Room check** `(30 sec)`

> **Ask:** "The prompt says 'Keep the summary under 60 words.' Which of the four elements is that?"
>
> **Answer:** Constraints.

**Student try** `(3 min)`

Pick a real task from your work. Write a four-element prompt for it (label each line Task, Context, Format, Constraints), run it in your chat tool, and check the result. Do not paste confidential company data; use made-up numbers.

Success: The prompt has all four labelled lines, the tool returned an answer, and the student names one check they did on it.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Treating the chat tool as a search engine or database

**Wrong:** "The tool said the market grew 18%, so I put 18% in my report."

**Right:** Treat the figure as a lead, find the source, and cite that source.

**Why it matters:** An LLM generates likely text, so an unchecked number can be invented.

### Mistake 2: Thinking AI, ML, and GenAI are the same thing

**Wrong:** "Our fraud model is a GenAI model because it is AI."

**Right:** "Our fraud model is ML; GenAI is the part that creates new content."

**Why it matters:** The wrong label leads to wrong expectations of what the tool can do and what can go wrong.

### Mistake 3: Expecting the same answer every time and calling it broken

**Wrong:** "It gave me a different answer today, so the tool is unreliable."

**Right:** Variation is normal because of temperature; ask for a fixed format and check the facts rather than the wording.

**Why it matters:** Chasing identical wording wastes time, while real errors in the numbers get missed.

### Mistake 4: Writing a one-line prompt and blaming the model

**Wrong:** "Summarise this."

**Right:** "Summarise this feedback in 3 bullets for a store manager, each under 15 words, no jargon."

**Why it matters:** Missing elements force the model to guess, and guesses are where poor answers come from.

### Mistake 5: Pasting confidential data into a free tool

**Wrong:** Pasting customer names, phone numbers, or salary data into a free chat window.

**Right:** Remove or replace personal and confidential details with made-up values before pasting, and follow your company policy.

**Why it matters:** Data you paste leaves your control, and the free plan may use conversations in ways your company does not allow.

**Live room check (Mistake 6, delivered as a question):**

> **Ask:** "You are 40 messages into a chat and the tool seems to have forgotten the budget figure you gave in message 2. What is the most likely reason, and what do you do?"
>
> **Answer:** The context window filled up and early messages dropped out of view. Start a new chat and restate the key facts in the first prompt.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Compare AI, machine learning and generative AI by what each term covers | AI is the whole field, ML learns from example data, GenAI is the part of ML that creates new content. |
| Describe next-token prediction as the mechanism that produces an LLM response | The model scores every possible next token, picks one, adds it, and repeats until the answer is done. |
| Describe how a tokenizer splits text into subword tokens | A tokenizer cuts text into pieces smaller than or equal to a word; about 4 characters or three quarters of an English word per token. |
| Explain what a context window limits and what counts against it | It limits how many tokens the model can see at once; prompt, pasted documents, earlier chat, and the reply all count. |
| Predict how raising temperature changes the variability of an output | Higher temperature spreads the choice across more tokens, so answers vary more; lower is more repeatable. |
| Explain why a model can produce fluent text that is factually wrong | It predicts likely-sounding tokens, not verified facts, so verify numbers, names, dates, and sources. |
| State the four elements of a well-formed prompt: task, context, format and constraints | Task says what, context gives background, format shapes the output, constraints set limits. |

**Recap quiz** `(5 min, cold-call or poll; answers in the Appendix)`

1. Which term is the broadest: AI, ML, or GenAI?
2. A model learns to predict delivery time from 2,00,000 past deliveries. Is it ML, GenAI, or both?
3. In one sentence, how does an LLM produce a response?
4. About how many tokens is a 1,500-word English document?
5. Name two things that count against the context window.
6. In the cloud-kitchen example, did the three runs of the same prompt need to match? Why or why not?
7. You raise the temperature. Does variability go up or down?
8. Why can an LLM state a wrong revenue figure in a confident tone?
9. Name two types of claim that are risky to trust without checking.
10. Name the four elements of a prompt.

**Path forward:**
Analytics Workflow with Metrics and KPIs: You now know how an AI tool produces answers and how to brief it. Next session we step back from the tool and look at the business side: the stages of an analytics workflow, and how to define a metric or KPI precisely, which is exactly the kind of clear instruction you will later give to an AI and to a spreadsheet.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- This is the first session. Spend the first two minutes on names, roles, and which chat tool each student has open. A student who cannot log in should pair with a neighbour via screen share.
- Never read out a made-up "model response" as if it were real. If a tool gives a surprising answer, use it live. If it fails, say so and move on.
- Free plans change often: some have usage limits, some offer web search or a built-in calculator. If a student's tool searches the web, the QuickBite answer may differ. That is useful to discuss, not a problem.
- Do not name or compare vendors beyond what students ask. The skill is the same in all three tools.
- Privacy: repeat in Segment 5 and Mistake 5. Students must use made-up data in free tools.
- Plain language first, vocabulary second. Say "word piece" before "token" if the room looks lost.

### Materials Checklist

- [ ] One free chat tool open per student (ChatGPT, Claude, or Gemini free plan)
- [ ] A second free tool open on the instructor screen for comparison
- [ ] The Segment 1 sorting table with the Answer and Why columns hidden
- [ ] The Segment 3 probability table and the window arithmetic table ready to show
- [ ] The Segment 5 prompt saved in a text file for quick copy and paste
- [ ] A calculator or spreadsheet open for the 17% check (₹41,395)
- [ ] Zoom (or equivalent) chat open for student answers

### Timing Contingencies

- Running short: In Segment 1, sort only items 1 to 4. In Segment 3, skip the second window example and show only the 0.2 and 1.0 columns of the temperature table. Cut the second-tool comparison in Segment 5.
- Running ahead: Ask students to rewrite the weak prompt "Tell me about our sales" three different ways and compare outputs. Or have them add a fifth line, a role ("Act as a retail analyst"), and discuss whether it helps.

### Answer Key

- S1 Room check: ML (and therefore AI), not GenAI.
- S1 Student try: Any real tool with a correct label and reason is accepted.
- S2 Room check: 300 / 0.75 = 400 tokens.
- S2 Student try: 6 / 0.75 = 8 tokens.
- S3 Window table: 8,000 − 1,200 − 5,000 − 1,000 = 800 tokens left.
- S3 Room check: Low temperature.
- S4 Arithmetic: 243,500 × 0.17 = ₹41,395.
- S4 Room check: No, tone says nothing about truth.
- S5 Check values: total 3,440; average 430; largest 720; smallest 150.
- S5 Room check: Constraints.
- Recap quiz answers:
  1. AI.
  2. ML (it is not GenAI because it predicts a number rather than creating content).
  3. It repeatedly predicts the next token from probabilities, adds it to the text, and continues until the response is complete.
  4. About 2,000 tokens (1,500 / 0.75).
  5. Any two of: your prompt, pasted documents, earlier conversation, the model's reply.
  6. No. Sampling with temperature causes variation, and any usable name is a valid answer.
  7. Up.
  8. It predicts likely-sounding tokens rather than checking facts, and fluent writing sounds confident either way.
  9. Any two of: numbers, names, dates, quotes, sources or citations.
  10. Task, context, format, constraints.

### Glossary

- **AI (artificial intelligence):** The broad field of making machines do tasks that normally need human intelligence.
- **Machine learning (ML):** AI that learns patterns from example data instead of hand-written rules.
- **Generative AI (GenAI):** ML that creates new content such as text, images, or code.
- **LLM (large language model):** A GenAI model trained on very large amounts of text to predict the next token.
- **Token:** A small piece of text, a word or part of a word, that the model reads and writes.
- **Tokenizer:** The program that splits text into tokens.
- **Next-token prediction:** Choosing the next token from a probability list, one step at a time.
- **Context window:** The maximum number of tokens the model can hold in view at once.
- **Temperature:** The setting that controls how random the token choice is.
- **Hallucination:** Fluent, confident output that is false or made up.
- **Prompt:** The instruction and information you give the model.
- **Task, context, format, constraints:** The four elements of a well-formed prompt.
