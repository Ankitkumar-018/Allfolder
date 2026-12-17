# Instructor Reference: Session 4.3 — Careers in AI: Who Does What

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Conceptual with no-code hands-on (no software needed) | Tools: None; supplied `sample_ai_job_postings.md`, a shared doc or paper for notes | Prior: Python Basics for Working With AI | Next: LLM API Calls with Keys and Templates | Visual load: Medium | Room: virtual (screen share)

**Goal:** Teach how AI moved from hand-written rules to learning from examples, who builds and runs an AI product and what each role does, where non-technical people fit, and how to rewrite an AI job posting as plain-language requirements.

**Student profile:** Non-technical working professionals who have just written first lines of Python and want to understand the people and careers around AI.

**Key outcome:** By the end, every learner can explain the shift from rules to examples, list at least eight roles that build and run an AI product and what each does, name where their own skills fit, and has rewritten a job posting as a plain-language list.

| Block | Minutes |
|---|---|
| Opening — What Do You Picture? | 4 |
| Segment 1 — How AI got here: from rules to examples | 18 |
| Segment 2 — Who builds an AI product | 18 |
| Break 1 | 5 |
| Segment 3 — Who runs it, and where non-technical people fit | 18 |
| Segment 4 — Reading an AI job posting as plain language | 17 |
| Break 2 | 5 |
| Segment 5 — Hands-on: rewrite a job posting | 18 |
| Segment 6 — Common Mistakes | 9 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup (before class):** Send every learner `sample_ai_job_postings.md` (three invented postings, A, B and C, in this session folder) and ask them to have a blank document or paper ready for notes. No accounts or software are needed. Prepare the screen share with the tables in this script visible. All companies and postings are invented; do not quote them as real.

---

## Opening — What Do You Picture? `(4 min)`

> Instructor note: Last session's Python was a first look at what the technical team does day to day. Today we zoom out to the whole team and the careers around it.

Say: "Type in the chat one word for what you picture when you hear 'AI job'. Do not overthink it."

Expected:
```
Common answers: coder, engineer, data scientist, researcher, robot. Few will say product manager, reviewer, trainer or lawyer.
Read three aloud and say: "Notice how many of these are programmers. By the end of today you will have a much wider map."
```

---

## SEGMENT 1 — How AI Got Here: From Rules to Examples `(18 min)`

**Hook-in** `(30 sec)`

"Last session you wrote exact instructions in Python and it did exactly what you said. Early AI was built the same way: by people writing instructions. What changed?"

**Concept** `(4 min)`

Analogy: Teaching a child to recognise a dog by listing rules ("four legs, fur, barks") fails on a hairless breed or a silent one. Showing the child many dogs works far better, because they absorb the pattern without anyone writing it down.

**Early AI followed rules that people wrote by hand, while modern AI learns patterns from examples, which is what machine learning means.**

Why it matters: This shift explains why data and the people who prepare it are now central to AI, and why AI roles are so varied.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Rules era: people write the rules"] --> B["Machine learning: computers learn from examples"]
    B --> C["Deep learning: many-layered learning from large data"]
    C --> D["Language models: learn from huge amounts of text"]
