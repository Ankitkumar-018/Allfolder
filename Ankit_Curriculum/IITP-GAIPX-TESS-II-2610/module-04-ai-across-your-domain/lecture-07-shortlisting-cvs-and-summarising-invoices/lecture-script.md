# <font color='#1d4ed8'>Lecture Script: Shortlisting CVs and Summarising Invoices</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Criteria and questions | Identify the questions a leader should ask before using an AI tool to shortlist candidates | 25 |
| 2 | Score and check by group | Analyze an AI hiring tool's shortlist by candidate subgroup to check for a fairness gap | 35 |
| 3 | Invoice to fields | Extract structured fields from a document image into JSON | 20 |
| 4 | Summarise and verify | Write a prompt that returns a stated summary from a CSV attached in a chat tool<br>Validate every claim or assumption in a written analysis, draft or forecast against its source facts or figures<br>Evaluate an AI-drafted message or document against a stated standard before it is used | 30 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: use only the invented CVs and invoices here.

---

## <font color='blue'>Scenario</font>

A Flipkart-style warehouse needs shift supervisors and also has a pile of vendor invoices.

| Job need | Points |
|:--|:-:|
| 2 or more years in a warehouse | 4 |
| Led a team of 5 or more | 3 |
| Can work night shifts | 2 |
| Safety certificate | 1 |

**Shortlist rule:** 7 points or more.

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting. All applicants, groups and amounts are invented.

---

## <font color='blue'>Problem Statement</font>

A manager accepts an AI shortlist without looking. Later it appears that candidates who took a career gap were almost always left out. The invoice total sent to finance is also wrong.

> <font color='purple'>**How do we use AI for hiring and invoices without hidden unfairness or wrong totals?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "If a tool never sees gender, can it still be unfair? Yes / No." Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Term | Plain meaning |
|:--|:--|
| **Selection rate** | Shortlisted divided by applied, within a group |
| **Subgroup** | Applicants who share a trait |
| **Fairness gap** | A clear difference in rates between groups |
| **JSON** | Data written as named fields |

---

## <font color='blue'>How: Walking Through Hiring and Invoices</font>

```mermaid
flowchart LR
    A["Topic 1<br>Criteria"] --> B["Topic 2<br>Group check"]
    B --> C["Topic 3<br>Fields"]
    C --> D["Topic 4<br>Totals"]
    D --> E["Closing<br>Sign off"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Criteria and Questions</font> `25 min`

> <font color='purple'>**What should be settled before any CV is scored?**</font>

### <font color='green'>Example: job description to criteria</font>

> <font color='purple'>**Which items relate to the job?**</font>

The points table above turns the job description into scoring rules, written **before** reading CVs.

> <font color='green'>**Result**</font> Fixed criteria can be inspected and challenged.

### <font color='green'>Extending it: questions to ask the vendor or team</font>

> <font color='purple'>**What should a leader ask?**</font>

| Question | Why |
|:--|:--|
| What data did it learn from? | Past choices may be copied |
| Which factors move the score? | Hidden proxies |
| Are selection rates checked by group? | Fairness gaps |
| Who reviews rejections? | A way to overrule |
| Are candidates told AI is used? | Notice and trust |
| How is CV data stored and deleted? | Privacy |

> <font color="red">**🎯 Instructor Note**</font> Hiring tools are high-risk under the EU AI Act; other laws differ.

### <font color='purple'>Quiz 1</font>

**Question:** Which question best reveals copying of past bias?

**Options:**
- A) What colour is the dashboard?
- B) What past hiring data was it trained on?
- C) How fast does it run?
- D) What is the logo?

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: cosmetic.
- **B)** Correct: old choices shape new scores.
- **C)** Wrong: speed is not fairness.
- **D)** Wrong: irrelevant.

---

## <font color='blue'>Topic 2: Checking the Shortlist by Group</font> `35 min`

> <font color='purple'>**Does the shortlist treat groups alike?**</font>

### <font color='green'>Example: selection rates</font>

> <font color='purple'>**Career gap against no gap.**</font>

These are **invented** results from a hypothetical tool.

| Group | Applied | Shortlisted | Rate |
|:--|:-:|:-:|:-:|
| No career gap | 40 | 20 | 50% |
| Career gap | 20 | 4 | 20% |

$$\text{ratio} = \frac{20\%}{50\%} = 0.4$$

#### <font color='#c2410c'>Logic Explanation</font>

- A common screening guide from US practice flags ratios below 0.8.
- A flag is a reason to investigate, not proof by itself.
- Check whether the criteria, not the gap, explain it.

> <font color='green'>**Result**</font> A ratio of 0.4 calls for a human review before any rejection.

### <font color='green'>Extending it: find the proxy</font>

> <font color='purple'>**The tool never saw "gap". How could it still happen?**</font>

> <font color="red">**🎯 Instructor Note**</font> It may reward "continuous employment" or recent dates. These stand in for the gap.

| CV | Warehouse years | Team lead | Nights | Certificate | Score |
|:-:|:-:|:-:|:-:|:-:|:-:|
| K (gap) | Yes | Yes | No | Yes | 8 |
| L (no gap) | Yes | No | Yes | No | 6 |

> <font color='green'>**Result**</font> By our rules K passes with 8 and L does not. A tool ranking L above K is using something else.

### <font color='purple'>Quiz 2</font>

**Question:** Group X: 30 applied, 15 shortlisted. Group Y: 30 applied, 6 shortlisted. What is Y's rate divided by X's?

**Options:**
- A) 0.9
- B) 0.6
- C) 0.4
- D) 2.5

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: not from these figures.
- **B)** Wrong: not the ratio.
- **C)** Correct: 20% divided by 50%.
- **D)** Wrong: this is X divided by Y.

---

## <font color='blue'>Topic 3: Invoice Image to JSON</font> `20 min`

> <font color='purple'>**How do we turn a photo of a bill into rows?**</font>

### <font color='green'>Example: extraction prompt</font>

> <font color='purple'>**Which fields, and what if unreadable?**</font>

```text
From this invoice image return JSON only:
vendor, invoice_no, date (YYYY-MM-DD), subtotal, tax, total.
Use null if you cannot read a value. Do not calculate or guess.
```

An **example reply**:

```json
{"vendor": "PackRight", "invoice_no": "PR-104", "date": "2027-01-12",
 "subtotal": 8000, "tax": 1440, "total": 9440}
