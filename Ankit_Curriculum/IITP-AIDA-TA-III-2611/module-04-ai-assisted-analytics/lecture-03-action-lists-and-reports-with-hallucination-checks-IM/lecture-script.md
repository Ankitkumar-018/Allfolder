# <font color='#1d4ed8'>Lecture Script: Action Lists and Reports with Hallucination Checks</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Turn a finding into actions | Write a prompt that turns an analysis finding into a prioritised list of next actions | 25 |
| 2 | Spot invented names and sources | Analyze a generated answer to identify hallucinated entities and citations | 25 |
| 3 | Check every claim | Validate every claim or assumption in a written analysis, draft or forecast against its source facts or figures | 35 |
| 4 | Write for the person who acts | Rewrite a technical finding in language a non-specialist reader can act on<br>Evaluate a draft insight against whether it names an action the reader can take | 25 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: Topic 3 is the core. Make learners recompute figures themselves.

---

## <font color='blue'>Scenario</font>

A Practo-style clinic network studies missed appointments. A **no-show** is a patient who books and does not come. The file `data/appointments_jun2026.csv` has **120 appointments** from June 2026.

| Group | Appointments | No-shows | No-show rate |
|:--|:-:|:-:|:-:|
| All | 120 | 16 | 13.3% |
| Andheri | 50 | 4 | 8.0% |
| Powai | 40 | 9 | 22.5% |
| Thane | 30 | 3 | 10.0% |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting. All data is invented for teaching.

---

## <font color='blue'>Problem Statement</font>

A chat tool drafts the report. It says a published study proves that reminders cut no-shows by 40%. The clinic head buys a costly reminder system. Nobody can find the study, and the clinic's own file does not support the claim.

> <font color='purple'>**How do we get useful actions from AI without letting invented facts into the report?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "Does a named study with a year make a claim true? Yes / No." Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

Earlier you wrote bounded prompts and checked AI queries. Today you check AI prose.

| Term | Plain meaning |
|:--|:--|
| **Hallucination** | Confident content that is not true or not supported |
| **Entity** | A named person, group, product or place |
| **Citation** | A pointer to a source |
| **Claim** | A statement that could be true or false |
| **Assumption** | Something taken as true without proof |

> Chat replies in this script are **examples written for teaching**, with errors planted on purpose.

---

## <font color='blue'>How: Walking Through the Clinic Report</font>