```

> **Say while pointing:** "Read left to right: on the left, a person writes every rule; as you move right, the computer learns more and the person's job moves from writing rules to preparing examples. These are rough eras, not exact dates."

**Implementation / Demonstration** `(8 min)`

Compare the two approaches on a spam filter with invented emails.

Step 1 (3 min). Rules approach. An engineer writes: "If the email contains 'lottery', mark spam." Test it on four spam emails.

| # | Spam email text | Contains "lottery"? |
|---|---|---|
| 1 | win free prize now | No |
| 2 | claim your free prize | No |
| 3 | free cash claim now | No |
| 4 | urgent claim your cash | No |

Expected:
```
The rule catches 0 of 4 spam emails. The engineer must keep imagining new tricks and adding rules.
```

Step 2 (5 min). Learning approach. Give the computer eight emails already marked spam or not spam, and let it count words.

| # | Email text | Label |
|---|---|---|
| 1 | win free prize now | Spam |
| 2 | claim your free prize | Spam |
| 3 | free cash claim now | Spam |
| 4 | urgent claim your cash | Spam |
| 5 | meeting moved to Friday | Not spam |
| 6 | please review the report | Not spam |
| 7 | lunch on Friday | Not spam |
| 8 | report review meeting notes | Not spam |

Count how often words appear in each group.

Expected:
```
"free": in 3 of 4 spam emails (1, 2, 3), in 0 of 4 non-spam
"claim": in 3 of 4 spam emails (2, 3, 4), in 0 of 4 non-spam
"report", "review", "meeting": each in 2 of 4 non-spam emails, 0 of 4 spam
Nobody wrote a rule. The pattern came from the examples.
```

Test two new emails with this pattern. "claim your free lunch voucher": two strong spam clues (claim, free), one weak non-spam clue (lunch, 1 of 4 non-spam), so it leans spam. "meeting about the report on Friday": three non-spam clues (meeting, report, Friday) and no spam clues, so it is not spam.

Say: "This is a toy version, real systems use far more data and cleverer maths, but the idea is the same: examples in, patterns out. The trade-off: it only learns what the examples show, so if your examples are poor, the pattern is poor. That is why someone has to collect and check the data, which is a job."

**Key point**

**Rules mean people write the logic; learning means people supply the examples, so data work is real work.**

**Room check** `(30 sec)`

> **Ask:** "A spam filter that learns from marked examples starts missing a new kind of spam. Is the fix to add a rule, or to add something else?"
>
> **Answer:** Add fresh examples of the new kind of spam (with correct labels) so it can learn the pattern.

**Student try** `(3 min)`

Write one thing in your own work that could be done with hand-written rules and one that would need learning from examples, with one line why.

Success: One rule-style task (a clear if-then) and one example-style task (patterns that are hard to write down).

---

## SEGMENT 2 — Who Builds an AI Product `(18 min)`

**Hook-in** `(30 sec)`

"If learning from examples needs data, someone must collect it, clean it and judge it. Let's meet the team that builds an AI product."

**Concept** `(4 min)`

Analogy: Making a film. The audience sees the actors, but behind them are writers, camera crew, editors, lighting, a director and a producer. An AI product works the same way: the model is the star, but a whole crew builds the experience.

**Building an AI product takes a team: product managers and domain experts set the goal, data engineers and labellers prepare the data, data scientists and ML engineers build the model, software engineers and designers turn it into something people use.**

Why it matters: Knowing the roles shows you how many different skills the field needs, and which ones sit next to your own.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Define the problem"] --> B["Prepare the data"]
    B --> C["Build and adapt the model"]
    C --> D["Build the product around it"]
    D --> E["Test and check quality"]
```

> **Say while pointing:** "Start at the left box where the goal is set; each arrow hands work to the next team, and the last box, testing, sends problems back to the start."

**Implementation / Demonstration** `(8 min)`

Follow one invented product: an AI assistant for Northwind Retail that answers delivery questions. Walk through each stage and name who does it.

| Stage | What happens | Role |
|---|---|---|
| Define the problem | Decide the assistant should answer delivery questions and what a good answer is | Product manager, with a domain expert from support |
| Prepare the data | Gather past support chats, remove private details, organise them | Data engineer |
| Label examples | Mark which past replies were good and which were poor | Data labeller or annotator, guided by the domain expert |
| Explore and test ideas | Look for patterns in the data; see what questions are common | Data analyst or data scientist |
| Build and adapt the model | Choose and adapt a model; test that it works in practice | ML engineer (an AI researcher invents new methods where needed) |
| Build the product | Connect the model to the website and apps | Software engineer |
| Shape the experience | Decide what the chat looks like, how it admits uncertainty | Designer |

Expected:
```
Learners should see about nine named roles in one project: product manager, domain expert, data engineer, data labeller, data analyst or scientist, ML engineer, AI researcher, software engineer, designer.
Only one or two of these are mainly "build the model". Most are data, product, domain and design work.
```

Say: "Titles vary. At a small company one person might be data analyst and data engineer. At a large company, labelling alone may be a team. What matters is the work, not the job title, which is why we will read duties, not titles, in a moment. Also worth knowing: some roles you may meet are prompt specialist, solutions engineer and AI trainer, which are different labels for work that mixes these skills."

