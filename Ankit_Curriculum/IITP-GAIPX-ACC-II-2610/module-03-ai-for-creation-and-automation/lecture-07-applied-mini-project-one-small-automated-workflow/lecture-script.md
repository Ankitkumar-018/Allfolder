# <font color='#1d4ed8'>Lecture Script: Applied Mini-Project: One Small Automated Workflow</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Design the flow | Design a multi-step automation for a stated manual business process | 35 |
| 2 | Compare with the requirement | Diagnose a generated no-code screen or workflow step that does not match the stated requirement | 25 |
| 3 | Test with sample data | Test a workflow against sample data before enabling it on live events | 30 |
| 4 | Count monthly consumption | Compute a workflow's monthly task consumption at a stated event volume | 20 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: learners work in pairs. Check designs before anyone opens a tool.

---

## <font color='blue'>Scenario</font>

A BigBasket-style grocery hub records vegetable deliveries by hand.

| Manual step today | Who |
|:--|:--|
| Supplier sends weight and price in a form | Supplier |
| Clerk copies it into a sheet | Clerk |
| Clerk checks weight against the order | Clerk |
| Clerk emails the manager if short | Clerk |

**Requirement:** log every delivery. Email the manager when delivered weight is below 95% of ordered weight.

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting; all data is invented.

---

## <font color='blue'>Problem Statement</font>

On a busy morning the clerk misses a short delivery. The shop shelves run out of tomatoes by noon, and the supplier is paid for the full order.

> <font color='purple'>**How do we automate the check and prove it behaves correctly?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "How many steps does your flow need: 2, 3 or 4?" Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Topic | Tools | In one line |
|:-:|:--|:--|
| 1 | Make | Builds the steps and the filter |
| 2 | Dify Sandbox | Optional model step to read a free-text note |
| 3 | Test rows | Show expected and actual results |
| 4 | Arithmetic | Estimates credits used |

---

## <font color='blue'>How: Walking Through a Delivery</font>

```mermaid
flowchart LR
    A["Topic 1<br>Design"] --> B["Topic 2<br>Diagnose"]
    B --> C["Topic 3<br>Test"]
    C --> D["Topic 4<br>Count"]
    D --> E["Closing<br>Go live?"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Designing the Flow</font> `35 min`

> <font color='purple'>**Which manual steps become modules?**</font>

### <font color='green'>Example: the design</font>

> <font color='purple'>**What is the trigger, and what depends on a condition?**</font>

```mermaid
flowchart LR
    T["Form response<br>trigger"] --> L["Add sheet row"]
    L --> F{"delivered below<br>95% of ordered?"}
    F -->|Yes| M["Email manager"]
    F -->|No| S["Stop"]