```mermaid
flowchart LR
    A["Topic 1<br>Action list"] --> B["Topic 2<br>Invented facts"]
    B --> C["Topic 3<br>Check claims"]
    C --> D["Topic 4<br>Plain action"]
    D --> E["Closing<br>Send the report"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: A Prioritised Action List</font> `25 min`

> <font color='purple'>**Powai misses more appointments. What should be done first?**</font>

### <font color='green'>Example: a prompt with a priority rule</font>

> <font color='purple'>**How do we stop a long, unordered list of ideas?**</font>

```text
Finding: No-show rate in June 2026 is 22.5% in Powai (9 of 40)
and 13.3% overall (16 of 120).
Give at most 3 next actions, ranked. Rank by: low cost first,
then how much we learn within 4 weeks.
For each: action, owner role, time, and what we will measure.
Use only these facts. Mark guesses as "Assumption".
```

> **Example reply:**
> 1. Front-desk lead calls each missed Powai patient and records the reason, for 4 weeks. Measure: share of misses with a reason.
> 2. Branch manager compares slot times of missed visits. Measure: no-show rate by slot.
> 3. Test a call the day before for half of Powai bookings. Measure: no-show rate in each half.

#### <font color='#c2410c'>Logic Explanation</font>

- A **priority rule** tells the tool how to order the items.
- **Owner, time and measure** turn an idea into an action.
- Learning the reason comes before buying a solution.
- A 4-week test of 40 appointments gives only a hint, not proof.

> <font color='green'>**Result**</font> A short ranked list is easier to act on than ten loose ideas.

### <font color='green'>Extending it: change the rule</font>

> <font color='purple'>**What if the goal is the fastest effect?**</font>

> <font color="red">**🎯 Instructor Note**</font> Ask learners to edit the ranking line and compare lists. Order may change, so the rule must be stated.

- State the rule in the report, so the reader can disagree with it.
- Check that each action follows from the finding.

> <font color='#b45309'>**Common mistake**</font> Asking for "ideas". You get a long list with no order or owner.

### <font color='purple'>Quiz 1</font>

**Question:** Which prompt line best produces a prioritised list?

**Options:**
- A) "Give me lots of ideas"
- B) "Rank at most 3 actions by cost, then time to learn; give owner and measure"
- C) "Be creative"
- D) "Write a long report"

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: it asks for quantity, not order.
- **B)** Correct: it states the limit, the ranking rule and the details.
- **C)** Wrong: it invites invention.
- **D)** Wrong: length does not set priority.

---

## <font color='blue'>Topic 2: Invented Names and Sources</font> `25 min`

> <font color='purple'>**The reply sounds expert. Which parts did we never give it?**</font>

### <font color='green'>Example: mark every name and source</font>

> <font color='purple'>**Which entities and citations are not in our data?**</font>

> **Draft:** "Powai had a 22.5% no-show rate. Dr. K. Rao's 2024 National Clinic Study found reminders cut no-shows by 40%. Your RemindMax system already covers Thane."

| Item in the draft | Type | In our data? | Verdict |
|:--|:--|:-:|:--|
| Powai, 22.5% | Entity and figure | Yes | Supported |
| Dr. K. Rao | Person | No | Unsupported |
| 2024 National Clinic Study, 40% | Citation | No | Unsupported |
| RemindMax system | Product | No | Unsupported |

#### <font color='#c2410c'>Logic Explanation</font>

- Underline every **name, number, date and source**.
- Ask for each: "Did I supply this, or can I open the source myself?"
- "Unsupported" means do not use it, even if it might exist.
- Asking the same tool to confirm is not an independent check.

> <font color='green'>**Result**</font> Three items must be removed or proven.

### <font color='green'>Extending it: check a citation properly</font>

> <font color='purple'>**What counts as finding a source?**</font>

> <font color="red">**🎯 Instructor Note**</font> The study and product here are invented for this exercise. Ask learners to say what they would search for.

| Check | Pass only if |
|:--|:--|
| Does it exist? | You open it from the publisher or a library |
| Does it say this? | The page contains the claimed figure |
| Does it apply? | Its patients and setting resemble yours |

> <font color='#b45309'>**Common mistake**</font> Accepting a link without opening it. A link can lead nowhere or to a different claim.

### <font color='purple'>Quiz 2</font>

**Question:** A reply cites a report you did not supply. What should you do?

**Options:**
- A) Keep it, because it has a year
- B) Ask the tool if it is sure, and keep it if so
- C) Open the source and confirm it states the claim, or remove it
- D) Shorten the citation

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: a year proves nothing.
- **B)** Wrong: the same tool can repeat its error.
- **C)** Correct: only the source can confirm the claim.
- **D)** Wrong: shorter text is still unproven.

---

## <font color='blue'>Topic 3: Validate Every Claim</font> `35 min`

> <font color='purple'>**No strange names this time. Can the figures still be wrong?**</font>

### <font color='green'>Example: recompute from the file</font>

> <font color='purple'>**Which claims in this draft survive?**</font>

> **Draft:** "Powai's no-show rate is almost three times Andheri's. Reminders reduce no-shows. Morning slots are missed more than twice as often as evening slots. Next month Powai will have 9 no-shows."

| Claim | Check | Verdict |
|:--|:--|:--|
| Powai almost 3 times Andheri | $22.5 / 8.0 = 2.8$ | **Supported** |
| Reminders reduce no-shows | Sent: $9/61 = 14.8\%$. Not sent: $7/59 = 11.9\%$ | **Not supported** |
| Morning more than twice evening | Morning $11/60 = 18.3\%$, evening $5/60 = 8.3\%$ | **Supported** (2.2 times) |
| Powai will have 9 next month | One month of data, and bookings may change | **Assumption**, not a fact |

> <font color="red">**🎯 Instructor Note**</font> The reminder rows do not show that reminders cause no-shows either. The groups were not chosen at random.

#### <font color='#c2410c'>Logic Explanation</font>

- Check **direction, size and base**: higher than what, out of how many?
- A difference in a small group can be chance.
- A **forecast** needs its assumption written beside it.

> <font color='green'>**Result**</font> Two claims stand, one fails and one must be relabelled.

### <font color='green'>Extending it: look inside Powai</font>

> <font color='purple'>**Do reminders help in Powai alone?**</font>

| Powai group | Appointments | No-shows | Rate |
|:--|:-:|:-:|:-:|
| Reminder sent | 20 | 4 | 20.0% |
| No reminder | 20 | 5 | 25.0% |

The gap is **one patient**.

> <font color='green'>**Result**</font> This is too small to claim that reminders work or fail. A planned test with more bookings is needed.

> <font color='#b45309'>**Common mistake**</font> Picking the group that supports your view and hiding the rest.

### <font color='purple'>Quiz 3</font>

**Question:** A draft says, "Thane's no-show rate of 10% is double the overall rate." What is the verdict?

**Options:**
- A) Supported, because 10 is a round number
- B) Supported, because Thane is a branch
- C) Cannot be checked
- D) Not supported, because the overall rate is 13.3%, which is higher than 10%

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: roundness is not evidence.
- **B)** Wrong: being a branch says nothing about the rate.
- **C)** Wrong: the file gives both figures.
- **D)** Correct: Thane is below the overall rate, not double it.

---

## <font color='blue'>Topic 4: Plain Language and a Clear Action</font> `25 min`

> <font color='purple'>**The figures are right. Will a branch manager know what to do on Monday?**</font>

### <font color='green'>Example: rewrite a technical finding</font>

> <font color='purple'>**How do we remove analyst words and keep the meaning?**</font>

| Technical | Plain |
|:--|:--|
| "The Powai cohort exhibits an elevated no-show proportion of 22.5% against a 13.3% baseline." | "In June, about 2 in 9 Powai appointments were missed. Across all branches it was about 2 in 15." |

Then add the action: "From Monday, the front desk calls each missed patient and writes down why."

#### <font color='#c2410c'>Logic Explanation</font>

- Use everyday words and counts a reader can picture.
- Keep the period and the comparison.
- Do not make the claim stronger while simplifying it.

> <font color='green'>**Result**</font> The manager can repeat the message to the front desk.

### <font color='green'>Extending it: does the insight name an action?</font>

> <font color='purple'>**Which draft can the reader act on?**</font>

> <font color="red">**🎯 Instructor Note**</font> Ask learners to rate each Yes or No before revealing.

| Draft insight | Names an action? | Why |
|:--|:-:|:--|
| "Powai has more no-shows" | No | Only an observation |
| "We should improve attendance" | No | No owner, step or time |
| "Powai's front desk records the reason for each miss for 4 weeks from Monday" | Yes | Owner, step and time |

Test with three questions: **Who? Does what? By when?**

> <font color='green'>**Result**</font> An insight is ready when all three have answers.

### <font color='purple'>Quiz 4</font>

**Question:** Which draft names an action the reader can take?

**Options:**
- A) The branch manager moves two evening staff to call tomorrow's morning patients this week
- B) No-shows are a concern
- C) Morning slots show variance
- D) Attendance should be better

**Correct Answer:** A

**Explanation:**
- **A)** Correct: it names who, what and when.
- **B)** Wrong: it states a worry.
- **C)** Wrong: it uses analyst language and gives no step.
- **D)** Wrong: it is a wish.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

Return to the clinic report.

> <font color='purple'>**1. What do we do first? (Topic 1)**</font>

Call missed Powai patients and record reasons for four weeks.

> <font color='purple'>**2. What goes out of the draft? (Topic 2 and Topic 3)**</font>

The study, the product and the reminder claim. The next-month figure is labelled an assumption.

> <font color='purple'>**3. How is it written? (Topic 4)**</font>

In plain words, with who, what and when.

### <font color='green'>Outcome</font>

| | First AI draft | Checked report |
|:--|:-:|:-:|
| Unsupported names and sources | 3 | 0 |
| Reminder claim | Stated as proven | Left to a planned test |
| Action with owner and time | No | Yes |

> <font color='green'>**Therefore,**</font> let AI suggest actions and wording, and let only checked facts reach the report. No costly system is bought on this evidence.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: No. A name and a year do not prove a claim.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Action list prompt | State the limit, ranking rule, owner and measure |
| Hallucinated items | Mark every name and source, and verify or remove |
| Validate claims | Recompute, and label assumptions |
| Plain language | Everyday words without a stronger claim |
| Action test | Who does what, by when |
| **Practical value** | Your reports can be trusted and acted on |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
