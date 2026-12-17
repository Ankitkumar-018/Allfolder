# <font color='#1d4ed8'>Lecture Script: AI for Sales and Marketing</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Draft one outreach message | Build an AI-drafted business document from a stated brief, covering its content and tone requirements | 30 |
| 2 | Teach the tone with examples | Construct a few-shot prompt with worked input-output examples | 30 |
| 3 | Check every claim | Validate every claim or assumption in a written analysis, draft or forecast against its source facts or figures | 35 |
| 4 | Fix and send | Build an AI-drafted business document from a stated brief, covering its content and tone requirements<br>Validate every claim or assumption in a written analysis, draft or forecast against its source facts or figures | 15 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: Topic 3 matters most. Do not shorten it.

---

## <font color='blue'>Scenario</font>

A Razorpay-style payments company wants to reach a bakery owner about a payment link product.

| Product fact (the only source) | Value |
|:--|:--|
| F1 Setup | No website needed |
| F2 Fee | 2% per successful transaction |
| F3 Settlement | In 2 working days |
| F4 Support | Email and chat, 9 am to 9 pm |

**Prospect:** Meher, owner of a home bakery, takes cake orders on chat and chases payments.

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting. Every fact and figure is invented; they are not its real prices.

---

## <font color='blue'>Problem Statement</font>

A sales trainee sends 50 bakers an AI-written message promising "free, instant settlement". Neither is true. A baker signs up, is charged a fee and waits two days.

> <font color='purple'>**How do we write outreach that fits the person and says only what is true?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "Who is responsible for a false claim in an AI draft: the tool or the sender?" Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Term | Plain meaning |
|:--|:--|
| **Brief** | What the message must contain and how it should sound |
| **Few-shot** | Showing worked examples before the real request |
| **Claim** | Any statement the reader could rely on |
| **Source fact** | The record a claim is checked against |

Use ChatGPT, Claude or Gemini on a free plan.

---

## <font color='blue'>How: Walking Through the Outreach to Meher</font>

```mermaid
flowchart LR
    A["Topic 1<br>Brief"] --> B["Topic 2<br>Examples"]
    B --> C["Topic 3<br>Claims"]
    C --> D["Topic 4<br>Final"]
    D --> E["Closing<br>Send"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: A Brief for One Person</font> `30 min`

> <font color='purple'>**What must the tool know about Meher and about us?**</font>

### <font color='green'>Example: the brief</font>

> <font color='purple'>**What are the content and the tone?**</font>

```text
Write a 70-word message to Meher, who runs a home bakery and
chases payments on chat. Say how a payment link helps with that.
Tone: warm, plain, no hype, one question at the end.
Use only these facts: [paste F1 to F4].
```

#### <font color='#c2410c'>Logic Explanation</font>

- The **role** and the **need** make the message personal.
- A word limit and one question keep it easy to answer.

> <font color='green'>**Result**</font> The draft speaks to a baker's problem, not to "a customer".

### <font color='green'>Extending it: change the prospect</font>

> <font color='purple'>**What changes for a tuition teacher who collects monthly fees?**</font>

> <font color="red">**🎯 Instructor Note**</font> Role and need change; facts and tone stay. Learners rewrite two lines.

> <font color='green'>**Result**</font> Personal means the need changes, not just the name.

### <font color='purple'>Quiz 1</font>

**Question:** Which line personalises by need?

**Options:**
- A) "Dear Customer"
- B) "We are a leading company"
- C) "Chasing cake payments on chat takes your evenings"
- D) "Offer valid for all"

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: it fits anyone.
- **B)** Wrong: it is about the sender.
- **C)** Correct: it names her problem.
- **D)** Wrong: it is general.

---

## <font color='blue'>Topic 2: Examples Keep the Tone</font> `30 min`

> <font color='purple'>**Ten sellers write ten styles. How do we get one voice?**</font>

### <font color='green'>Example: a few-shot prompt</font>

> <font color='purple'>**What pattern do the examples show?**</font>

```text
Input: florist, orders by phone
Output: Hi Anu, phone orders can end in forgotten payments.
A payment link sends the amount with your reply. Shall I show you?

Input: yoga teacher, monthly fees
Output: Hi Dev, reminding students about fees is awkward.
A payment link makes paying one tap. Would a short demo help?

