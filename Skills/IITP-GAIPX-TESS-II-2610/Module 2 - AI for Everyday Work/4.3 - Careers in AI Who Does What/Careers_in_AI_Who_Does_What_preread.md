# Careers in AI: Who Does What

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>Python Basics for Working With AI</b><br/><i>&#40;Variables, Error Messages&#41;</i><br/>You ran code in Colab, read an error message and tested an AI-suggested fix before keeping it."])
  end
  CS{{Current Session<br/><b>Careers in AI: Who Does What</b><br/><i>See how AI grew up, who builds and runs it, and where you fit in</i><br/>Rules to Learning &middot; AI Roles &middot; Non-Technical Paths &middot; Job Postings}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>Know the Team Behind the Tool</b><br/>When the course moves to APIs, automation and domain playbooks, you will understand which people make those things work and what to ask them."])
    RV(["Real-Life Value<br/><b>Read the AI Job Market</b><br/>You can look at an AI job posting, cut through the jargon and see whether it describes a role you could grow into or work alongside."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>LLM API Calls with Keys and Templates</b><br/><i>&#40;API, Prompt Templates&#41;</i><br/>Takes the Python basics further by calling a language model from code with safe keys and reusable prompts."])
    F2(["Upcoming Session<br/><b>Reliable Prompts and Structured Outputs</b><br/><i>&#40;Step-by-Step, JSON&#41;</i><br/>Makes model answers dependable by asking for steps and for output in a fixed format."])
    F3(["Upcoming Module<br/><b>Module 3: AI for Creation and Automation</b><br/><i>&#40;Images, Workflows&#41;</i><br/>Moves into creating media with AI and building small automated workflows."])
  end
  P1 ==>|&nbsp;From Code to Careers&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Call a Model&nbsp;| F1
  F1 ==>|&nbsp;Make It Reliable&nbsp;| F2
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

- How AI changed from computers following rules people wrote by hand to computers learning patterns from examples, and why that one shift explains so much about today's AI
- Who actually builds an AI product, from the people who gather data to the people who write the code and design the experience
- Who keeps an AI product working after launch, and why that work never ends
- Where non-technical people fit in, and why domain knowledge and good judgement are in demand
- How to read an AI job posting and translate it into a plain list of what the job really needs

---

## Detailed Explanation

### How AI got here: from hand-written rules to learning from examples

Early AI systems, from the 1950s through the 1980s, worked by rules that people wrote by hand. An engineer sat with an expert and turned their knowledge into "if this, then that" statements. These **rule-based systems** worked well for narrow, stable problems but broke down when the real world got messy.

Take a spam filter. A rule-based version might say: if the email contains the word "lottery", mark it as spam. Spammers simply write "l0ttery", and the rule misses it. So the engineer adds another rule, then another, and the list never ends.

The big shift was **learning from examples**, called **machine learning**. Instead of writing the rules, you show the computer thousands of emails already marked "spam" or "not spam", and it finds the patterns itself. The idea is simple: examples in, patterns out. More data and more computing power made this approach stronger over time, which led to deep learning and then the large language models behind today's chatbots.

```
Rules era                          Learning era
people write the rules             people supply examples
computer follows them              computer finds the patterns
breaks on cases nobody foresaw     handles variety, but depends on its data

Rough timeline (not exact dates):
hand-written rules  ->  machine learning from examples  ->  deep learning  ->  language models
```

A useful analogy: teaching a child to recognise dogs by listing rules ("four legs, fur, barks") fails on a hairless breed or a silent one. Showing the child many dogs works better because they absorb the pattern.

> **Key mental model:** Rules mean a person writes the logic. Learning means a person gathers the examples. That is why data, and the people who prepare it, matter so much in modern AI.

---

### Who builds an AI product: a team, not a lone genius

Behind a polished AI feature, such as a support chatbot for an online shop, stands a team with different skills. Titles vary by company, but the jobs are broadly these:

```
Role                          What they do (plain language)
Product manager               decides what problem the AI should solve and what "good" looks like
Domain expert                 knows the subject (support, finance, HR) and says what is right or wrong
Data engineer                 collects and organises the data and keeps it flowing
Data analyst / data scientist explores the data, finds patterns, and tests ideas
Data labeller / annotator     marks examples correctly so models have good lessons to learn from
ML engineer                   builds, trains and adapts the model and makes it work in practice
AI researcher                 invents new methods and pushes what models can do
Software engineer             builds the app or website around the model
Designer                      shapes how people interact with the AI so it is clear and usable
```

Not every company has every role. A small team may have one person doing three jobs, and big companies split them further. The job title also does not always tell you the work, which is why reading the duties matters.

Follow one product, an AI assistant for a shop: the product manager defines the goal ("answer delivery questions correctly"), a data engineer gathers past support chats, labellers mark good and bad answers, an ML engineer adapts a model, a software engineer connects it to the website, and a designer decides how it shows up on screen.

> **Misconception to drop:** "AI is built by one person who knows Python." Most of the work around a model is data, product thinking, testing and design.

---

### Who runs it and where non-technical people fit

Launching is the start, not the end. Models can get things wrong, customers change what they ask, and rules and laws change. People who run and look after an AI product include:

```
Role                          What they do (plain language)
ML ops / platform engineer    keeps the system running, fast and affordable; updates it safely
Quality reviewer / evaluator  samples the answers, scores them, logs problems
AI operations / support       handles issues and escalations, and feeds problems back to the builders
Risk, legal, compliance       checks the product follows privacy rules, laws and company policy
Trainer / change manager      helps staff learn the tool and adopt it in daily work
Customer success              hears from customers, explains limits, reports what users need
```

This is where non-technical people fit in a big way. A good AI product needs people who understand the business, can judge whether an answer is right, write clear guidelines, spot risk and communicate with users. A finance professional who can say "that treatment of the invoice is wrong" is as valuable as someone who tunes the model, because without them nobody would know the model was wrong.

Non-technical does not mean no learning. It means your route in runs through your domain: you bring the context and judgement, and you learn enough AI vocabulary to work with the technical team.

> **Forward connection:** The session you take after this one starts calling a language model from code. That is the ML engineer and software engineer's world, and having just met their role will help you understand what those steps are for.

---

### Reading an AI job posting as plain-language requirements

Job postings mix three things: the real duties, the real requirements, and a lot of filler. Reading one well is a skill. Use four moves:

```
1. Find the verbs        what will you actually DO? (review, build, define, report)
2. Split the lists       "must have" versus "nice to have"
3. Translate the jargon  rewrite each buzzword in plain words
4. Check the fit         which items could you already do, which could you learn?
```

Example of translation:

```
Posting says                                    Plain-language version
"Drive cross-functional alignment"              get engineering, operations and legal to agree on one plan
"Define KPIs to measure model performance"      decide which numbers show whether the AI is doing its job
"Strong stakeholder management skills"          keep senior people informed and handle disagreements politely
"Build data pipelines"                          set up the automatic flow that moves and cleans data
"Experience with RAG"                           know how to let a model look things up in your documents
"Monitor model performance in production"       keep checking that the live system still answers well
```

A posting with a long "must have" list is often a wish list. A mixture of duties and requirements tells you a lot: if the duties are mostly "review", "write" and "report", the role is operational and judgement-based; if they are "train", "deploy" and "optimise", it is engineering.

> **Habit worth building:** For any posting, rewrite it in five lines: the job in one sentence, what you would do each week, the must-haves, the nice-to-haves, and the jargon you had to translate. If you cannot summarise it in plain words, the posting, not you, is probably the problem.

---

### Bringing it together: placing yourself in the AI landscape

```
1. Know the shift       rules were written by people; learning comes from examples
2. Know the team        build roles and run roles around every AI product
3. Find your angle      your domain knowledge, judgement and communication skills are inputs
4. Read postings        verbs first, split must from nice, translate jargon
5. Choose a next step   one skill to learn or one role to watch
```

> **Forward connection:** The coming sessions get more hands-on with how AI is called and controlled. Keep this team picture in mind: every technique you learn belongs to somebody's job.

---

## Practice Exercises

**1. Pattern Recognition — Rules or learning?**

Decide whether each system follows hand-written rules or learns from examples:

- A. A tax tool that applies "if income is over X then rate is Y" for each slab
- B. A photo app that learns to spot cats from thousands of photos marked "cat" or "not cat"
- C. A chatbot that learns how to reply from a huge collection of text
- D. A form that rejects any phone number not exactly ten digits

---

**2. Spot The Error — The one-person myth**

A friend says: "To work in AI you have to be a programmer who builds models. Everyone else just uses the tools. Once the model launches, the work is done." Find at least two errors and correct each using what you know about AI teams.

---

**3. Real-Life Application — Your seat at the table**

Pick your current job or one you know well. Write three things you know or do that an AI team building a tool for your department would need (for example, spotting a wrong answer or writing a clear policy). Then name the AI role closest to what you would do.

---

**4. Concept Detective — The job with no coding**

A posting for an "AI Operations Associate" asks for 2+ years of customer support experience, clear writing and comfort with spreadsheets, and says nothing about programming. A reader is surprised. Explain why an AI product team would hire this person and what they probably do all week.

---

**5. Planning Ahead — Decode this posting**

Rewrite this short posting as a plain-language list of requirements (the job in one sentence, what you would do weekly, must-haves, nice-to-haves, and jargon translated), then state which part you could do now and which you would need to learn:

"Seeking a dynamic Conversational AI Specialist to leverage cutting-edge LLM technology and drive end-to-end delivery of customer-facing assistants. You will define success metrics, craft and iterate prompts, partner with engineering on deployment, and ensure alignment with stakeholders. Requirements: 2+ years in a customer-facing or content role; strong written communication; familiarity with generative AI tools; experience with analytics dashboards. Bonus: knowledge of Python."
