# Your AI Toolkit: What to Use When

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>How AI and LLMs Work with Prompts</b><br/><i>&#40;Next-Token Prediction, Four Prompt Elements&#41;</i><br/>You learned that a chatbot predicts plausible text one piece at a time, so it can vary and be wrong, and that a good prompt states task, context, format and constraints."])
  end
  CS{{Current Session<br/><b>Your AI Toolkit: What to Use When</b><br/><i>Choose the right AI tool for a task, test it fairly, check its answers and protect private data</i><br/>Tool Categories &middot; Four-Tool Comparison &middot; Zero-Shot and Few-Shot &middot; Hallucination Checks &middot; Data Safety}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>Your Map of the Tools</b><br/>Every later session uses one of these tools, and the checking and data-safety habits from today are reused in all of them."])
    RV(["Real-Life Value<br/><b>Right Tool, Safe Use</b><br/>Picking a suitable tool saves time, and knowing what never to paste protects you and your employer from avoidable mistakes."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>Prompt Chaining with Critique and Personas</b><br/><i>&#40;Personas, Chaining&#41;</i><br/>Turns the four prompt elements into full prompts with roles, self-critique and reusable templates."])
    F2(["Upcoming Session<br/><b>AI for Documents and Research</b><br/><i>&#40;Grounding, Fact-Checking&#41;</i><br/>Shows how to make an AI answer only from a document you supply and how to check each claim."])
    F3(["Upcoming Module<br/><b>Module 3: AI for Creation & Automation</b><br/><i>&#40;Images, Workflows&#41;</i><br/>Covers creating images, slides and video from prompts and building small automated workflows and assistants."])
  end
  P1 ==>|&nbsp;Choose Your Tool&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Prompt Deeper&nbsp;| F1
  F1 ==>|&nbsp;Add Documents&nbsp;| F2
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

- The five families of AI tools (writing, research, images, presentations, productivity) and how to match a work task to the right one
- Why running one task through several tools reveals trade-offs that no review article can tell you
- How to tell a vendor claim backed by evidence from a flashy superlative, even for a tool you have never seen
- When to give an AI examples of what you want and when to just ask
- A step-by-step way to catch invented names and citations in an AI answer
- The kinds of information you should never paste into a public chatbot, and safer ways to get the same help

---

## Detailed Explanation

### Five tool categories, and matching the tool to the task

Not every AI tool does the same job. It helps to sort tools by the kind of work they are built for. The five categories used in this course:

```
Category         What it is built for                        Examples of tasks
Writing          Drafting, rewriting, summarising text       Email draft, policy summary
Research         Finding and explaining information,         "What are the main pros and
                 often with links to sources                  cons of X?" with sources
Images           Creating pictures from a description        Social post graphic, mock-up
Presentations    Turning an outline into slides              Draft deck from bullet points
Productivity     AI built into tools you already use         Notion AI summarising a page,
                 for notes, tasks and documents               turning notes into action items
```

General chat assistants such as ChatGPT, Claude and Gemini cross several categories: they write, explain and sometimes handle images. Dedicated tools, such as Perplexity for research with sources or Notion AI inside your notes, are built around one workflow. Which features are on a free plan changes over time, so check what your own plan includes.

**Matching a tool to the task** is a simple two-question routine:

```
1. What is the output?     text / sourced answer / picture / slides / edit inside my own page
2. Where does the work live?  a blank chat, the open web, or a document I already keep
```

Two worked examples:

```
Task: "Draft a polite reminder to a client about an overdue invoice."
  Output = text, work lives in a blank chat     -> Writing (a chat assistant)

Task: "Turn this week's meeting notes, already in my Notion page, into action items."
  Output = edit inside my page                  -> Productivity (Notion AI)
```

> **Habit worth building:** Start every task by naming the output and where the work lives, before you open any tool. Choosing the category first prevents trying one favourite tool for everything.

---

### One task in four tools: ChatGPT, Claude, Gemini and Perplexity

Reading about tools only goes so far. The fastest way to learn their differences is to give the same task, in the same words, to several tools and compare. A fair test needs the same prompt, the same moment and the same yardstick.

```
A fair comparison
  1. Pick one realistic task    "Explain to a small-business owner the pros and cons of
                                 moving from monthly to annual software billing, in under
                                 150 words, with two facts I can verify."
  2. Paste the identical prompt into ChatGPT, Claude, Gemini, Perplexity
  3. Score each on the same four questions:
        Useful?  Clear?  Accurate (can I check the facts)?  Sources shown?
  4. Write one trade-off sentence per tool
```

A **trade-off** is what you gain and what you give up by choosing one option. Here is the form your notes should take, with example wording (your results will differ because answers vary, as you learned last session):

```
Tool A:  Polished and quick to read, but gave facts with no way to check them
Tool B:  Careful and well structured, but longer than the word limit
Tool C:  Easy to follow, but included a statistic I could not confirm
Perplexity-type tool:  Showed numbered source links, but the writing was drier
```

The point is not to crown a winner. It is to learn that each tool has a personality and a strength, and that the best choice depends on the task. For a quick draft you might accept a looser answer; for something with facts you must verify, a tool that shows sources saves time.

> **Common misconception:** "The best tool" does not exist in general. There is only the best tool for this task, today, judged by your own test.

---

### Sizing up a tool you have never seen: evidence vs. superlatives

New AI tools appear constantly, with claims in their marketing. You do not need to be technical to size one up; you need to separate what can be checked from what cannot.

A claim is **backed by verifiable evidence** when you could, in principle, check it: it names what was measured, how, on what, and who can confirm. A claim is an **unverifiable superlative** when it uses words such as "best", "most accurate", "revolutionary" or "10x" with no method or source.

```
Verifiable:      "In a 6-week pilot with 40 support agents, average reply drafting time
                  fell from 9 minutes to 6 minutes. Method and results are on our website."
                  -> says what, how many, how long, and where to check

Unverifiable:    "The world's most accurate AI assistant, trusted by everyone."
                  -> no measure, no comparison, nothing to check
```

A five-question checklist for any new tool or vendor claim:

```
1. What exactly was measured?       2. Compared with what?
3. On what data or how many users?  4. Who ran the test, and can I see it?
5. Can I test it myself in 10 minutes on my own realistic task?
```

Question 5 is the most powerful: run the same small task you used in the four-tool comparison.

> **Key mental model:** Treat a vendor claim as a hypothesis, not a fact. If you cannot say how it could be checked, classify it as marketing.

---

### Zero-shot and few-shot: asking with or without examples

A **zero-shot prompt** gives the AI an instruction and no examples. A **few-shot prompt** includes a small number of examples (often two or three) showing the pattern you want, then asks for a new one in the same pattern.

```
Zero-shot:
  "Classify this customer message as Billing, Delivery or Other:
   'My parcel has not arrived in 10 days.'"

Few-shot:
  "Classify each message as Billing, Delivery or Other.
   Message: 'I was charged twice this month.'   -> Billing
   Message: 'Do you have a store in Pune?'        -> Other
   Message: 'The courier left my order at the wrong gate.' -> Delivery
   Message: 'My parcel has not arrived in 10 days.'  ->"
```

Which to choose depends on the task:

```
Zero-shot suits:  common, clear tasks   "Summarise this paragraph", "Fix the grammar"
Few-shot suits:   a specific style, label set or format the AI could not guess
                  "Write product titles in our house style", "Tag tickets with our 3 labels"
```

Examples work because they narrow the most likely continuations toward your pattern, the same idea as the four prompt elements. Keep examples consistent, realistic and few; a handful of good ones beats a long messy list.

> **Rule of thumb:** Try zero-shot first. If the output format, tone or labels keep missing, add two or three examples.

---

### Catching a hallucination: checking an answer against a trusted source

You learned that a model can produce confident text that is false. This is a practical routine for catching it. Hallucinated **entities** (names of people, companies, products, laws) and hallucinated **citations** (references to articles, reports or studies) are the commonest and the easiest to check.

```
Step 1  Highlight every checkable item: names, numbers, dates, quotes, citations
Step 2  Pick a trusted source for each: the company website, an official report,
        the actual document, a library or journal search
Step 3  Check each item against the source, not against another AI answer
Step 4  Mark each:  confirmed / could not find / contradicted
Step 5  Remove or replace anything not confirmed before you use the text
```

An illustrative answer to check (the report named below is invented for this example):

```
"According to the 2022 Global Retail AI Index by Marlow & Finch, 63% of retailers
 use AI for demand forecasting, as reported by Dr. Anika Rao of the University of Leeds."

Checkable items: report title, publisher, 63%, year 2022, person, university
A search that finds no such report and no such person -> the citation is likely invented.
```

A source-showing tool such as Perplexity gives you links to follow, which makes checking quicker, but links still need to be opened: confirm that the page really says what the answer claims. "Could not find" is not proof of fakery, but it is proof that you cannot rely on the claim.

> **Habit worth building:** Verify against a source you chose, not one the AI offered, until you have confirmed that source exists.

---

### What never to share with a public AI chatbot, and what to do instead

When you type into a public chatbot, your text leaves your computer and is handled by the provider. Depending on the tool, the plan and your settings, it may be stored, reviewed, or used to improve products. Many employers also have rules about it. So the safe default is to treat a public chatbot like a public space.

```
Never paste:
  Personal data       customer names with contact details, IDs, health or salary records
  Credentials         passwords, API keys, one-time codes
  Confidential work   unreleased financials, contracts, client names, strategy, source code
  Anything your employer has marked private or that you are not allowed to share
```

You can still get help by removing the sensitive parts first:

```
Unsafe:  "Reply to Rohan Sharma at Mehta Textiles about the Rs 4.2 crore contract
          dispute, his phone is 98xxxxxx10."
Safer:   "Draft a firm but polite reply to a client about a payment dispute on a
          large contract. Keep it under 120 words. [Client], [Amount]."
          (add the real names back yourself afterwards)
```

> **Check first:** If you are unsure whether something is safe to paste, do not paste it. Ask your manager or check your organisation's AI policy, and use placeholders instead.

---

### Bringing it together: a five-step toolkit routine

```
1. Name the task output and where the work lives   -> pick the category
2. Clean the input: remove names, numbers and secrets
3. Write the prompt (four elements), with examples if needed
4. Compare in two or more tools when the task matters
5. Verify names, numbers and citations before you use anything
```

Each step comes from today: category matching, a fair comparison, evidence-minded tool selection, few-shot examples, hallucination checks and data safety. In the next session you will take these four prompt elements and layer on personas, self-critique and reusable templates.

> **Looking ahead:** Session 2.2 builds directly on the checking habit by making the AI answer only from a document you supply.

---

## Practice Exercises

**1. Pattern Recognition: Which category fits the task?**

Classify each work task as Writing, Research, Images, Presentations or Productivity, and say which of the two routine questions (output or where the work lives) decided it:

A. Create a visual for the cover of the newsletter from a text description.
B. Find out what regulations apply to a new product, with links to read.
C. Turn the action items in your Notion meeting page into a task list.
D. Make a ten-slide first draft from an outline you wrote.
E. Rewrite a long email so it is shorter and friendlier.

---

**2. Spot The Error: Marketing claim or evidence?**

Classify each vendor claim as "backed by verifiable evidence" or "unverifiable superlative", and say what you would ask the vendor for the weak one:

A. "Our assistant is the smartest AI on the market."
B. "In a 4-week trial with 25 finance staff, month-end summaries took 30 minutes less on average; the survey method is published here."
C. "Revolutionary technology that transforms every business."

---

**3. Real-Life Application: Zero-shot or few-shot?**

For each task decide zero-shot or few-shot and justify in one line. If few-shot, write two example lines you would include.
(a) Summarise a paragraph of meeting notes. (b) Tag each customer comment as Praise, Complaint or Question. (c) Write product names in your company's house style, such as "Brand + Material + Size".

---

**4. Concept Detective: A suspiciously perfect citation**

An AI answer says: "A 2021 report by the Pune Institute of Retail Studies found that 72% of shoppers prefer evening deliveries." You search for the report and the institute and find nothing. Explain two reasons this could still have appeared in a fluent answer, and what you would do before using the statistic.

---

**5. Planning Ahead: Safe-to-paste checklist**

You want AI help replying to an upset client. The draft email contains the client's name, the contract value, the company's internal margin figure, and the order number. Write a checklist of what to remove or replace before pasting, show a safer version of one sentence, and state whom you would ask if you are unsure.