```

> <font color='green'>**Result**</font> 8000 + 1440 = 9440, so the fields agree. Still compare with the image.

### <font color='green'>Extending it: a blurred total</font>

> <font color='purple'>**What if the total cannot be read?**</font>

> <font color="red">**🎯 Instructor Note**</font> It should return null. A person reads the paper.

> <font color='#b45309'>**Common mistake**</font> Trusting a clean-looking number from a blurred photo.

### <font color='purple'>Quiz 3</font>

**Question:** Why ask for null when a value is unreadable?

**Options:**
- A) To shorten the file
- B) To save credits
- C) To hide the invoice
- D) So a guessed number is not mistaken for a real one

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: not the aim.
- **B)** Wrong: unrelated.
- **C)** Wrong: it hides nothing.
- **D)** Correct: the gap is visible and gets checked.

---

## <font color='blue'>Topic 4: Spend Summary, Checked</font> `30 min`

> <font color='purple'>**What did we spend by vendor and month?**</font>

### <font color='green'>Example: the prompt and the truth</font>

> <font color='purple'>**What must come back?**</font>

| vendor | month | invoice_no | total |
|:--|:--|:--|:-:|
| PackRight | Jan | PR-104 | 9440 |
| PackRight | Feb | PR-131 | 11800 |
| MoveIt | Jan | MI-22 | 5900 |
| MoveIt | Feb | MI-27 | 7080 |

```text
Using only the attached CSV, give total spend per vendor per month,
one row per vendor and month, then a grand total.
```

Correct values: PackRight Jan 9,440 and Feb 11,800; MoveIt Jan 5,900 and Feb 7,080.

$$\boxed{9440 + 11800 + 5900 + 7080 = 34220}$$

> <font color='green'>**Result**</font> Compare the reply with these and with the invoices.

### <font color='green'>Extending it: check a written note</font>

> <font color='purple'>**"PackRight is 70% of spend and rose 25% in February." True?**</font>

PackRight total is 21,240, and $21240 / 34220 = 62.1\%$. February over January is $11800 / 9440 = 1.25$.

> <font color="red">**🎯 Instructor Note**</font> The first claim is false, the second is true. Each claim is checked on its own.

> <font color='green'>**Result**</font> A note can mix right and wrong claims.

### <font color='purple'>Quiz 4</font>

**Question:** A summary total is 34,000 but the invoices add to 34,220. What do you do?

**Options:**
- A) Find the missing or wrong rows before sending
- B) Send it, since the gap is small
- C) Change the invoices to match
- D) Ask the tool to sound confident

**Correct Answer:** A

**Explanation:**
- **A)** Correct: totals must reconcile.
- **B)** Wrong: money records must match.
- **C)** Wrong: this falsifies records.
- **D)** Wrong: tone changes nothing.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**1. Is the shortlist fair enough to use? (Topic 1 and Topic 2)**</font>

Not yet: a ratio of 0.4 needs review of the factors.

> <font color='purple'>**2. Are the figures right? (Topic 3 and Topic 4)**</font>

Only after fields and totals match the invoices.

### <font color='green'>Outcome</font>

| | Accepted blindly | Checked |
|:--|:-:|:-:|
| Group rates | Unknown | 50% and 20%, flagged |
| Spend total | Wrong | Rs 34,220 reconciled |

> <font color='green'>**Therefore,**</font> use AI to prepare the work, and let a person own the hiring decision and the figures.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: yes, through proxies.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Leader's questions | Data, factors, rates, review, notice |
| Subgroup check | Compare selection rates |
| Extract to JSON | Fixed fields, null when unsure |
| CSV summary | State grouping and total |
| Validate claims | Check each against figures |
| Evaluate output | Use the stated standard |
| **Practical value** | You can catch an unfair list or a wrong total before it leaves your desk |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
