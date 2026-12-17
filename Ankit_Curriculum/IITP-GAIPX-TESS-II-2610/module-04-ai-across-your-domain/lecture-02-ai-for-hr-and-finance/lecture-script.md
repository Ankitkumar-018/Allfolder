# <font color='#1d4ed8'>Lecture Script: AI for HR and Finance</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Draft a job description | Build an AI-drafted business document from a stated brief, covering its content and tone requirements | 30 |
| 2 | Decide what data we may use | State the lawful basis and consent required for a stated use of personal data | 30 |
| 3 | Keep real people out of free tools | State the lawful basis and consent required for a stated use of personal data | 20 |
| 4 | Check the draft against policy | Evaluate an AI-drafted message or document against a stated standard before it is used | 30 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: say clearly that this is awareness, not legal advice.

---

## <font color='blue'>Scenario</font>

A Swiggy-style delivery company is hiring a payroll associate.

| Item | Detail |
|:--|:--|
| Role | Payroll associate, Pune |
| Must have | 1 year payroll work, spreadsheet skill |
| Nice to have | Knowledge of PF filing |
| Policy P1 | No age, gender or marital status in adverts |
| Policy P2 | Salary range must be stated: Rs 3.6 to 4.2 lakh a year |
| Policy P3 | Leave claims need approval within 3 working days |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting; the role and policies are invented.

---

## <font color='blue'>Problem Statement</font>

An HR assistant asks AI for a job advert. It asks for a "young, energetic male". The assistant also pastes the payroll sheet to "help the tool understand salaries".

> <font color='purple'>**How do we get useful drafts in HR and finance without unfair text or exposed data?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "May you paste real salaries into a free chatbot if you delete names? Yes / No / Depends." Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Term | Plain meaning |
|:--|:--|
| **Consent** | A person's free and clear agreement |
| **Permitted use** | A purpose the law allows without fresh consent, such as certain employment purposes |
| **Personal data** | Details that identify someone |
| **Policy** | The company's written rule |

---

## <font color='blue'>How: Walking Through the Payroll Hire</font>

