# <font color='#1d4ed8'>Lecture Script: Masterclass: AI First Enterprise Strategy</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Change how the company plans, budgets and decides | Compare how an AI-first company plans, budgets and decides with how a company that adds AI to existing work does so | 25 |
| 2 | Choose what to fund first | Rank candidate AI initiatives by impact and organisational readiness | 30 |
| 3 | Price the whole solution | Evaluate a business case against the full cost of building and running a solution, not the cost of its pilot | 35 |
| 4 | Track it after launch | Select the measures a leadership team tracks once AI is part of the operating model | 20 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: keep Topic 1 discussion tight. Protect the time for Topic 3, where learners do the most arithmetic.

---

## <font color='blue'>Scenario</font>

A Taj-style hotel chain is choosing where to spend on AI. Its leadership team has one slide in front of it.

| What the slide says | What the slide leaves out |
|:--|:--|
| A booking-change assistant pilot cost **₹40 lakh** | The cost to build it for every hotel |
| At full scale it can create **₹9 crore** of value a year | The cost to run it every year |
| "It pays back in under a month" | Six other ideas competing for the same money |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting. All figures and scores are invented for teaching and make no claim about any real company.

---

## <font color='blue'>Problem Statement</font>

The chief executive reads the slide and divides ₹0.4 crore by ₹9 crore a year.

$$\frac{0.4}{9} \times 12 \approx 0.53 \text{ months}$$

The team approves the assistant at once. Later, the finance head finds bills for integration, security reviews, monitoring staff and every request the assistant handles. The dashboard still shows rising use, so nobody asks whether the money is coming back.

> <font color='purple'>**Which AI initiative should the chain fund first, at what full cost, and how will its leaders know whether it is working?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "Is a payback of under a month believable? Yes / No / Need more facts." Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

You need arithmetic and a few terms. Any sheet, such as Google Sheets, can repeat every calculation.

| Term | Plain meaning |
|:--|:--|
| **AI-first** (our working definition) | A company that asks what AI can change in the work when it plans, budgets and decides |
| **Initiative** | One proposed AI project with a business aim |
| **Impact** | Annual value at full scale, from stated assumptions |
| **Readiness** | How prepared data, processes, skills and governance are, each scored 1 to 5 |
| **Governance** | Who owns the system, what rules it follows and who checks it |
| **Pilot** | A small, limited trial |
| **Build cost** | One-time cost to make the solution work at full scale |
| **Run cost** | The cost of keeping it working: fixed yearly cost plus cost per use |
| **Guardrail** | A limit, agreed in advance, that must not be crossed |

$$\boxed{\text{Annual net} = \text{Annual value} - \text{Fixed run cost} - \text{Uses} \times \text{Run cost per use}}$$

> <font color="red">**🎯 Instructor Note**</font> "AI-first" has no single agreed definition. Say that this class uses the working definition in the table.

---

## <font color='blue'>How: Walking Through the Hotel Chain's AI Decision</font>