**Key point**

**An AI product is built by a team, and only a few of the roles are about building the model itself.**

**Room check** `(30 sec)`

> **Ask:** "Who is responsible for marking past support replies as good or poor so the model can learn?"
>
> **Answer:** The data labeller or annotator, guided by a domain expert.

**Student try** `(3 min)`

Match each duty to a role in the chat: (a) decides what the assistant should do, (b) builds the chat screen, (c) cleans and moves the data, (d) trains and adapts the model.

Success: (a) product manager, (b) software engineer or designer, (c) data engineer, (d) ML engineer.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: the product is launched. Who looks after it, and where do people from sales, HR, finance and operations fit?"

---

## SEGMENT 3 — Who Runs It, and Where Non-Technical People Fit `(18 min)`

**Hook-in** `(30 sec)`

"Segment 2 ended at launch. In real life launch is the start: models get things wrong, customers change what they ask, and policies shift. Who handles that?"

**Concept** `(4 min)`

Analogy: Opening a restaurant is not the end of the work. Someone checks the food every day, fixes complaints, orders supplies, makes sure the kitchen follows food-safety rules, and trains new staff. The same ongoing care keeps an AI product good.

**Running an AI product means keeping it working, checking its quality, handling problems, following rules and laws, and helping people use it, and many of these jobs call for domain knowledge more than coding.**

Why it matters: This is where most people entering the field from other careers find their place.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TD
    L["Product live"] --> M["Keep it running: ML ops / platform engineer"]
    L --> Q["Check answers: quality reviewer / evaluator"]
    L --> H["Handle issues: AI operations / support"]
    L --> R["Follow rules: risk, legal, compliance"]
    L --> T["Help people adopt it: trainer / change manager"]
    Q --> F["Feed problems back to builders"]
    H --> F
```

> **Say while pointing:** "The top box is the live product; the five branches below are the running jobs, and the two lines on the right show how problems flow back up to the builders."

**Implementation / Demonstration** `(8 min)`

Step 1 (3 min). Walk the running roles.

| Role | What they do in plain language |
|---|---|
| ML ops / platform engineer | Keeps the system running, fast and affordable; updates it safely |
| Quality reviewer / evaluator | Samples answers, scores them against guidelines, logs problems |
| AI operations / support | Handles escalations and passes problems to the builders |
| Risk, legal, compliance | Checks the product follows privacy rules, laws and company policy |
| Trainer / change manager | Helps staff learn the tool and change how they work |
| Customer success | Hears what users need and explains the tool's limits |

Step 2 (5 min). Where would these five invented people fit? Ask for a role and a reason for each.

| Person | Domain background | A good fit |
|---|---|---|
| Rhea | HR manager | Domain expert for an HR assistant; trainer; reviewer of fairness in answers |
| Dev | Accountant | Evaluator checking whether finance answers are correct; domain expert for finance tools |
| Priya | Sales executive | Product input for a sales assistant; customer success; reviewer of outreach quality |
| Mohan | Teacher | Content and guidelines writer; trainer; designer of learning-oriented assistants |
| Sana | Operations lead | AI operations; process owner; deciding when to escalate to a human |

Expected:
```
Several roles fit each person; there is no single right answer.
The pattern: their value comes from knowing the business (what is right, what is risky, what the user needs), plus clear writing and judgement.
```

Say: "Notice no one was told to learn to program first. You would still pick up AI vocabulary, how to write good prompts and examples, and how to test outputs. Those are skills you are already practising in this course."

**Key point**

**Running an AI product is ongoing work, and non-technical people fit in through domain knowledge, quality judgement, policy, training and communication.**

**Room check** `(30 sec)`

> **Ask:** "A finance professional reads the AI's answers and flags that it applied the wrong tax treatment. Which part of the AI team's work is this?"
>
> **Answer:** Quality evaluation, with domain expert input, which is part of running the product.

**Student try** `(3 min)`

Finish this sentence in the chat: "In an AI product at my company, I would be the person who ___." Name the role closest to it.

Success: A sentence rooted in a real skill or knowledge area, and a matching role from today's tables.

---

## SEGMENT 4 — Reading an AI Job Posting as Plain Language `(17 min)`

**Hook-in** `(30 sec)`

"You now know the roles. But a posting says 'drive cross-functional alignment' when it means something much simpler. Let's learn to read between the buzzwords."

**Concept** `(4 min)`

Analogy: A restaurant menu that says "a deconstructed medley of seasonal garden elements, kissed by smoke". You ask the waiter, and it is a salad with grilled vegetables. A job posting is also a menu in fancy words; your task is to translate it to what you will actually be eating.

**To read a job posting as plain-language requirements, find the verbs that describe the real work, split must-haves from nice-to-haves, translate the jargon, and check which items you already do.**

Why it matters: Many people rule themselves out of roles because of jargon, or apply to roles that do not fit; translating first gives you a realistic view.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Find the verbs"] --> B["Split must vs nice"]
    B --> C["Translate the jargon"]
    C --> D["Check the fit"]
```

