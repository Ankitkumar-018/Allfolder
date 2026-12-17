# <font color='#1d4ed8'>Lecture Script: Using AI Safely at Work</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Decide what never to paste | Identify information unsafe to paste into a public AI chatbot | 25 |
| 2 | Catch invented names and bias | Analyze a generated answer to identify hallucinated entities and citations<br>Classify a stated bias as historical, sampling, labelling or deployment bias | 35 |
| 3 | Ownership and company policy | Classify commercial uses of generated content by the licence term that governs each | 20 |
| 4 | Risk tiers and human sign-off | Classify an AI use case by the risk tier a stated regulation assigns it<br>Evaluate which automated decisions need a human reviewer, justifying by severity and reversibility | 30 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: keep this a discussion. Learners sort cases before you explain.

---

## <font color='blue'>Scenario</font>

An Acko-style insurance company lets staff use public chatbots. One week brings four events.

| Event | What happened |
|:-:|:--|
| E1 | A clerk pastes a customer's claim with phone and health details |
| E2 | A report cites a study nobody can find |
| E3 | A banner uses an AI picture on a free plan |
| E4 | A tool rejects claims with no person looking |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting; all events are invented. This session is general guidance, not legal advice.

---

## <font color='blue'>Problem Statement</font>

Each employee meant to save time. The firm now has leaked personal data, a false citation in a report and a customer refused by a machine.

> <font color='purple'>**Where is the line between using AI and misusing it at work?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "Which of E1 to E4 is most serious?" Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Term | Plain meaning |
|:--|:--|
| **Personal data** | Anything that identifies a person |
| **Hallucination** | A confident statement that is made up |
| **Bias** | A tilt that treats groups unfairly or misreads reality |
| **Risk tier** | A level a regulation assigns to a use |
| **Human in the loop** | A person who can check and overrule |

---

## <font color='blue'>How: Walking Through the Week</font>

