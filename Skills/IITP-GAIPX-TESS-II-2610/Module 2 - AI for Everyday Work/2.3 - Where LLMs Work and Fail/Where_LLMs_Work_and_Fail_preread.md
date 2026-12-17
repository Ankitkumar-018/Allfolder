# Where LLMs Work and Fail

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>AI for Documents and Research</b><br/><i>&#40;Grounding, Fact-Checking&#41;</i><br/>You made an AI answer only from a document you supplied and checked its claims against that source."])
  end
  CS{{Current Session<br/><b>Where LLMs Work and Fail</b><br/><i>Learn which model to pick and which tasks to trust it with before you rely on it</i><br/>Hosted vs Open Models &middot; Reasoning Models &middot; Multimodal Inputs &middot; Fluent but Wrong}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>A Map of Trust</b><br/>Every later session, from spreadsheets to automation, depends on knowing when a model's output can be used as is and when it needs checking."])
    RV(["Real-Life Value<br/><b>Avoid Confident Mistakes</b><br/>Knowing which tasks are safe to hand to a chatbot, and which model type to ask, saves you from sending a wrong number or invented fact to a client."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>AI for Spreadsheets and Data</b><br/><i>&#40;Formulas, CSV&#41;</i><br/>Applies the idea of unreliable-by-default to formulas and data summaries you must test on the real sheet."])
    F2(["Upcoming Session<br/><b>AI for Writing and Meeting Communication</b><br/><i>&#40;Emails, Meeting Notes&#41;</i><br/>Uses AI for the tasks it handles well, drafting and rewriting, with you as editor."])
    F3(["Upcoming Module<br/><b>Module 3: AI for Creation and Automation</b><br/><i>&#40;Images, Workflows&#41;</i><br/>Moves from chatting with AI to creating media and automating small workflows."])
  end
  P1 ==>|&nbsp;Trust, but Verify&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Test on Real Data&nbsp;| F1
  F1 ==>|&nbsp;Now Write&nbsp;| F2
  F2 ==>|&nbsp;Go Create&nbsp;| F3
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

- Why "which AI model?" is really three questions about cost, control and where the model runs, and how open-weight and hosted models answer them differently
- What a "reasoning" or "thinking" model does differently from a regular chat model, and why it is not automatically the better choice
- What a model can accept besides typed text, such as photos, screenshots, documents and audio
- Why an AI can write a beautifully fluent paragraph that is flatly wrong, and what that does to your trust
- A simple sorting rule for tasks a chatbot can handle reliably versus tasks where it will quietly let you down

---

## Detailed Explanation

### Hosted models and open models: renting a service versus owning the recipe

When you open ChatGPT, Claude or Gemini, you are using a **hosted model**: the company runs the model on its own computers, and you reach it through a website, an app, or a paid connection called an API. The model's inner workings stay private, which is why these are also called **proprietary** models.

An **open-weight model** is different: the company publishes the model's learned settings (its "weights") so that anyone can download them and run the model on their own computers. Well-known families of this kind include Llama, Mistral, Gemma and DeepSeek. People often say "open source", but strictly, open-weight usually means you get the finished model, not necessarily the data or full recipe used to train it, and each model comes with its own licence terms.

A useful analogy: a hosted model is like ordering from a restaurant. You get excellent food with no kitchen to run, but you accept their menu, their prices and their opening hours. An open-weight model is like being handed the recipe and cooking at home. You control everything, but you need a kitchen, ingredients and a cook.

```
                    Hosted (proprietary)           Open-weight
Cost                pay per use or subscribe;      free to download, but you pay for
                    nothing to set up              computers and people to run it
Control             limited: provider sets the     high: you can adjust it, keep it
                    rules and may change it        fixed, and inspect how it is used
Deployment          provider's cloud, via          your laptop, your own servers,
                    website, app or API            or a cloud you rent
Data                your text travels to the       can stay inside your own
                    provider's servers             network
Typical strength    easiest to start; usually      privacy-sensitive work, custom
                    the most capable models        setups, no per-use fees
```

Neither is "better". A small team that wants to draft emails today picks a hosted tool. A hospital that must keep patient notes inside its own network may favour an open-weight model run on its own servers, accepting the extra effort.

> **Key mental model:** Choosing a model is a trade between convenience and control. Hosted = easy and capable but you rent it. Open-weight = you own the running of it, with the cost and effort that brings.

---

### Reasoning models: the same assistant, given time to think first

A standard chat model starts writing its answer almost at once. A **reasoning model** (often labelled "thinking" or "extended thinking" in an app) spends extra effort working through the problem in intermediate steps before it gives you the final answer. Free plans of ChatGPT, Claude and Gemini may or may not offer a thinking option, and the label and limits change over time, so check what your own app shows.

An analogy: asking a colleague a quick question in the corridor versus asking them to go back to their desk and work it out on paper. The desk answer is usually better on a tricky problem, but it takes longer and uses more of their time.

```
                   Standard chat model        Reasoning model
Speed (latency)    answer in seconds          noticeably slower: it "thinks" first
Cost               lower                      higher: more computing per answer,
                                              and tighter limits on free plans
Best task fit      drafting, rewriting,       multi-step maths, logic puzzles,
                   summarising, brainstorming planning with constraints, tricky
                                              comparisons, careful analysis
Risk               may rush multi-step logic  overkill (and slower) for simple
                                              jobs; still can be wrong
```

Example. "Rewrite this email to sound friendlier" is a drafting job: a standard model is fast and fully adequate. "We have 3 engineers, 4 tasks with different deadlines and dependencies, and one person is on leave next week: propose a schedule" has many linked steps, so a reasoning model is more likely to hold all the constraints together.

> **Common misconception:** "Thinking mode is always smarter, so I should always turn it on." It is slower and costlier, and a reasoning model can still produce wrong answers. Match the model to the task: quick tasks to quick models, many-step problems to reasoning models.

---

### Multimodal inputs: models that can look and listen, not just read

A **multimodal** model accepts more than one kind of input. Beyond typed text, today's major chat tools can often take:

```
Images          a photo of a whiteboard, a product, a damaged parcel
Screenshots     a dashboard, an error message, a chart
Documents       PDFs, slides, spreadsheets (often read as text and images)
Audio           a voice note or a recorded meeting (in some tools)
Video           short clips (in some tools)
```

Which inputs work, and how many per day, depends on the tool and your plan, so test before you promise a colleague something. In class you will upload a picture of an invoice and ask questions about it.

Two habits make multimodal use safer. First, a photo is not "understood" perfectly: blurry text, handwriting or a cropped table can be misread, so check the numbers it reports against the original. Second, anything you upload is information shared with a provider, so the safe-paste rules from earlier in the course apply to images just as they do to text.

> **Habit worth building:** When a model reads an image or document for you, ask it to quote the exact text or numbers it saw, then compare those against the original yourself.

---

### Fluent but wrong: why a smooth answer is not evidence of a true one

A language model works by predicting a plausible next word, over and over, based on patterns learned from huge amounts of text. It is built to produce text that sounds right. It is not built to look up a fact and confirm it. When the pattern says a confident, well-formed sentence comes next, you get one, even if the content is invented.

Think of a very well-read guest at a dinner party who never says "I don't know". Ask about something obscure and they will still give a polished, confident answer. Their fluency tells you about their speaking style, not about whether they are correct.

```
Question:  "Summarise the 2023 Hartwell Study on remote work and productivity."
           (an invented study)

Fluent answer you might receive:
   "The Hartwell Study found that remote teams were 13% more productive,
    citing improved focus and reduced commuting..."

What is wrong: nothing in the sentence signals that the study does not exist.
```

This failure is called **hallucination** when the model invents facts, names or sources. It is most likely with obscure topics, very recent events, exact figures, quotations and citations. It happens quietly: the wrong answer is written in the same confident voice as a right one.

> **Key mental model:** Fluency measures how good the writing is, not how true the content is. The smoother the answer, the more important it is to ask "how would I check this?"

---

### Reliable and unreliable tasks: a sorting rule for a chatbot with no outside tools

Because of that behaviour, some jobs are safe to hand to a hosted chatbot working alone (no web search, no calculator, no uploaded source), and some are not. A practical way to sort them is to ask whether the answer depends on the model's language skill or on exact outside facts.

```
Usually reliable (language skill)         Usually unreliable (exact facts / exact maths)
- Rewriting your text in another tone     - Exact figures, dates, statistics from memory
- Summarising text you pasted in          - Citations, quotes, case numbers, URLs
- Brainstorming options or names          - Recent events, current prices, live data
- Explaining a well-known concept         - Long arithmetic or counting letters or items
- Drafting a first version of an email    - Anything about your private company data
- Reformatting a list into a table        - Legal, medical or financial advice to act on
```

Two refinements. First, reliable does not mean perfect: you still read the output before sending it. Second, many "unreliable" tasks become reliable when you give the model the source (as you did last session by grounding it in a document) or an outside tool such as search or a calculator. This session is about the no-tools case.

> **Habit worth building:** Before trusting an answer, ask: "Could this be written fluently without the model actually knowing the fact?" If yes, treat it as a draft to verify.

---

### Bringing it together: choose the model, choose the task, choose the check

```
1. Decide what you need:  cost, privacy and control (hosted or open-weight?)
2. Match the effort:      quick task -> standard model; many-step problem -> reasoning model
3. Match the input:       text only, or does it include an image, screenshot or document?
4. Sort the task:         language-skill job (reliable) or exact-fact job (verify)?
5. Plan the check:        what will you compare the answer against before using it?
```

> **Forward connection:** The next two sessions put this into practice. Spreadsheet formulas are an exact-maths task you will test on real data, and emails and meeting notes are language-skill tasks where the model shines and you edit.

---

## Practice Exercises

**1. Pattern Recognition — Hosted, open-weight, or either?**

Decide which fits best and give a one-line reason:

- A. A five-person marketing team wants to start drafting social posts this week with no technical staff
- B. A law firm wants an assistant that reads client files but must keep every document inside its own servers
- C. A start-up wants to test five ideas cheaply before committing to anything
- D. A company wants to fine-tune and fix one model version for two years so results never change unexpectedly

---

**2. Spot The Error — The wrong tool for the job**

A manager says: "Reasoning models are the smartest, so I use thinking mode for everything: renaming files, polishing two-line emails and checking a project schedule with eight dependencies. And since it thinks, I never double-check it." Find at least two errors in this approach and say how you would fix each.

---

**3. Real-Life Application — What can your tool read?**

Pick one free AI tool you use. Find out (by looking at the interface or trying) which of these it accepts: image, PDF, spreadsheet, audio. Then write two real tasks from your own job where a non-text input would save you time, and one thing you would double-check in each result. Use invented or non-sensitive material only.

---

**4. Concept Detective — The perfect-looking wrong answer**

You ask a chatbot: "What was the exact refund policy of Sunrise Appliances in 2019?" (a small company that you made up). It replies with three crisp, well-structured bullet points quoting percentages and day limits. Explain how the model could produce this, why the confident tone is not reassuring, and what single follow-up you would ask or do next.

---

**5. Planning Ahead — Sort your week's tasks**

List eight tasks you might give an AI chatbot at work this week. Sort each into "Reliable alone", "Reliable only with a source or tool" or "Unreliable, verify or avoid", and write the check you would run for any task in the last two groups. Then pick which of the eight, if any, deserves a reasoning model, and say why.