```

#### <font color='#c2410c'>Logic Explanation</font>

- The log happens for **every** delivery, so it comes before the filter.
- The condition is `delivered < ordered × 0.95`.
- For 200 kg ordered, the limit is 190 kg.

> <font color='green'>**Result**</font> Three modules and one filter cover the four manual steps.

### <font color='green'>Extending it: what you would check before trusting it</font>

> <font color='purple'>**What can still go wrong?**</font>

| Check | Why |
|:--|:--|
| Weight is a number | "190 kg" typed as text may break the comparison |
| Order weight comes from a trusted source | A supplier could change it |
| Someone watches failed runs | A silent failure looks like a good day |

> <font color="red">**🎯 Instructor Note**</font> Each pair writes three checks of their own. This is the written part of the project.

> <font color='green'>**Result**</font> A design includes what you will verify, not only what runs.

### <font color='purple'>Quiz 1</font>

**Question:** Why should the sheet row come before the filter?

**Options:**
- A) Sheets are faster than email
- B) Every delivery must be logged, short or not
- C) The filter cannot read numbers
- D) The manager prefers sheets

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: speed is not the reason.
- **B)** Correct: after the filter, only short ones would be logged.
- **C)** Wrong: it can compare numbers.
- **D)** Wrong: the requirement decides.

---

## <font color='blue'>Topic 2: Diagnosing a Wrong Step</font> `25 min`

> <font color='purple'>**An assistant suggested the filter. Does it match the requirement?**</font>

### <font color='green'>Example: a wrong condition</font>

> <font color='purple'>**What does this filter really do?**</font>

An **example suggestion**, written for teaching:

```text
Send email when delivered < ordered
```

#### <font color='#c2410c'>Logic Explanation</font>

- It emails for 199 kg against 200 kg, which is 99.5%.
- The requirement allows anything from 95% upward.
- The manager would receive alerts that need no action.

> <font color='green'>**Result**</font> The step runs without error but does not match the requirement.

### <font color='green'>Extending it: find two more faults</font>

> <font color='purple'>**What is wrong in each?**</font>

| Generated step | Fault |
|:--|:--|
| Email sent before the row is added, filter applies to both | Good deliveries are never logged |
| `ordered < delivered * 0.95` | The two values are swapped |

> <font color="red">**🎯 Instructor Note**</font> Let learners explain each fault with one example weight.

> <font color='#b45309'>**Common mistake**</font> Fixing by trial and error. Compare the step with the sentence in the requirement.

### <font color='purple'>Quiz 2</font>

**Question:** Which condition matches "below 95% of ordered"?

**Options:**
- A) delivered < ordered
- B) delivered > ordered × 0.95
- C) ordered < delivered × 0.95
- D) delivered < ordered × 0.95

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: it alerts on tiny shortfalls.
- **B)** Wrong: it selects good deliveries.
- **C)** Wrong: the values are swapped.
- **D)** Correct: it matches the sentence.

---

## <font color='blue'>Topic 3: Testing with Sample Data</font> `30 min`

> <font color='purple'>**Which deliveries prove the flow is right?**</font>

### <font color='green'>Example: five test rows</font>

> <font color='purple'>**What should happen for each?**</font>

| Test | Ordered kg | Delivered kg | Logged | Email |
|:-:|:-:|:-:|:-:|:-:|
| D1 | 200 | 200 | Yes | No |
| D2 | 200 | 190 | Yes | No |
| D3 | 200 | 189 | Yes | Yes |
| D4 | 120 | 100 | Yes | Yes |
| D5 | 80 | (blank) | Yes | Needs a rule |

#### <font color='#c2410c'>Logic Explanation</font>

- D2 is exactly 95%, so it is not below the limit.
- D3 is 1 kg under the limit.
- D4 is 83.3% of the order.
- D5 shows that the form must require the weight.

> <font color='green'>**Result**</font> Two emails for D3 and D4, and a missing rule found by D5.

### <font color='green'>Extending it: record actual results</font>

> <font color='purple'>**Do actual and expected agree?**</font>

> <font color="red">**🎯 Instructor Note**</font> Learners add an "Actual" column. Any mismatch is fixed, then all rows run again.

> <font color='green'>**Result**</font> The flow is switched on only when every row agrees.

### <font color='purple'>Quiz 3</font>

**Question:** Ordered 300 kg, delivered 285 kg. Is an email sent?

**Options:**
- A) No, 285 is exactly 95%
- B) Yes, because 285 is less than 300
- C) Yes, because 15 kg is short
- D) No email is ever sent

**Correct Answer:** A

**Explanation:**
- **A)** Correct: 300 × 0.95 is 285, and 285 is not below it.
- **B)** Wrong: the limit is 95%, not the full order.
- **C)** Wrong: the rule is a percentage.
- **D)** Wrong: shorter deliveries trigger one.

---

## <font color='blue'>Topic 4: Monthly Consumption</font> `20 min`

> <font color='purple'>**The hub gets 12 deliveries a day. Does the free plan cover it?**</font>

### <font color='green'>Example: counting</font>

> <font color='purple'>**How many credits in 30 days?**</font>

Assume an instant form trigger, 1 credit per module run, and 2 short deliveries a day.

$$\text{per day} = 12 \text{ (trigger)} + 12 \text{ (rows)} + 2 \text{ (emails)} = 26$$

$$\boxed{26 \times 30 = 780 \text{ credits}}$$

> <font color='green'>**Result**</font> 780 is within 1000, with 220 to spare.

### <font color='green'>Extending it: change the trigger and the volume</font>

> <font color='purple'>**What if the trigger checks every 15 minutes?**</font>

> <font color="red">**🎯 Instructor Note**</font> Ask for a guess first. If every check costs a credit, checks alone are 96 × 30 = 2880.

| Change | Monthly credits |
|:--|:-:|
| Instant trigger, 12 deliveries a day | 780 |
| Instant trigger, 24 a day with 4 short | 1560 |
| Checks every 15 minutes (checks alone) | 2880 |

> <font color='#b45309'>**Common mistake**</font> Counting emails only. Count every module that runs, and confirm the current counting rule.

### <font color='purple'>Quiz 4</font>

**Question:** A flow uses 3 credits per event and has 400 events a month. What does it use?

**Options:**
- A) 400
- B) 403
- C) 1200
- D) 3000

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: this counts events only.
- **B)** Wrong: it adds instead of multiplying.
- **C)** Correct: 400 × 3.
- **D)** Wrong: not from these figures.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**1. What did we design and fix? (Topic 1 and Topic 2)**</font>

Log all deliveries, then email only below 95%.

> <font color='purple'>**2. Can it go live? (Topic 3 and Topic 4)**</font>

Yes, once all rows match, the weight is required and the count fits the plan.

### <font color='green'>Outcome</font>

| | By hand | Workflow |
|:--|:-:|:-:|
| Log | When there is time | Every delivery |
| Short delivery | Can be missed | Email by rule |
| Monthly use | Clerk's time | 780 credits at 12 a day |

> <font color='green'>**Therefore,**</font> automate the rule, keep a person watching failures and recheck the count when volume grows.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: three modules and a filter were enough here.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Design | One trigger, ordered steps, one condition |
| Diagnose | Compare each step with the requirement |
| Test | Include the exact limit and a blank |
| Consumption | Events × credits per event |
| **Practical value** | You can take one daily chore at work and automate it responsibly |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
