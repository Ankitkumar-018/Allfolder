# <font color='#1d4ed8'>Lecture Script: Vibe Coding a Work App Safely</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Build an app from plain words | Build a working application from a natural-language specification with an AI app builder or coding assistant | 40 |
| 2 | Test the logic | Validate AI-generated application logic against the stated requirement before shipping | 35 |
| 3 | Rate the risk | Classify a workplace AI use case as low or high risk, based on what happens if it fails | 15 |
| 4 | Read the terms | Identify the attribution rules and data-reuse terms in an API's terms of service | 20 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: Bolt.new's free plan has a daily token limit. Write the full request once, then fix in small steps.

---

## <font color='blue'>Scenario</font>

A Wakefit-style mattress company wants a small app that tells support staff whether a warranty claim is eligible.

| Rule | Requirement |
|:-:|:--|
| R1 | Warranty lasts 10 years from purchase date |
| R2 | A sag of 3 cm or more qualifies |
| R3 | A stain on the mattress rejects the claim |
| R4 | A missing invoice rejects the claim |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting; these rules are invented, not its real warranty.

---

## <font color='blue'>Problem Statement</font>

An app built in ten minutes looks finished. It rejects a customer whose sag is exactly 3 cm. The customer was entitled to a replacement.

> <font color='purple'>**How do we build quickly and still know the app is right?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "If the app runs without errors, is it correct? Yes / No." Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Term | Plain meaning |
|:--|:--|
| **Vibe coding** | Building an app by describing it in plain words |
| **Specification** | The written rules the app must follow |
| **Test case** | An input with its expected result |
| **API** | How one app calls another |
| **Terms of service** | The rules you accept to use a service |

---

## <font color='blue'>How: Walking Through the Claim Checker</font>

