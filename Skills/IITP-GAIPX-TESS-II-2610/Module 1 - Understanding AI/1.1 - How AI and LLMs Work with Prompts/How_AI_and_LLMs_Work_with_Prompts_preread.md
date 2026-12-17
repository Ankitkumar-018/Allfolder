# How AI and LLMs Work with Prompts

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Program Entry Point<br/><b>Day One &mdash; No Prior Coursework</b><br/><i>&#40;Curiosity, Motivation&#41;</i><br/>Beginning the journey from zero to confident, safe everyday use of generative AI at work"])
  end
  CS{{Current Session<br/><b>How AI and LLMs Work with Prompts</b><br/><i>Understand, in plain language, what is happening when you type a prompt and an AI answers</i><br/>AI vs ML vs GenAI &middot; Next-Token Prediction &middot; Tokens, Context and Temperature &middot; Hallucination &middot; Prompt Elements}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>The Mental Model for Everything Else</b><br/>Every later session, from documents to automation, assumes you know why AI answers vary, why it can be wrong, and how to ask clearly."])
    RV(["Real-Life Value<br/><b>Trust It the Right Amount</b><br/>Knowing how a chatbot produces its words helps you spot a confident wrong answer before it reaches a client or a manager."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>Your AI Toolkit: What to Use When</b><br/><i>&#40;Tool Categories, Comparison&#41;</i><br/>Matches work tasks to the right AI tool and practises checking answers and protecting private data."])
    F2(["Upcoming Session<br/><b>Prompt Chaining with Critique and Personas</b><br/><i>&#40;Roles, Chaining&#41;</i><br/>Builds the four prompt elements into full prompts, personas, self-critique and reusable templates."])
    F3(["Upcoming Module<br/><b>Module 3: AI for Creation & Automation</b><br/><i>&#40;Images, Workflows&#41;</i><br/>Covers creating images, slides and video from prompts and building small automated workflows and assistants."])
  end
  P1 ==>|&nbsp;Begin&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Pick the Tool&nbsp;| F1
  F1 ==>|&nbsp;Ask Better&nbsp;| F2
  F2 ==>|&nbsp;Create and Automate&nbsp;| F3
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

- Why "AI", "machine learning" and "generative AI" are three nested ideas, not three names for the same thing
- How a chatbot writes a whole answer by repeatedly guessing one small piece of text at a time
- What a token and a context window are, and why a long chat can quietly run out of room
- Why asking the same question twice can give two different answers, and what the "temperature" setting has to do with it
- Why an AI can sound completely sure and still be wrong
- The four building blocks of a prompt that gets you a useful answer on the first try

---

## Detailed Explanation

### AI vs. ML vs. GenAI: three nested ideas, not three separate things

Think of vehicles, cars, and electric cars. Every electric car is a car, and every car is a vehicle, but not every vehicle is a car. The three AI terms nest the same way.

```
Artificial Intelligence (AI)
  Any machine doing a task that normally needs human judgement
  |
  +-- Machine Learning (ML)
        AI that learns patterns from examples instead of hand-written rules
        |
        +-- Generative AI (GenAI)
              ML that creates new content: text, images, audio, code
```

**Artificial intelligence (AI)** is the widest term. It covers any system that performs a task we associate with human thinking, including old-fashioned systems that follow rules a person typed in. **Machine learning (ML)** is the part of AI where the system is not given the rules; it finds patterns in many examples. **Generative AI (GenAI)** is the part of ML that produces new content rather than just labelling or scoring something. ChatGPT, Claude and Gemini are all generative AI tools.

Here is how six everyday systems sort:

```
Email filter that blocks any message containing "lottery"   -> AI only (fixed rules)
Email filter trained on thousands of marked spam messages   -> ML (learned from examples)
Bank model that scores the risk of a loan                   -> ML, not generative (gives a score)
Chatbot that drafts a reply to a customer                   -> GenAI (creates new text)
Tool that produces a product photo from a description       -> GenAI (creates a new image)
Chess program with hand-coded move rules                    -> AI only
```

> **Common misconception:** "AI" does not mean "ChatGPT". ChatGPT is one generative AI product, which sits inside ML, which sits inside AI. When a vendor says "AI-powered", ask which kind: rules, learned scoring, or content generation.

---

### Next-token prediction: how a chatbot actually writes an answer

You already know autocomplete on your phone: type "Thank you for your" and it suggests "time" or "help". A large language model works on the same principle, only trained on a vast amount of text and able to look at everything you wrote, not only the last two words.

A **large language model (LLM)** is the kind of AI behind chat tools; it is trained on huge amounts of text to predict what text comes next. **Next-token prediction** is the single step it repeats: given all the text so far, estimate how likely each possible next piece of text is, choose one, add it, and repeat.

Here is one step, with invented percentages for illustration:

```
Text so far:  "Please find the attached"

Likely next pieces (illustrative):
  report     35%
  file       25%
  document   20%
  invoice    10%
  other      10%

Pick one (say "report") -> text becomes "Please find the attached report"
Now predict the next piece again... and again... until the answer is complete.
```

There is no hidden database of finished answers and no step where the tool "looks up the truth". The answer is built one piece at a time, each piece chosen because it is a likely continuation of everything before it.

> **Key mental model:** An LLM is a very powerful "what text would plausibly come next?" engine. Plausible is not the same as true. Hold that thought; it explains hallucination later in this pre-read.

---

### Tokens and the context window: the unit of text and the size of the desk

An LLM does not read letters or whole words. A **token** is a small chunk of text, often a whole short word, or a piece of a longer word. A **tokenizer** is the step that splits your text into these subword tokens before the model sees it. Common words are usually one token; rare or long words are cut into pieces.

```
Illustrative split (real tokenizers differ):
  "cat"                  ->  cat
  "invoice"              ->  invoice
  "Unbelievably"         ->  Un | believ | ably
  "reconciliation"       ->  recon | cili | ation
Rough rule for English: 100 tokens is about 75 words.
```

The **context window** is the maximum amount of text, measured in tokens, that the model can consider at once. Picture a desk: everything the model can work with must fit on it. Crucially, the desk holds more than your latest question:

```
What counts against the context window:
  1. Your current prompt
  2. Every earlier message in this chat (yours and the AI's)
  3. Any document or text you pasted or attached
  4. The answer the AI is writing right now

Example with an imagined 8,000-token window:
  Pasted report              2,000
  Earlier chat history       3,500
  Your new question            300
  Room left for the answer   2,200
```

When the desk is full, older material gets dropped or ignored, so the AI can seem to "forget" instructions you gave at the start of a long chat. Limits differ by tool and plan, and they change, so check rather than assume.

> **Habit worth building:** For an important task, start a fresh chat and paste only what is needed. A short, focused desk beats a cluttered one.

---

### Temperature: why the same question gets different answers

If the model always picked the single most likely next token, it would give the same answer every time. Instead it samples: it picks among likely tokens, with chance. **Temperature** is the setting that controls how adventurous that choice is. A **low temperature** makes the model stick close to the most likely tokens, so answers are steadier and more repeatable. A **high temperature** lets less likely tokens through, so answers are more varied and more surprising.

```
Same prompt: "Write a one-line slogan for a corner bakery"

Low temperature   -> "Fresh bread, baked daily." (and very similar each time)
High temperature  -> "Where every morning rises." / "Crumbs of joy since sunrise." (different each time)

Predict: raise temperature  -> more variety, more risk of odd or off-target wording
         lower temperature  -> more sameness, more predictable wording
```

Free chat apps usually do not show a temperature dial; it is a setting developers adjust when they build tools. But you see its effect every time you click "regenerate" and get a different answer. This is why a factual or numerical task should be checked rather than judged by one response, and why creative brainstorming benefits from regenerating several times.

> **Not a bug:** Different answers to the same prompt are normal behaviour, not a sign the tool is broken. What matters is whether each answer is correct and useful.

---

### Hallucination: fluent, confident and wrong

Because the model chooses plausible next tokens, it can produce a sentence that sounds perfect and is false. A **hallucination** is a fluent output that is factually wrong or invented, such as a made-up statistic, a non-existent report, or a citation to a paper nobody wrote.

```
You ask:  "Who is the CEO of Brightwell Orbit Logistics, and what was its 2023 revenue?"
          (an invented company)

Safe tool behaviour:   "I can't find reliable information about that company."
Hallucination:         "CEO Ravi Menon; revenue Rs 412 crore in FY2023."
                        <- sounds exact, but the pattern 'a name and a number' was
                           simply the most plausible-looking continuation
```

Why does it happen? The model was trained to continue text in plausible ways, not to verify facts. Where its training data is thin, or the question assumes something that does not exist, it still fills the gap with the most plausible-sounding text. The tone never changes; confidence is not a signal of accuracy. Names, numbers, dates, quotations and references are the highest-risk items.

> **Rule of thumb:** Fluent does not mean factual. Anything you will rely on, send or publish needs to be checked against a trusted source.

---

### Four elements of a prompt, and bringing it all together

Now that you know the model predicts text from what you give it, the quality of your input matters. A **prompt** is the instruction and information you give an AI tool. A well-formed prompt has four elements:

```
1. Task         What you want done              "Write an apology email"
2. Context      What the AI needs to know       "Customer's order was delayed 3 days by a supplier strike; she is a long-time client"
3. Format       Shape of the answer             "Subject line plus three short paragraphs, under 120 words"
4. Constraints  Limits and rules                "Warm, not defensive; do not promise a refund; no jargon"
```

Compare the weak and strong versions:

```
Weak:    "Write something about our delay."
Strong:  "Write an apology email to a long-time customer. Her order was delayed 3 days
          because of a supplier strike. Give me a subject line and three short paragraphs,
          under 120 words. Keep the tone warm, not defensive, do not promise a refund,
          and avoid jargon."
```

The weak prompt forces the model to guess your task's audience, length and tone, and each guess is a chance to drift. The strong prompt narrows the most-likely continuations toward what you actually need. Notice how the earlier ideas connect: you control the context that sits on the desk, you reduce unwanted variety by being specific, and you still check the result for hallucination.

```
Your workflow, in order:
  1. Write the prompt with all four elements
  2. Read the answer; regenerate if you want alternatives
  3. Check names, numbers and claims against a trusted source
  4. Edit it and make it yours before using it
```

> **Looking ahead:** Next you will learn to choose between tools, then in Session 2.1 you will extend these four elements with personas, self-critique and reusable templates.

---

## Practice Exercises

**1. Pattern Recognition: Sort the systems into AI, ML or GenAI**

For each, name the narrowest correct label (AI only, ML but not generative, or GenAI):

A. A thermostat program that switches the heating on whenever the room is below 18 degrees.
B. A model trained on past sales that forecasts next month's demand as a number.
C. A tool that writes a 200-word product description from three bullet points.
D. A fraud system that learned from labelled past transactions which ones were fake.

---

**2. Spot The Error: A mistaken belief about how chatbots work**

A colleague says: "I asked the AI for last quarter's competitor prices, it gave a precise table, and since it answered instantly it must have looked it up in a database. I'll paste it straight into my board slide." Identify at least two errors in this thinking and what the colleague should do instead.

---

**3. Real-Life Application: Fix a weak prompt**

Your manager asks you to get AI help with this: "Write a message about the Friday meeting." Rewrite it as a copy-pasteable prompt using all four elements. Invent a realistic situation (who attends, what changed, how long the message should be). Label each element in brackets: [Task], [Context], [Format], [Constraints].

---

**4. Concept Detective: Same prompt, different answers**

You paste the same prompt twice and get slogans that differ, but the answer to "What is 15% of Rs 2,000?" is Rs 300 both times. Explain, using next-token prediction and temperature, why the slogans vary and why the arithmetic probably does not. Then predict what would happen to the slogans if the temperature were raised.

---

**5. Planning Ahead: Budget a context window**

An imagined chat tool has an 8,000-token window. You pasted a 1,500-word report (roughly 2,000 tokens), the chat so far uses about 4,500 tokens, and you want a 700-token answer. Will it fit? Then write a short three-point checklist for what you would do before pasting a second large document into the same chat.