```mermaid
flowchart LR
    A["Topic 1<br>Plan, budget, decide"] --> B["Topic 2<br>Rank initiatives"]
    B --> C["Topic 3<br>Full cost"]
    C --> D["Topic 4<br>Leadership measures"]
    D --> E["Closing<br>Fund, price, track"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: How an AI-First Company Plans, Budgets and Decides</font> `25 min`

> <font color='purple'>**The slide asked for one quick yes. What should a company change so that it does not decide this way?**</font>

Earlier you compared AI-enabled, AI-native and frontier companies by how central AI is to them. That describes what a company **is**. This topic looks at how its leaders **work**.

### <font color='green'>Example: two ways of running the same company</font>

> <font color='purple'>**What changes when AI is part of how the company is run?**</font>

| Activity | Adds AI to existing work | AI-first (our working definition) |
|:--|:--|:--|
| **Plan** | Starts from the current process and looks for places to add a tool | Starts from the business goal and asks which work should be redesigned |
| **Budget** | Approves a project's full amount once, in the yearly cycle | Releases money in stages, as evidence arrives |
| **Budget lines** | Shows build cost; running costs appear later | Shows build and run costs from the start |
| **Decide** | The most senior or most excited voice carries the room | A named owner decides against rules written in advance |
| **People** | Training follows after launch | Role changes and training are part of the plan |
| **Review** | Asks, "Did we launch it?" | Asks, "Is it creating value safely?" |

#### <font color='#c2410c'>Logic Explanation</font>

- AI results are **uncertain before testing**. Staged money lets the company learn before it commits more.
- Many AI solutions **cost money each time they are used**. A budget without run cost is incomplete.
- AI output can be **wrong**. Someone must own the checks and have the power to stop it.
- AI-first does **not** mean using AI everywhere. "No AI needed here" is a valid result.

> <font color='green'>**Result**</font> The difference lies in planning, money and decision rules, not in the number of AI tools bought.

### <font color='green'>Extending it: releasing money at gates</font>

> <font color='purple'>**Three ideas each need ₹3 crore in total. How much money is spent if two of them fail?**</font>

Each idea moves through three stages. A **gate** is a check that must be passed before the next stage is funded.

| Stage | Money released | Gate question to pass |
|:--|:-:|:--|
| Explore | ₹0.1 crore | Is the problem worth solving, and is data available? |
| Pilot | ₹0.4 crore | Does it work on real cases within the agreed limits? |
| Scale | ₹2.5 crore | Does the full-cost business case hold? |

Idea Z fails after Explore. Idea Y fails after the Pilot. Idea X passes both.

**Predict before running: What will happen?**

> <font color="red">**🎯 Instructor Note**</font> Expected: ₹3.6 crore instead of ₹9 crore. A common guess is ₹3 crore, which forgets money spent on Y and Z.

$$\text{Staged spend} = \underbrace{3.0}_{X} + \underbrace{(0.1 + 0.4)}_{Y} + \underbrace{0.1}_{Z} = 3.6 \text{ crore}$$

$$\text{Spent on ideas that failed} = 0.5 + 0.1 = 0.6 \text{ crore, instead of } 6.0 \text{ crore}$$

<p align="center"><img src="images/01_stage_funding.png" alt="Bar chart comparing upfront and staged spending: idea X 3.0 and 3.0 crore, idea Y 3.0 and 0.5 crore, idea Z 3.0 and 0.1 crore" width="900"></p>

> <font color='green'>**Result**</font> Gates cut the money spent on failed ideas from ₹6 crore to ₹0.6 crore in this example.

This saving depends on two assumptions. The gates must detect the weak ideas, and the upfront approach must spend its full approval on them.

> <font color='#b45309'>**Common mistake**</font> Writing the gate rule after seeing the pilot result. Write the pass and stop limits before the stage begins.

### <font color='purple'>Quiz 1</font>

**Question:** Which action best matches AI-first budgeting, as defined in this class?

**Options:**
- A) Give every department the same yearly amount for AI tools
- B) Fund a small stage, and release more only when written gate limits are met
- C) Approve the full project cost at once so the team never waits for money
- D) Budget the build cost now and add running costs when the bills arrive

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: equal shares ignore the business goal and the evidence.
- **B)** Correct: money follows evidence, and the rule exists before the result.
- **C)** Wrong: the full amount is exposed before anything is proven.
- **D)** Wrong: the decision is made without knowing what running will cost.

---

## <font color='blue'>Topic 2: Ranking Initiatives by Impact and Readiness</font> `30 min`

> <font color='purple'>**Staged funding says how to release money. Which idea should receive it first?**</font>

Earlier you checked an organisation's readiness on data, processes, skills and governance, and looked for the weakest one. Here you apply those four checks to each initiative.

### <font color='green'>Example: one score for seven initiatives</font>

> <font color='purple'>**What happens if we multiply impact by average readiness?**</font>

$$\text{Simple score} = \text{Impact} \times \frac{\text{Average readiness}}{5}$$

| ID | Initiative | Impact (₹ cr a year) | Data, Process, Skills, Governance | Average | Simple score |
|:-:|:--|:-:|:-:|:-:|:-:|
| A | Booking-change assistant | 9.0 | 4, 4, 3, 4 | 3.75 | 6.75 |
| B | Equipment failure prediction | 14.0 | 2, 3, 2, 3 | 2.50 | 7.00 |
| C | Staff roster planner | 11.0 | 4, 4, 4, 1 | 3.25 | **7.15** |
| D | Vendor invoice processing | 3.0 | 5, 4, 4, 4 | 4.25 | 2.55 |
| E | Complaint reply drafting | 1.2 | 4, 4, 4, 4 | 4.00 | 0.96 |
| F | Room-price forecasting | 6.0 | 3, 2, 3, 3 | 2.75 | 3.30 |
| G | Social media reply generator | 0.8 | 3, 2, 3, 2 | 2.50 | 0.40 |

**Predict before running: What will happen?** Which initiative tops the list, and would you fund it?

> <font color="red">**🎯 Instructor Note**</font> C tops the simple score. Ask learners to find its governance score before they agree.

For C:

$$11.0 \times \frac{3.25}{5} = 7.15$$

#### <font color='#c2410c'>Logic Explanation</font>

- C's governance score is **1**. In this case, it has no owner and no agreed checks for fairness or labour rules.
- Its strong data, process and skills scores **hide that gap** inside the average.
- A roster affects people's working hours, so a missing check can harm staff.

> <font color='green'>**Result**</font> The simple score ranks C first, although one serious weakness should stop it from scaling today.

### <font color='green'>Extending it: gate by the weakest check</font>

> <font color='purple'>**What changes if readiness equals the lowest of the four scores?**</font>

$$\boxed{\text{Readiness gate} = \min(\text{Data}, \text{Process}, \text{Skills}, \text{Governance})}$$

This class uses two limits. **High impact** means at least ₹5 crore a year. **Ready** means a weakest score of at least 3. A company should choose its own limits before scoring.

| Group | Rule | Initiatives, highest impact first | Action |
|:--|:--|:--|:--|
| **Fund now** | High impact, ready | A | Move to the next funding gate |
| **Build readiness first** | High impact, not ready | B (14.0), C (11.0), F (6.0) | Fund the gap, not the full solution |
| **Quick wins** | Low impact, ready | D (3.0), E (1.2) | Do if capacity remains |
| **Park** | Low impact, not ready | G | Revisit later |

<p align="center"><img src="images/02_portfolio_matrix.png" alt="Two by two chart of seven initiatives by annual impact and weakest readiness score; only initiative A is in the fund now area" width="900"></p>

The funding order is **A, then D and E**. In parallel, the chain can close readiness gaps for B, C and F.

> <font color='green'>**Result**</font> A ranks first: it is the only initiative that has both high impact and no check below 3.

### <font color='green'>Extending it: test whether the ranking is stable</font>

> <font color='purple'>**What if one score or one limit moves?**</font>

> <font color="red">**🎯 Instructor Note**</font> Ask learners to answer both rows before showing the last column.

| Change | What happens |
|:--|:--|
| A's skills score drops from 3 to 2 | A moves to "Build readiness first"; no high-impact idea is ready |
| C's governance score rises from 1 to 3 | C becomes ready and ranks above A, because 11.0 is greater than 9.0 |

#### <font color='#c2410c'>Logic Explanation</font>

- Scores are judgements. Write the **evidence** for each score next to it.
- If a one-point change flips the decision, **check that score** with a second reviewer.
- Impact here is gross annual value. It does **not** yet subtract any cost.

> <font color='#b45309'>**Common mistake**</font> Treating a high impact number as permission to fund. Impact shows what is possible; readiness shows what can be delivered now.

### <font color='purple'>Quiz 2</font>

**Question:** Initiative H has impact ₹12 crore a year. Its four readiness scores are 5, 5, 5 and 2. Using this class's limits, where does it go?

**Options:**
- A) Fund now, because its average readiness is 4.25
- B) Park, because one score is below 3
- C) Build readiness first, because impact is high and the weakest score is 2
- D) Quick wins, because three of its four scores are 5

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: the average is 4.25, but the gate uses the weakest score.
- **B)** Wrong: parking is for ideas with low impact that are not ready.
- **C)** Correct: ₹12 crore passes the impact limit, and 2 fails the readiness gate.
- **D)** Wrong: quick wins have low impact and pass the readiness gate.

---

## <font color='blue'>Topic 3: The Full Cost of Building and Running</font> `35 min`

> <font color='purple'>**Initiative A ranks first. Does its business case still hold when we count more than the pilot?**</font>

Earlier you computed annual value, found a break-even volume and compared best, base and worst cases. This topic puts the full cost into those tools.

### <font color='green'>Example: the full base case for initiative A</font>

> <font color='purple'>**What does A earn after the running costs?**</font>

| Assumption (invented for teaching) | Value |
|:--|:--|
| Booking-change requests a year, all sent to the assistant | 30 lakh |
| Resolution rate: share finished correctly without a staff member | 50% |
| Saving for each resolved request | ₹60 |
| Run cost for **every** request the assistant handles | ₹6 |
| Fixed run cost a year: monitoring team | ₹1.6 crore |
| Fixed run cost a year: platform and licences | ₹0.8 crore |
| Fixed run cost a year: testing, updates and compliance | ₹0.6 crore |
| One-time build: integration, data fixes, security review, training, process change | ₹6.0 crore |
| Pilot | ₹0.4 crore |

**Predict before running: What will happen?** Guess the payback time before you calculate it.

> <font color="red">**🎯 Instructor Note**</font> Expected: about 18 months, not 0.53 months. Ask which cost learners forgot in their guess.

$$\text{Annual value} = 30{,}00{,}000 \times 0.50 \times 60 = ₹9.0 \text{ crore}$$

$$\text{Annual run cost} = 3.0 + (30{,}00{,}000 \times ₹6) = 3.0 + 1.8 = ₹4.8 \text{ crore}$$

$$\text{Annual net} = 9.0 - 4.8 = ₹4.2 \text{ crore}$$

$$\text{Payback} = \frac{6.0 + 0.4}{4.2} \approx 1.52 \text{ years} \approx 18.3 \text{ months}$$

#### <font color='#c2410c'>Logic Explanation</font>

- The slide compared **gross** value with the **pilot** cost only.
- Run cost applies to all 30 lakh requests, **including those that staff must finish**.
- The saving is real only if the freed staff time lowers cost or does other needed work.
- This payback assumes the full base performance from the first day. A slower start makes it longer.

> <font color='green'>**Result**</font> A still pays back in the base case, but in about 18 months instead of under one month.

### <font color='green'>Extending it: the three-year cost</font>

> <font color='purple'>**How large is the pilot beside everything the chain will spend in three years?**</font>

We use three years for this class. We do not discount future money, so these totals are simple sums.

| Cost over three years | ₹ crore |
|:--|:-:|
| Pilot | 0.4 |
| Build | 6.0 |
| Fixed run cost: $3 \times 3.0$ | 9.0 |
| Per-use run cost: $3 \times 1.8$ | 5.4 |
| **Total cost** | **20.8** |
| Value: $3 \times 9.0$ | 27.0 |
| **Net: $27.0 - 20.8$** | **6.2** |

<p align="center"><img src="images/03_full_cost.png" alt="Bar chart of three-year costs: pilot 0.4, build 6.0, fixed running 9.0 and per-use running 5.4 crore, total 20.8 crore" width="900"></p>

> <font color='green'>**Result**</font> The pilot is only about 1.9% of the three-year cost, so it cannot stand in for the business case.

### <font color='green'>Extending it: best, base, worst and break-even</font>

> <font color='purple'>**How low can the resolution rate fall before A loses money over three years?**</font>

Let $r$ be the resolution rate. All other assumptions stay fixed.

$$\text{Three-year net} = 3 \times (18r - 4.8) - 6.4 = 54r - 20.8$$

$$\boxed{r_{\text{break-even}} = \frac{20.8}{54} \approx 38.5\%}$$

> <font color="red">**🎯 Instructor Note**</font> Ask first: "Is a 35% resolution rate still profitable?" Many will say yes, because one year alone is positive.

| Case | Resolution rate | Annual value | Annual net | Three-year net |
|:--|:-:|:-:|:-:|:-:|
| Best | 60% | ₹10.8 cr | ₹6.0 cr | ₹11.6 cr |
| Base | 50% | ₹9.0 cr | ₹4.2 cr | ₹6.2 cr |
| Worst | 35% | ₹6.3 cr | ₹1.5 cr | **−₹1.9 cr** |

<p align="center"><img src="images/04_breakeven.png" alt="Line chart of three-year net against resolution rate, crossing zero at 38.5 percent, with worst, base and best cases marked" width="900"></p>

**Volume needed to break even at a 50% resolution rate:** each request brings an average net saving of $0.50 \times 60 - 6 = ₹24$. We spread the ₹6.4 crore of one-time cost over three years.

$$\text{Requests a year} = \frac{₹3.0\text{ cr} + ₹6.4\text{ cr}/3}{₹24} \approx 21.39 \text{ lakh}$$

> <font color='green'>**Result**</font> At full volume A needs at least 38.5% resolution. At 50% resolution, it needs about 21.39 lakh requests a year.

> <font color='#b45309'>**Common mistake**</font> Seeing a positive annual net in the worst case and calling it safe. It does not recover the pilot and build cost within three years.

**Gate decision:** release the scale money with written limits. Review if resolution nears 38.5%, if volume falls, or if any cost assumption rises.

### <font color='purple'>Quiz 3</font>

**Question:** A pilot cost ₹0.2 crore. The build costs ₹3 crore. Annual value is ₹5 crore, fixed run cost ₹1.5 crore a year and per-use run cost ₹1 crore a year. What is the three-year net, without discounting?

**Options:**
- A) ₹4.3 crore
- B) ₹7.5 crore
- C) ₹14.8 crore
- D) ₹11.8 crore

**Correct Answer:** A

**Explanation:**
- **A)** Correct: $3 \times (5 - 1.5 - 1) - 3 - 0.2 = 4.3$.
- **B)** Wrong: $3 \times 2.5$ leaves out the build and pilot costs.
- **C)** Wrong: $15 - 0.2$ counts only the pilot cost.
- **D)** Wrong: $15 - 3.2$ leaves out both running costs.

---

## <font color='blue'>Topic 4: What Leaders Track Once AI Is in the Operating Model</font> `20 min`

> <font color='purple'>**The case holds only if its assumptions stay true. What must leaders watch after launch?**</font>

The **operating model** is how work gets done: people, processes, systems and decision rights. Once the assistant is part of it, a launch date tells leaders very little.

### <font color='green'>Example: a one-page leadership scorecard</font>

> <font color='purple'>**Which measures test the promises in the business case?**</font>

| Area | Measure | How to compute it | Base plan or limit |
|:--|:--|:--|:--|
| Use | **Adoption** | Requests handled by the assistant ÷ eligible requests | 100% |
| Performance | **Resolution rate** | Resolved without staff ÷ requests handled by the assistant | 50%; at full volume, three-year floor 38.5% |
| Value | **Net per quarter** | Saving from resolved requests − run cost | ₹1.05 crore |
| Cost | **Run cost per resolved request** | Quarterly run cost ÷ resolved requests | ₹32 |
| Quality and risk | **Wrong decision rate** | Wrong booking-change decisions ÷ decisions audited | At most 1% |

For the base plan, one quarter has 7.5 lakh requests and 3.75 lakh resolved requests.

$$\text{Planned cost per resolved request} = \frac{₹0.75\text{ cr} + 7{,}50{,}000 \times ₹6}{3{,}75{,}000} = ₹32$$

#### <font color='#c2410c'>Logic Explanation</font>

- Each measure has **one definition**, so it cannot be changed after a poor quarter.
- Give each measure a **named owner**, a limit and a planned action.
- Value alone is not enough. A guardrail protects guests even when the money looks good.
- Also track the **readiness gap** you closed, such as whether staff are still trained for hand-offs.

> <font color='green'>**Result**</font> A leadership scorecard joins use, performance, value, cost and risk, each linked to a decision.

### <font color='green'>Extending it: four quarters of results</font>

> <font color='purple'>**Adoption keeps rising. Is the assistant succeeding?**</font>

Each quarter, the fixed run cost is ₹0.75 crore. An audit checks a random sample of 1,000 decisions.

| Quarter | Adoption | Resolution rate | Net (₹ cr) | Cost per resolved | Wrong in audit |
|:-:|:-:|:-:|:-:|:-:|:-:|
| Q1 | 60% | 48% | 0.28 | ₹47.22 | 0.6% |
| Q2 | 80% | 48% | 0.62 | ₹38.54 | 0.8% |
| Q3 | 92% | 42% | 0.57 | ₹40.17 | 1.3% |
| Q4 | 96% | 37% | 0.42 | ₹44.37 | 1.9% |
| **Plan, each quarter** | 100% | 50% | 1.05 | ₹32.00 | at most 1% |

<p align="center"><img src="images/05_quarterly_measures.png" alt="Four line charts over four quarters: adoption rises to 96 percent, resolution falls to 37 percent, quarterly net falls after Q2 and wrong decisions rise to 1.9 percent" width="900"></p>

**Predict before running: What will happen?** In which quarter should leaders first act?

> <font color="red">**🎯 Instructor Note**</font> Expected: Q3, when the audit crosses 1%. With 1,000 samples, 13 errors against a limit of 10 may be chance, so investigate and widen the audit.

| Rule written before launch | When it triggers | Action |
|:--|:--|:--|
| Audit result above 1% | Q3 | Investigate, widen the audit and pause new types of request |
| Audit stays above 1% next quarter | Q4 | Send risky decisions to staff and hold expansion |
| Resolution below 38.5% | Q4 | Reopen the full-cost business case |

The four quarters together earn ₹1.89 crore of net, before build and pilot costs. The base plan expected ₹4.2 crore.

> <font color='green'>**Result**</font> Adoption looked like success while resolution, value and quality moved the wrong way from Q3.

> <font color='#b45309'>**Common mistake**</font> Reporting only usage. More use of a weak system can mean more wrong decisions.

### <font color='purple'>Quiz 4</font>

**Question:** In two quarters, adoption rose from 70% to 95%. Resolution fell from 50% to 36%. Audit errors rose from 0.7% to 1.6%, against a limit of 1% for two quarters running. What should leaders do?

**Options:**
- A) Expand the assistant, because adoption is close to the target
- B) Raise the audit limit to 2%, so the result passes
- C) Stop tracking resolution and report only the number of requests
- D) Hold expansion, route risky cases to staff, find the cause and reopen the business case

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: higher adoption spreads the falling quality to more guests.
- **B)** Wrong: changing a limit to fit the result removes the guardrail.
- **C)** Wrong: it hides the measure on which the value depends.
- **D)** Correct: it protects guests, finds the cause and tests the business case again.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

Return to the one-slide approval. Leaders now answer three connected questions.

> <font color='purple'>**1. How should the chain decide? (Topic 1)**</font>

Start from the business goal. Release money in stages, with a named owner and gate rules written in advance.

> <font color='purple'>**2. What should it fund first? (Topic 2)**</font>

Fund **A, the booking-change assistant**. It passes the readiness gate and creates ₹9 crore of gross value a year in the base case. C had the highest simple score, but its governance gap stops it today.

> <font color='purple'>**3. At what full cost, and with what proof? (Topic 3 and Topic 4)**</font>

Show leaders **₹20.8 crore over three years**, not ₹0.4 crore. Track adoption, resolution, net value, cost per resolved request and wrong decisions every quarter.

### <font color='green'>Outcome</font>

| | One-slide approval | Full-strategy approval |
|:--|:-:|:-:|
| Cost shown | ₹0.4 crore | ₹20.8 crore over three years |
| Value shown | ₹9 crore a year, gross | ₹6.2 crore three-year net, base case |
| Payback | About 0.53 months | About 18.3 months, base case |
| Downside shown | None | −₹1.9 crore at 35% resolution |
| Ideas compared | One | Seven |
| After launch | Usage only | Five measures with limits and actions |

> <font color='green'>**Therefore,**</font> fund A first through a gate, approve it on full cost, and continue only while value and quality stay within agreed limits. The trade-off is a slower and less exciting approval, in return for knowing the risk.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll. The slide's payback is not believable: it omits build and run costs. A learner who chose "Need more facts" was right to ask.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Compare ways of planning, budgeting and deciding | Start from the goal, fund in stages and decide by written rules |
| Rank initiatives by impact and readiness | Averages can hide a serious gap, so gate on the weakest check |
| Evaluate a case on full cost | Count pilot, build, fixed run and per-use costs, then test the worst case |
| Select leadership measures | Track use, performance, value, cost and risk, each with an owner and action |
| **Practical value** | Before approving an AI proposal, ask: "What will it cost to run, and what result will make us stop?" |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