> **Say while pointing:** "The four boxes are the four moves in order: verbs first, then the two lists, then jargon, and last your own fit."

**Implementation / Demonstration** `(8 min)`

Open Posting A (AI Product Manager) and decode it live with the room.

Step 1. Verbs: define, work with, gather, partner, present. Real work: decide the goal, agree on features with engineers, listen to users, work with legal, report progress.

Step 2. Split: must-haves are product management experience, understanding of what AI can and cannot do, clear requirements, communication, SQL and dashboards. Nice-to-have: A/B testing, support or e-commerce background.

Step 3. Translate the jargon.

| Posting says | Plain-language version |
|---|---|
| Drive cross-functional alignment | Get engineering, data and operations to agree on one plan |
| Define KPIs | Decide which numbers show whether the assistant is working |
| Prioritise features | Decide what gets built first and what waits |
| User stories and acceptance criteria | Short descriptions of what users need and how we will know it is done |
| Stakeholder management | Keep senior people informed and handle disagreements |
| Comfort with SQL and dashboards | Be able to look at numbers in a database or chart and read them |
| A/B tests | Compare two versions to see which works better |

Expected:
```
Plain-language summary of Posting A:
The job: decide what the support assistant should do and whether it is good enough to launch.
Weekly work: talk to support agents and customers, agree priorities with engineers, check the key numbers, brief senior leaders, work with legal on safety.
Must-have: 3+ years of product management, understanding of AI's strengths and limits, clear writing, communication, basic SQL and dashboards.
Nice-to-have: A/B testing, support or e-commerce background.
```

Say: "The posting never says 'write code'. A product manager with support or operations experience and some AI knowledge is a real fit. Also worth knowing: terms you may see are 'generative AI', 'LLM', 'RAG', 'MLOps', and 'fine-tuning'. They signal technical roles, where the translation is: 'a language model', 'letting a model look things up in documents', 'keeping the system running', and 'adapting a model to your data'."

**Key point**

**Read postings for the verbs and split must-haves from nice-to-haves, then translate every buzzword into plain words.**

**Room check** `(30 sec)`

> **Ask:** "A posting says 'Define KPIs to measure model performance'. What is this in plain language?"
>
> **Answer:** Decide which numbers show whether the AI is doing its job well.

**Student try** `(2 min)`

Pick one phrase from Posting B and translate it in the chat into plain words.

Success: A plain translation with no jargon, for example "build data pipelines" becomes "set up the automatic flow that moves and cleans data".

---

## Break 2 `(5 min)`

Re-entry hook: "After the break, you do the full rewrite on your own: pick a posting and turn it into five clear lines."

---

## SEGMENT 5 — Hands-on: Rewrite a Job Posting `(18 min)`

**Hook-in** `(30 sec)`

"We decoded Posting A together. Now you rewrite Posting B or C by yourself, using the four moves."

**Concept** `(4 min)`

Analogy: A good translator does not translate word by word; they convey the meaning in the way a local would say it. Rewriting a posting is translating from corporate-speak to plain language.

**A plain-language rewrite states the job in one sentence, the weekly work, the must-haves, the nice-to-haves, and the jargon translated.**