```mermaid
flowchart LR
    A["Topic 1<br>Build"] --> B["Topic 2<br>Test"]
    B --> C["Topic 3<br>Risk"]
    C --> D["Topic 4<br>Terms"]
    D --> E["Closing<br>Ship or hold"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Building from Plain Words</font> `40 min`

> <font color='purple'>**What must the request contain so the builder does not guess?**</font>

### <font color='green'>Example: the specification</font>

> <font color='purple'>**What are the screen, the rules and the output?**</font>

```text
Build a one-page warranty checker. Inputs: purchase date,
sag in cm, stain (yes/no), invoice (yes/no).
Eligible only if: within 10 years of purchase (including the last
day), sag is 3 cm or more, no stain, invoice present.
Show Eligible or Not eligible, and list every failed rule.
Do not store any data.
```

> <font color="red">**🎯 Instructor Note**</font> Paste into Bolt.new. Ask learners to note what the builder added that nobody asked for.

> <font color='green'>**Result**</font> The words "including" and "or more" settle the edge cases.

### <font color='green'>Extending it: one small fix at a time</font>

> <font color='purple'>**How do we change the app without breaking it?**</font>

```text
Only change this: reject a purchase date in the future and show
"Check the purchase date". Keep every rule the same.
```

> <font color='green'>**Result**</font> A narrow request is easier to check than "improve the app".

### <font color='purple'>Quiz 1</font>

**Question:** Which request is a clear specification?

**Options:**
- A) "Make a nice warranty app"
- B) "Handle claims properly"
- C) "Eligible if sag is 3 cm or more and an invoice is present"
- D) "Do what other companies do"

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: no rules are given.
- **B)** Wrong: "properly" is undefined.
- **C)** Correct: inputs and a testable rule.
- **D)** Wrong: it asks the tool to guess.

---

## <font color='blue'>Topic 2: Testing the Logic</font> `35 min`

> <font color='purple'>**The app runs. Does it follow our four rules?**</font>

### <font color='green'>Example: edge cases</font>

> <font color='purple'>**What should each case show?**</font>

Assume the check is done on 1 March 2027.

| Case | Purchase | Sag | Stain | Invoice | Expected |
|:-:|:--|:-:|:-:|:-:|:--|
| T1 | 1 Mar 2020 | 4 | No | Yes | Eligible |
| T2 | 1 Mar 2020 | 3 | No | Yes | Eligible |
| T3 | 1 Mar 2020 | 2.9 | No | Yes | Not: R2 |
| T4 | 28 Feb 2017 | 5 | No | Yes | Not: R1 |
| T5 | 1 Mar 2017 | 5 | No | Yes | Eligible |
| T6 | 1 Mar 2020 | 5 | Yes | No | Not: R3, R4 |

#### <font color='#c2410c'>Logic Explanation</font>

- T2 and T3 sit on both sides of the 3 cm line.
- T4 and T5 sit on both sides of the 10 year line.
- T6 checks that both failed rules are listed.

> <font color='green'>**Result**</font> Expected results written first make a wrong rule visible.

### <font color='green'>Extending it: report a bug</font>

> <font color='purple'>**T2 shows "Not eligible". What do we send the builder?**</font>

```text
Bug: sag 3 cm with all other rules met shows Not eligible.
Expected: Eligible, because the rule is "3 cm or more".
Fix only this and keep other behaviour.
```

> <font color="red">**🎯 Instructor Note**</font> Rerun all six cases after the fix, not only T2.

> <font color='#b45309'>**Common mistake**</font> Testing only a typical case such as T1. Edges hide the errors.

### <font color='purple'>Quiz 2</font>

**Question:** The rule is "3 cm or more". Which input best finds a wrong comparison?

**Options:**
- A) 10 cm
- B) 3 cm
- C) 0 cm
- D) 7 cm

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: both `>` and `>=` pass it.
- **B)** Correct: only the right comparison accepts it.
- **C)** Wrong: both reject it.
- **D)** Wrong: both accept it.

---

## <font color='blue'>Topic 3: Low or High Risk</font> `15 min`

> <font color='purple'>**What happens if this app is wrong?**</font>

### <font color='green'>Example: rate by consequence</font>

> <font color='purple'>**Who is harmed, and can it be fixed?**</font>

| Use case | If it fails | Risk |
|:--|:--|:-:|
| Suggest a lunch rota | A swap is needed | Low |
| Draft an internal note | A person rewrites it | Low |
| Decide warranty claims alone | A customer is refused wrongly | High |
| Calculate staff pay | People are paid wrongly | High |

#### <font color='#c2410c'>Logic Explanation</font>

- Judge the harm, how many it affects and how hard it is to undo.
- A simple app can still be high risk.

> <font color='green'>**Result**</font> The claim checker is high risk if it decides alone.

### <font color='green'>Extending it: lower the risk</font>

> <font color='purple'>**What if a person confirms every rejection?**</font>

> <font color="red">**🎯 Instructor Note**</font> The harm falls, because wrong rejections can be caught. Ask what the person needs on screen.

> <font color='green'>**Result**</font> Review, logs and visible reasons reduce the harm of a failure.

### <font color='purple'>Quiz 3</font>

**Question:** Which is a high-risk use?

**Options:**
- A) Choosing a colour theme
- B) Suggesting a meeting title
- C) Sorting a personal reading list
- D) Rejecting loan applications without review

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: little harm.
- **B)** Wrong: easy to change.
- **C)** Wrong: affects only the user.
- **D)** Correct: serious harm and no check.

---

## <font color='blue'>Topic 4: Reading API and Tool Terms</font> `20 min`

> <font color='purple'>**The app calls an outside service. What did we agree to?**</font>

### <font color='green'>Example: find two clauses</font>

> <font color='purple'>**Must we credit them, and may they reuse our data?**</font>

An **invented** extract for practice:

```text
4.1 You must display "Powered by DateCheck" beside results.
7.3 We may use submitted data to improve our services.
7.4 Paid accounts may opt out of clause 7.3.
```

| Question | Clause | Answer |
|:--|:-:|:--|
| Attribution needed? | 4.1 | Yes, beside results |
| Data reused? | 7.3 | Yes |
| Can we opt out on the free plan? | 7.4 | The text gives it to paid accounts only |

> <font color='green'>**Result**</font> Customer data should not go to this service on a free account.

### <font color='green'>Extending it: search a real terms page</font>

> <font color='purple'>**Where are these clauses in your tool's terms?**</font>

> <font color="red">**🎯 Instructor Note**</font> Learners search the page for "attribution", "train" and "improve". Note the date read.

> <font color='#b45309'>**Common mistake**</font> Assuming free means no obligations. Read both clauses.

### <font color='purple'>Quiz 4</font>

**Question:** Which words most likely point to data reuse?

**Options:**
- A) "to improve our services"
- B) "display our logo"
- C) "payment is due monthly"
- D) "the page loads quickly"

**Correct Answer:** A

**Explanation:**
- **A)** Correct: it often covers using your input.
- **B)** Wrong: this is attribution.
- **C)** Wrong: this is billing.
- **D)** Wrong: this is not a term about data.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**1. What did we build and test? (Topic 1 and Topic 2)**</font>

A claim checker from a written specification, checked with six cases.

> <font color='purple'>**2. May it ship? (Topic 3 and Topic 4)**</font>

Only with a person reviewing rejections and with terms read.

### <font color='green'>Outcome</font>

| | Looks finished | Checked |
|:--|:-:|:-:|
| 3 cm sag | May be rejected | Eligible |
| Rejections | Automatic | Person confirms |
| Data terms | Unread | Noted with date |

> <font color='green'>**Therefore,**</font> an app that runs is only a draft until tests, risk and terms are settled.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: no, running is not the same as correct.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Build from words | State inputs, rules and output |
| Validate logic | Test both sides of every limit |
| Risk | Judge by what failure does |
| Terms | Find attribution and data-reuse clauses |
| **Practical value** | You can make a small work tool and know when not to trust it |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