Input: home baker, chasing cake payments
Output:
```

#### <font color='#c2410c'>Logic Explanation</font>

- Each pair shows input and the wanted output.
- Shared shape: name, her problem, one fact, one question.
- Examples must contain only true claims, since the model copies them.

> <font color='green'>**Result**</font> The reply tends to follow the same shape and length.

### <font color='green'>Extending it: a bad example spreads</font>

> <font color='purple'>**What if one example says "free"?**</font>

**Predict before running: What will happen?**

> <font color="red">**🎯 Instructor Note**</font> The model is likely to repeat "free". This is why examples are checked first.

> <font color='#b45309'>**Common mistake**</font> Using one example only. The model copies its wording too closely.

### <font color='purple'>Quiz 2</font>

**Question:** What do worked input-output examples mainly fix?

**Options:**
- A) The model's training data
- B) The truth of every claim
- C) The reader's name
- D) The shape and tone of the output

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: examples do not retrain the model.
- **B)** Wrong: claims still need checking.
- **C)** Wrong: names come from the input.
- **D)** Correct: they show the pattern.

---

## <font color='blue'>Topic 3: Validating Claims</font> `35 min`

> <font color='purple'>**The draft reads well. Is each statement true?**</font>

### <font color='green'>Example: a claim table</font>

> <font color='purple'>**Which sentences have a source?**</font>

A **sample draft** with planted errors:

> "Meher, get your cake money instantly with our free payment link. No website needed. Our team is available all day and bakers double their sales."

| Claim | Source | Verdict |
|:--|:-:|:--|
| Money arrives instantly | F3 | False: 2 working days |
| The link is free | F2 | False: 2% fee |
| No website needed | F1 | Supported |
| Available all day | F4 | False: 9 am to 9 pm |
| Bakers double sales | None | No source: remove |

> <font color='green'>**Result**</font> Only 1 of 5 claims survives.

### <font color='green'>Extending it: check a number</font>

> <font color='purple'>**What does Meher pay on a Rs 1,500 order?**</font>

$$\text{fee} = 0.02 \times 1500 = 30$$

$$\boxed{\text{She receives } 1500 - 30 = 1470}$$

> <font color="red">**🎯 Instructor Note**</font> Taxes on fees are ignored here because the invented facts do not mention them.

> <font color='green'>**Result**</font> Rs 1,470 is the figure the message may state.

> <font color='#b45309'>**Common mistake**</font> Asking the same chat "are these claims true?" and stopping there. Check the source yourself.

### <font color='purple'>Quiz 3</font>

**Question:** A draft says "trusted by 10,000 bakers". The facts do not say it. What do you do?

**Options:**
- A) Keep it, since it sounds likely
- B) Remove it unless a source confirms it
- C) Change it to 9,000
- D) Move it to the subject line

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: likely is not verified.
- **B)** Correct: no source, no claim.
- **C)** Wrong: still unsupported.
- **D)** Wrong: it is still false or unknown.

---

## <font color='blue'>Topic 4: Rewrite and Release</font> `15 min`

> <font color='purple'>**What does the honest message look like?**</font>

### <font color='green'>Example: corrected message</font>

> <font color='purple'>**Does each sentence trace to a fact?**</font>

```text
Hi Meher, chasing cake payments on chat takes evenings. A payment
link needs no website. The fee is 2% of each successful payment,
and money reaches you in 2 working days. Want to try it on one order?
```

#### <font color='#c2410c'>Logic Explanation</font>

- Sentence 2 uses F1; sentence 3 uses F2 and F3.
- The fee is stated, so nobody is surprised later.

> <font color='green'>**Result**</font> The message is shorter and every claim has a source.

### <font color='purple'>Quiz 4</font>

**Question:** What should happen before sending to 50 prospects?

**Options:**
- A) Add more promises
- B) Remove the fee line
- C) Check the template's claims once and the personal lines each time
- D) Send first and correct later

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: more claims, more risk.
- **B)** Wrong: it hides a material fact.
- **C)** Correct: fixed and variable parts both need review.
- **D)** Wrong: the harm is done on sending.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**1. How do we make it personal and consistent? (Topic 1 and Topic 2)**</font>

State the role and need, and show worked examples.

> <font color='purple'>**2. How do we keep it true? (Topic 3 and Topic 4)**</font>

List claims, match each to a fact, rewrite.

### <font color='green'>Outcome</font>

| | Trainee's message | Checked message |
|:--|:-:|:-:|
| False claims | 3 | 0 |
| Unsupported claims | 1 | 0 |
| Fee stated | No | Yes |

> <font color='green'>**Therefore,**</font> let AI draft the words, and let the sender own the facts.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: the sender is responsible.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Draft from a brief | Content, tone, need and limit |
| Few-shot | Show true examples |
| Validate claims | Each claim needs a source |
| **Practical value** | You can send outreach that does not come back as a complaint |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