```mermaid
flowchart LR
    A["Topic 1<br>Do not paste"] --> B["Topic 2<br>Check answers"]
    B --> C["Topic 3<br>Ownership"]
    C --> D["Topic 4<br>Sign-off"]
    D --> E["Closing<br>Team rules"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: What Never to Paste</font> `25 min`

> <font color='purple'>**What was wrong with E1?**</font>

### <font color='green'>Example: sort the items</font>

> <font color='purple'>**Safe or unsafe in a public chatbot?**</font>

| Item | Paste? | Why |
|:--|:-:|:--|
| Customer name and phone | No | Identifies a person |
| Health details in a claim | No | Sensitive |
| Passwords and API keys | No | Give access |
| Unpublished results | No | Confidential |
| A public product brochure | Yes | Already public |
| A made-up sample claim | Yes | No real person |

> <font color='green'>**Result**</font> If it identifies, unlocks or is confidential, leave it out.

### <font color='green'>Extending it: make it safe</font>

> <font color='purple'>**How do we still get help with E1?**</font>

```text
Customer A, aged 30-40, claim for hospital stay, policy type B.
Draft a polite note asking for the missing discharge summary.
```

> <font color="red">**🎯 Instructor Note**</font> Removing names is not always enough; rare details can still identify someone.

> <font color='green'>**Result**</font> Share the task, not the person.

### <font color='purple'>Quiz 1</font>

**Question:** Which is safe to paste into a public chatbot?

**Options:**
- A) A colleague's salary slip
- B) A published press release
- C) A server password
- D) A customer's medical report

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: personal and confidential.
- **B)** Correct: it is already public.
- **C)** Wrong: it gives access.
- **D)** Wrong: sensitive personal data.

---

## <font color='blue'>Topic 2: Made-up Sources and Bias</font> `35 min`

> <font color='purple'>**E2 looked authoritative. How do we test it?**</font>

### <font color='green'>Example: check every name</font>

> <font color='purple'>**Which items can be verified?**</font>

A **planted** answer for practice:

> "The 2024 Menon-Clarke Insurance Study found 68% of claims are settled in 3 days."

| Item | Test | Finding |
|:--|:--|:--|
| Study title | Search library and publisher | Not found (invented here) |
| Authors | Search with the title | No match |
| 68% | Find the table in a source | No source |

> <font color='green'>**Result**</font> Treat names, numbers and citations as unverified until you open the source.

### <font color='green'>Extending it: name the bias</font>

> <font color='purple'>**Where did the tilt enter?**</font>

| Bias | Meaning | Insurance case |
|:--|:--|:--|
| Historical | The past was unfair and the data copies it | Old approvals favoured big cities |
| Sampling | The data misses groups | Only app users were collected |
| Labelling | People tagged examples wrongly or unevenly | Staff marked rural claims "suspicious" more often |
| Deployment | A tool is used outside its purpose | A car-claim model is used on health claims |

> <font color="red">**🎯 Instructor Note**</font> Read the four cases first and ask for the bias name.

> <font color='green'>**Result**</font> Naming where it entered tells you what to fix.

### <font color='purple'>Quiz 2</font>

**Question:** A model trained only on city customers is used to judge village claims. Which bias is first?

**Options:**
- A) Labelling bias
- B) No bias
- C) Sampling bias
- D) A spelling error

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: nothing says tags were wrong.
- **B)** Wrong: a group is missing.
- **C)** Correct: the data does not cover villages.
- **D)** Wrong: it is not about text.

---

## <font color='blue'>Topic 3: Ownership and Company Policy</font> `20 min`

> <font color='purple'>**May the E3 banner be used?**</font>

### <font color='green'>Example: match term to use</font>

> <font color='purple'>**Which term answers each question?**</font>

Terms below are **invented samples**.

| Use | Term to check | Sample answer |
|:--|:--|:--|
| Banner on a free plan | Plan output rights | "Free plan: personal use only" means no |
| Image with a stock photo inside | Item licence | Follow the photo's licence |
| Draft slogan | Output ownership clause | Terms may grant use, law decides copyright |
| Another brand's logo | Trade mark rules | Do not use it |

> <font color='green'>**Result**</font> The same file can be fine on one plan and not on another.

### <font color='green'>Extending it: write a one-page policy</font>

> <font color='purple'>**What should the company's AI policy say?**</font>

| Policy line | Example |
|:--|:--|
| Approved tools | Listed by name |
| Never paste | Personal data, secrets |
| Check | Facts and sources before sending |
| Declare | Say when AI made an image |
| Ask | Contact for doubtful cases |

> <font color="red">**🎯 Instructor Note**</font> Learners compare with their own workplace rule, without naming confidential items.

### <font color='purple'>Quiz 3</font>

**Question:** Who or what decides whether you may sell an AI image?

**Options:**
- A) How good it looks
- B) The time taken to make it
- C) A colleague's opinion
- D) The tool's licence terms, along with applicable law

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: quality is not permission.
- **B)** Wrong: effort does not grant rights.
- **C)** Wrong: opinion has no legal effect.
- **D)** Correct: read the terms, then consider the law.

---

## <font color='blue'>Topic 4: Risk Tiers and Human Sign-off</font> `30 min`

> <font color='purple'>**E4 rejects claims alone. How serious is that?**</font>

### <font color='green'>Example: the EU AI Act tiers</font>

> <font color='purple'>**Which tier does each use fall in?**</font>

| Tier | Meaning | Example |
|:--|:--|:--|
| Unacceptable | Banned | Social scoring that leads to unfair treatment |
| High | Allowed with strict duties | Screening job applicants; credit scoring; pricing life and health insurance |
| Limited | Must be transparent | A chatbot that tells you it is AI |
| Minimal | No special duty | Spam filter |

#### <font color='#c2410c'>Logic Explanation</font>

- This is the European Union's law. Other places differ, including India.
- Duties start in stages, so check the current dates.
- A claim tool's tier depends on its exact job; a lawyer confirms it.

> <font color='green'>**Result**</font> First name the regulation, then read the tier it assigns.

### <font color='green'>Extending it: who needs sign-off</font>

> <font color='purple'>**Judge severity and reversibility.**</font>

| Decision | Severity | Reversible? | Reviewer |
|:--|:-:|:-:|:--|
| Reject a health claim | High | Hard in time | Yes, before it is sent |
| Approve a small claim | Low | Can recover | Sample later |
| Route an email | Low | Yes | No |
| Cancel a policy | High | Hard | Yes |

> <font color="red">**🎯 Instructor Note**</font> The reviewer needs time, reasons and the power to overrule, or the review is empty.

> <font color='green'>**Result**</font> High harm that is hard to reverse needs a person before the action.

### <font color='purple'>Quiz 4</font>

**Question:** Which decision most needs a human reviewer first?

**Options:**
- A) Cancelling a customer's health policy
- B) Sorting incoming mail
- C) Suggesting a meeting time
- D) Highlighting spelling errors

**Correct Answer:** A

**Explanation:**
- **A)** Correct: severe and hard to undo.
- **B)** Wrong: easily corrected.
- **C)** Wrong: trivial harm.
- **D)** Wrong: the writer decides.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**What should have happened in E1 to E4?**</font>

| Event | Better action |
|:-:|:--|
| E1 | Remove personal details or use an approved tool |
| E2 | Open the source before citing |
| E3 | Check the plan's terms |
| E4 | A person reviews each rejection |

### <font color='green'>Outcome</font>

> <font color='green'>**Therefore,**</font> protect data, verify claims, check rights and keep a person on serious decisions.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll. E1 and E4 both affect real people; accept a reasoned choice.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Unsafe information | Personal, secret, access keys |
| Hallucinations | Verify names and sources |
| Bias types | Past, missing data, tags, misuse |
| Licence terms | Plan and item terms decide |
| Risk tier | Depends on the law and the use |
| Human review | Severity and reversibility |
| **Practical value** | You can use AI at work without putting people or your job at risk |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