Why it matters: This five-line format lets you compare roles side by side, share them with a colleague, or use them to prepare a CV or conversation with a recruiter.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TD
    P["Posting"] --> J["1. The job in one sentence"]
    P --> W["2. Weekly work"]
    P --> M["3. Must-haves"]
    P --> N["4. Nice-to-haves"]
    P --> G["5. Jargon translated"]
```

> **Say while pointing:** "The posting at the top splits into the five lines of your rewrite; fill in each box from top to bottom."

**Implementation / Demonstration** `(8 min)`

Step 1 (1 min). Choose Posting B (Machine Learning Engineer, harder) or Posting C (AI Operations Associate, easier).

Step 2 (5 min). In your notes, write five lines: (1) the job in one sentence, (2) what you would do each week, (3) must-haves, (4) nice-to-haves, (5) four jargon terms translated. No jargon in your own words.

Step 3 (2 min). Add: "Could I do this now? What would I need to learn?" Share one line in the chat.

Expected (model answer for Posting C):
```
The job: read the AI assistant's answers, score them, and report where it goes wrong.
Weekly work: review a sample of answers, log wrong or risky ones, update example answers and guidelines with the product team, escalate risky answers, write a short weekly quality summary.
Must-have: 2+ years in support, quality or operations; careful, clear writing; comfort with spreadsheets.
Nice-to-have: retail or consumer-protection knowledge; basic SQL; prompt writing experience.
Jargon: "labelling guidelines" = written rules for how to mark an answer good or poor; "escalation" = passing a risky case to a human expert; "quality trends" = whether answers are getting better or worse over time.
```

Expected (model answer for Posting B, shorter):
```
The job: build and run the models that decide which products to show each shopper.
Weekly work: prepare data, train and test models, measure how well they work, check them once live, work with website engineers to put them on the site.
Must-have: strong Python and SQL, ML libraries, statistics and evaluation, experience putting models live and on a cloud platform.
Nice-to-have: language-model work, fine-tuning, RAG, published research.
Jargon: "data pipelines" = automatic data flow; "MLOps" = keeping models running and updated; "evaluation metrics" = numbers that score the model; "retrieval-augmented generation" = letting a model look things up in documents.
Fit: a technical role; a non-technical learner would need Python, SQL and statistics first.
```

Say: "Compare yours with the model. Which items did you find hardest to translate? Notice that Posting C needs skills many people in this room already have, and Posting B would take real study. Neither is better; they are different doors into the same field."

**Key point**

**A good rewrite turns a posting into five plain lines, and shows you whether the role is operational, product-focused or engineering.**

**Room check** `(30 sec)`

> **Ask:** "In Posting C, 'escalate' appears. What does it mean in one sentence?"
>
> **Answer:** Pass a risky or tricky case to a human expert or the right team for a decision.

**Student try** `(3 min)`

Post your "Could I do this now? What would I need to learn?" line in the chat.

Success: One honest sentence naming what you could do now and one gap, tied to the posting.

---

## SEGMENT 6 — Common Mistakes `(9 min)`

### Mistake 1: Thinking AI jobs are all programming

**Wrong:**
"If I do not code, there is no place for me in AI."

**Right:**
Many roles build and run AI with domain knowledge, evaluation, policy, training and communication.

**Why it matters:** This belief stops capable professionals from applying to roles that fit them.

### Mistake 2: Believing the work ends at launch

**Wrong:**
"Once the model is trained, the AI is finished."

**Right:**
Running an AI product is ongoing: monitoring, quality checks, issue handling and updates.

**Why it matters:** Skipping the running roles leads to unchecked wrong answers.

### Mistake 3: Judging a role by its title

**Wrong:**
"Conversational AI Specialist is clearly an engineering job."

**Right:**
Read the duties: verbs like "write" and "review" point to content and operations work; "train" and "deploy" point to engineering.

**Why it matters:** Titles are inconsistent across companies; duties tell the truth.

### Mistake 4: Treating a long requirements list as a strict gate

**Wrong:**
Not applying because you only match four of ten bullets.

**Right:**
Split must-haves from nice-to-haves and judge your fit on the real core.

**Why it matters:** Many lists are wish lists, and the core is usually shorter.

### Mistake 5: Saying "learning from examples" means the AI needs no people

**Wrong:**
"AI learns by itself, so humans are not needed."

**Right:**
People choose, clean and label the examples, and check the results.

**Why it matters:** Poor examples produce poor AI, which is why data and review roles exist.

**Live room check:**

> **Ask:** "A posting for an 'AI Specialist' lists: review answers weekly, write guidelines, summarise trends, 2+ years in support. Engineering role or operations role?"
>
> **Answer:** Operations and quality: the verbs are review, write and summarise, and the requirements are support experience, not coding.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Explain how AI moved from following hand-written rules to learning from examples | Rules are written by people; machine learning finds patterns from labelled examples, so data matters. |
| List the roles that build and run an AI product and what each does | Build: product manager, domain expert, data engineer, labeller, analyst or scientist, ML engineer, researcher, software engineer, designer. Run: ML ops, evaluator, AI operations, risk and legal, trainer, customer success. |
| Rewrite an AI job posting as a plain-language list of requirements | Find the verbs, split must from nice, translate jargon, then check your fit. |

**Quick quiz (5 min, 10 questions, cold-call or chat; answers in brackets):**

1. In the rules era, who wrote the logic? (People, by hand)
2. What does machine learning learn from? (Examples)
3. Why did the "lottery" rule fail? (Spammers changed wording; rules cannot foresee every trick)
4. Which role marks examples as good or poor? (Data labeller or annotator)
5. Which role decides what problem the AI should solve? (Product manager, with domain experts)
6. Which role keeps the system running and updated? (ML ops or platform engineer)
7. Name one way a non-technical person helps run an AI product. (Any: reviewing answers, domain expertise, policy, training users)
8. What are the four moves for reading a posting? (Find verbs, split must from nice, translate jargon, check fit)
9. "Define KPIs" means what, in plain words? (Decide which numbers show if the AI is working)
10. Is the job title or the duty list a better guide to the work? (The duty list)

**Path forward:**
LLM API Calls with Keys and Templates — Now that you know the engineers and operators behind AI, you will take a hands-on step into their world. Next session you call a language model from code in Colab, learn why API keys must stay out of your scripts, and build reusable prompt templates.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- The history is deliberately light and approximate. Do not quote precise dates; say "roughly" and "eras".
- The spam example is a toy; say so. Real filters use more data and better maths.
- Some learners worry they are "too late" or "not technical enough". Return to Segment 3's table and the Posting C rewrite.
- Do not give salary or hiring-demand claims; you cannot support them from this material.
- All postings are invented; real postings vary and may list inflated or overlapping requirements.

### Materials Checklist

- [ ] `sample_ai_job_postings.md` sent to every learner before class
- [ ] Shared doc or paper for each learner's notes
- [ ] Tables from Segments 1 to 4 on slides or ready to paste in chat
- [ ] Model answers for Postings B and C ready to reveal after Segment 5

### Timing Contingencies

- Running short: Do only Posting C in Segment 5 and trim Step 2 of Segment 3 to three people.
- Running ahead: Have learners also rewrite Posting B and compare the two roles, or write a posting for a role at their own company.

### Answer Key

- Opening: any answers; use them to show the narrow picture.
- S1 Try: rule example is any clear if-then (for example, approvals over a fixed amount); example-based is anything pattern-like (for example, spotting unhappy customers).
- S2 Try: (a) product manager, (b) software engineer or designer, (c) data engineer, (d) ML engineer.
- S3 Try: any sentence rooted in a real skill and a matching role.
- S4 Try: any jargon-free translation of a posting phrase.
- S5: see the two Expected model answers; Try: an honest could-do and gap sentence.

### Glossary

- **Rule-based system:** A program that follows if-then rules written by people.
- **Machine learning:** Learning patterns from examples instead of hand-written rules.
- **Data labeller:** A person who marks examples correctly so a model can learn from them.
- **ML engineer:** A person who builds, adapts and deploys models.
- **ML ops:** The work of keeping an AI system running, updated and monitored.
- **Domain expert:** A person who knows the subject, such as finance or support.
- **KPI:** A key number that shows whether something is working.
- **Escalate:** Pass a tricky or risky case to a human expert.