```mermaid
flowchart LR
    A["Topic 1<br>Draft"] --> B["Topic 2<br>Lawful use"]
    B --> C["Topic 3<br>Sample data"]
    C --> D["Topic 4<br>Policy check"]
    D --> E["Closing<br>Publish"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Drafting from Requirements</font> `30 min`

> <font color='purple'>**What must the brief state so the advert is fair and complete?**</font>

### <font color='green'>Example: the prompt</font>

> <font color='purple'>**Which content and tone do we require?**</font>

```text
Write a job description for a payroll associate in Pune.
Include: duties, must-haves, nice-to-have, salary Rs 3.6-4.2 lakh.
Tone: plain and welcoming. Do not mention age, gender or
marital status. Under 200 words.
```

#### <font color='#c2410c'>Logic Explanation</font>

- Must-haves and nice-to-have are separated, so good applicants are not put off.
- Excluded traits are stated up front.

> <font color='green'>**Result**</font> The draft has a structure we can compare line by line.

### <font color='green'>Extending it: summarise a policy</font>

> <font color='purple'>**Can AI shorten the leave policy safely?**</font>

```text
Summarise the policy below in 3 bullets. Keep every number and
deadline. Add nothing that is not written.
[paste policy text]
```

> <font color="red">**🎯 Instructor Note**</font> Compare the summary with P3. A missing "3 working days" is a failure.

> <font color='green'>**Result**</font> A summary must keep the numbers and limits.

### <font color='purple'>Quiz 1</font>

**Question:** Which belongs in a fair advert?

**Options:**
- A) "Unmarried candidates preferred"
- B) "Age below 25"
- C) "One year of payroll work needed"
- D) "Men only"

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: marital status is excluded.
- **B)** Wrong: age is excluded.
- **C)** Correct: it relates to the job.
- **D)** Wrong: gender is excluded.

---

## <font color='blue'>Topic 2: Lawful Use of Personal Data</font> `30 min`

> <font color='purple'>**When may we use people's data at all?**</font>

### <font color='green'>Example: India's DPDP Act, 2023</font>

> <font color='purple'>**Which basis fits each use?**</font>

| Use | Likely basis | What else is needed |
|:--|:--|:--|
| Paying salaries | Permitted use for employment | Use only what payroll needs |
| Marketing to customers | Consent | Clear notice, easy withdrawal |
| Posting an employee's photo in an advert | Consent | Say where it appears |
| Sending applicant CVs to another firm | Consent | Name the purpose |

#### <font color='#c2410c'>Logic Explanation</font>

- Consent must be free, specific, informed and clear.
- The Act also lists certain legitimate uses, including some employment purposes.
- Its rules take effect in phases, so check the current position with your legal team.

> <font color='green'>**Result**</font> Name the purpose first, then the basis.

### <font color='green'>Extending it: new purpose</font>

> <font color='purple'>**Salary data was collected for payroll. May we use it to sell loans?**</font>

> <font color="red">**🎯 Instructor Note**</font> No. This is a new purpose and needs its own basis, normally consent.

> <font color='#b45309'>**Common mistake**</font> Treating data the firm holds as data it may use for anything.

### <font color='purple'>Quiz 2</font>

**Question:** A company wants to feature an employee in a public advert. What is needed?

**Options:**
- A) Nothing, since they are employed
- B) Their payroll record
- C) Approval from a colleague
- D) Their clear consent for that use

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: employment does not cover advertising by itself.
- **B)** Wrong: irrelevant data.
- **C)** Wrong: only the person can consent.
- **D)** Correct: a specific, informed agreement.

---

## <font color='blue'>Topic 3: Made-up Sample Records</font> `20 min`

> <font color='purple'>**We still need the tool's help with payroll. What do we paste?**</font>

### <font color='green'>Example: invented rows</font>

> <font color='purple'>**What does the tool need to see?**</font>

```text
emp_id,days_worked,monthly_pay
X01,26,30000
X02,22,30000
Formula needed: pay for days worked out of 26.
```

$$\text{X02 pay} = 30000 \times \frac{22}{26} = 25384.62$$

> <font color='green'>**Result**</font> The tool learns the shape and the rule, with no real person.

### <font color='green'>Extending it: names removed is not enough</font>

> <font color='purple'>**Why can "the only woman in Finance, aged 52" identify someone?**</font>

> <font color="red">**🎯 Instructor Note**</font> Rare combinations identify people. Free tools may keep or use inputs; read the terms.

> <font color='green'>**Result**</font> Invent rows instead of editing real ones.

### <font color='purple'>Quiz 3</font>

**Question:** What is the best input for a payroll formula?

**Options:**
- A) Invented rows with the same columns
- B) The real sheet with names
- C) The real sheet with first names only
- D) A photo of salary slips

**Correct Answer:** A

**Explanation:**
- **A)** Correct: same structure, no person.
- **B)** Wrong: exposes everyone.
- **C)** Wrong: still identifiable.
- **D)** Wrong: still real data.

---

## <font color='blue'>Topic 4: Checking Against Policy</font> `30 min`

> <font color='purple'>**The advert is drafted. Does it obey P1 and P2?**</font>

### <font color='green'>Example: a sample draft</font>

> <font color='purple'>**Which lines fail?**</font>

> "We need a young payroll associate. 1 year payroll work needed. Competitive salary. PF filing is a must."

| Standard | Draft says | Verdict |
|:--|:--|:--|
| P1 no age | "young" | Fail |
| P2 salary stated | "Competitive" | Fail |
| Must-have: 1 year | Stated | Pass |
| PF is nice to have | "a must" | Fail |

> <font color='green'>**Result**</font> 3 fails out of 4, so the draft is not published.

### <font color='green'>Extending it: finance check</font>

> <font color='purple'>**A draft says "annual cost Rs 4.2 lakh for two hires". Is it right?**</font>

$$2 \times 3.6 = 7.2, \qquad 2 \times 4.2 = 8.4 \text{ lakh}$$

> <font color="red">**🎯 Instructor Note**</font> The draft shows the cost of one hire at the top of the range.

> <font color='green'>**Result**</font> Two hires cost Rs 7.2 to 8.4 lakh in salary alone.

### <font color='purple'>Quiz 4</font>

**Question:** What do you compare an AI draft with before use?

**Options:**
- A) Another AI draft
- B) The stated policy and source figures
- C) Its length
- D) Its font

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: both may be wrong.
- **B)** Correct: the standard is the written rule.
- **C)** Wrong: length alone proves nothing.
- **D)** Wrong: appearance is not accuracy.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**1. What do we draft and what data do we use? (Topic 1 to Topic 3)**</font>

A briefed advert, a named basis for real data and invented rows for tools.

> <font color='purple'>**2. What happens before publishing? (Topic 4)**</font>

A line-by-line policy and number check.

### <font color='green'>Outcome</font>

| | First attempt | Checked |
|:--|:-:|:-:|
| Unfair wording | Yes | No |
| Salary | "Competitive" | Rs 3.6 to 4.2 lakh |
| Real data shared | Payroll sheet | None |

> <font color='green'>**Therefore,**</font> AI may draft, but people decide on fairness, data and figures.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: removing names does not make it safe; use invented data.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Draft from brief | Requirements, tone and exclusions |
| Lawful basis | Purpose, then consent or permitted use |
| Evaluate | Compare with policy and figures |
| **Practical value** | You can speed up routine HR and finance writing without exposing colleagues |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
