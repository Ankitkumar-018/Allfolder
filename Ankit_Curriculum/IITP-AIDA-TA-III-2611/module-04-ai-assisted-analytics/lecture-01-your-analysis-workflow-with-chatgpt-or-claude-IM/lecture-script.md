# <font color='#1d4ed8'>Lecture Script: Your Analysis Workflow with ChatGPT or Claude</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Decide where AI helps | Classify analytics tasks by workflow stage and by whether generative AI can assist | 20 |
| 2 | Add examples, or not | Compare zero-shot and few-shot prompting by the task types each suits | 25 |
| 3 | Set rules for the assistant | Write a system prompt that fixes the assistant's role, scope and constraints<br>Write a prompt that instructs the model to answer only from supplied reference text | 35 |
| 4 | Get numbers and tables from a CSV | Write a prompt that returns a stated summary from a CSV attached in a chat tool<br>Write a prompt that fixes a result table's columns and row grain so the AI returns that layout | 30 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: keep Topic 1 short. Give most time to writing and testing prompts in Topics 3 and 4.

---

## <font color='blue'>Scenario</font>

A Haldiram-style snacks seller sends its April 2026 orders to a new analyst.

| What the analyst has | What the boss wants by evening |
|:--|:--|
| `data/snack_orders_apr2026.csv` with 120 orders | Revenue by city and product, plus draft replies to complaints |
| A free chat tool | Answers that can be checked |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting. All data is invented for teaching. Use only this file in public chat tools.

---

## <font color='blue'>Problem Statement</font>

The analyst types, "Analyse my sales." The reply is long and confident. It uses its own column names and a layout nobody asked for. One reply promises a refund policy that the company never had.

> <font color='purple'>**How do we use a chat tool so its work is bounded, repeatable and checkable?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "Will 'Analyse my sales' give the same layout twice? Yes / No / Not sure." Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

Earlier you wrote prompts and saw that an LLM predicts text. It can sound sure and still be wrong.

| Term | Plain meaning |
|:--|:--|
| **Zero-shot** | Asking with no worked example |
| **Few-shot** | Asking with a few worked examples |
| **System prompt** | Standing instructions that apply to the whole chat |
| **Grounding** | Telling the model to answer only from text you supply |
| **Grain** | What one row of a table stands for |

> <font color="red">**🎯 Instructor Note**</font> Free chat tools differ. If there is no system prompt box, paste the same text as the first message and say it is weaker.

> Replies shown in this script are **examples written for teaching**. Your tool's wording will differ.

---

## <font color='blue'>How: Walking Through the Analyst's Day</font>

```mermaid
flowchart LR
    A["Topic 1<br>Where AI helps"] --> B["Topic 2<br>Examples"]
    B --> C["Topic 3<br>Rules and sources"]
    C --> D["Topic 4<br>Summaries and tables"]
    D --> E["Closing<br>Send checked work"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Where AI Helps in an Analysis</font> `20 min`

> <font color='purple'>**Which parts of the analyst's day can a chat tool help with?**</font>

### <font color='green'>Example: stages of the work</font>

> <font color='purple'>**What can AI draft, and what must a person decide?**</font>

| Stage | Task | Can AI assist? | The person still |
|:--|:--|:-:|:--|
| Ask | List possible questions | Yes | Picks the question that matters |
| Collect | Get the April export | Little | Gets access and confirms the source |
| Clean | Suggest checks and formulas | Yes | Runs them and decides on fixes |
| Analyse | Draft a summary | Yes | Verifies the numbers |
| Show | Suggest a chart type | Yes | Checks it fits the question |
| Decide | Choose an action | Drafts options only | Owns the decision |

#### <font color='#c2410c'>Logic Explanation</font>

- AI is useful for **drafting, explaining and suggesting**.
- It cannot know facts you did not give it, such as why April sales moved.
- Work involving private data or final accountability stays under human control.

> <font color='green'>**Result**</font> AI assists most stages, but it does not own any of them.

### <font color='green'>Extending it: sort five tasks</font>

> <font color='purple'>**Can AI help, and at which stage?**</font>

> <font color="red">**🎯 Instructor Note**</font> Show the first column only. Let learners answer, then reveal.

| Task | Stage and help |
|:--|:--|
| Explain a formula error | Clean: yes |
| Approve a refund | Decide: no, a person approves |
| Draft a reply to a late-delivery complaint | Communicate: yes, with review |
| Confirm last month's bank total | Collect: no, check the bank record |
| Suggest why Lucknow sold less | Analyse: ideas only, evidence needed |

### <font color='purple'>Quiz 1</font>

**Question:** Which task should not be left to generative AI alone?

**Options:**
- A) Drafting three question ideas
- B) Explaining what a pivot table does
- C) Approving a customer's refund
- D) Rewriting a paragraph in plain words

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: ideas are cheap to review.
- **B)** Wrong: it is easy to check against the tool.
- **C)** Correct: it moves money and needs an accountable person.
- **D)** Wrong: the writer can compare both versions.

---

## <font color='blue'>Topic 2: Zero-Shot or Few-Shot</font> `25 min`

> <font color='purple'>**The tool can draft. When should we show it examples first?**</font>

### <font color='green'>Example: zero-shot labelling</font>

> <font color='purple'>**What happens with no example?**</font>

```text
Label this complaint: "Box arrived crushed."
```

A reply might be "Packaging issue", "Delivery damage" or a full sentence. Each is reasonable, and none matches your list.

#### <font color='#c2410c'>Logic Explanation</font>

- **Zero-shot** gives a task with no example.
- It suits common tasks where the form of the answer is flexible, such as explaining a term.

> <font color='green'>**Result**</font> The meaning is right, but the label format is not fixed.

### <font color='green'>Extending it: few-shot labelling</font>

> <font color='purple'>**How do examples change the reply?**</font>

```text
Label each complaint as DAMAGE, LATE or TASTE.
"Packet was torn" -> DAMAGE
"Came two days after the date" -> LATE
"Bhujia tasted stale" -> TASTE
"Box arrived crushed" ->
```

> <font color="red">**🎯 Instructor Note**</font> Expected reply: DAMAGE. Ask learners to run it and compare wording in chat.

| | Zero-shot | Few-shot |
|:--|:--|:--|
| Suits | Explaining, brainstorming | Fixed labels, fixed formats, house style |
| Effort | Low | You must write and check examples |
| Risk | Format varies | The model may copy quirks of the examples |

> <font color='green'>**Result**</font> Examples show the allowed labels and the exact format.

> <font color='#b45309'>**Common mistake**</font> Giving only DAMAGE examples. Cover every label you expect.

### <font color='purple'>Quiz 2</font>

**Question:** For which task does few-shot prompting help most?

**Options:**
- A) Asking what a median is
- B) Brainstorming names for a report
- C) Asking for a summary of what an LLM is
- D) Tagging 200 complaints with your team's four exact labels

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: zero-shot is enough for a common definition.
- **B)** Wrong: variety is wanted.
- **C)** Wrong: no special format is needed.
- **D)** Correct: examples fix the labels and the layout.

---

## <font color='blue'>Topic 3: System Prompts and Supplied Sources</font> `35 min`

> <font color='purple'>**Labels are fixed. How do we stop the assistant inventing a policy?**</font>

### <font color='green'>Example: a system prompt</font>

> <font color='purple'>**What are the role, scope and constraints?**</font>

```text
Role: You help a snacks seller's analyst.
Scope: April 2026 orders and customer complaints only.
Constraints: Use plain English. Do not invent numbers or policies.
If information is missing, say "Not in the data".
Never include customer phone numbers.
```

| Part | What it fixes |
|:--|:--|
| **Role** | Whose help the reply should sound like |
| **Scope** | Which topics are in and out |
| **Constraints** | What must and must not happen |

> <font color='green'>**Result**</font> Every later message starts from the same rules.

> <font color='#b45309'>**Common mistake**</font> Treating a system prompt as a guarantee. The model can still break a rule, so check replies.

### <font color='green'>Extending it: answer only from supplied text</font>

> <font color='purple'>**A customer asks for a refund after 10 days. What should the reply say?**</font>

```text
Answer ONLY from the policy below. If it does not answer,
reply "The policy does not say". Quote the line you used.
<policy>
Damaged items: replacement if reported within 7 days with a photo.
Late delivery: no refund.
</policy>
Question: Can I get a refund for a damaged box after 10 days?
```

**Predict before running: What will happen?**

> <font color="red">**🎯 Instructor Note**</font> A faithful answer says the policy offers replacement within 7 days and does not offer a refund here. Check the quoted line.

> **Example reply:** "The policy offers a replacement, not a refund, and only if damage is reported within 7 days. Quote: 'Damaged items: replacement if reported within 7 days with a photo.'"

#### <font color='#c2410c'>Logic Explanation</font>

- The tags separate the **source** from the question.
- A required quote lets you check the answer quickly.
- Test with a question the policy does not cover, such as wrong flavour. Expected: "The policy does not say".

> <font color='green'>**Result**</font> Grounding lowers made-up answers but does not remove the need to check.

### <font color='purple'>Quiz 3</font>

**Question:** Which line makes a prompt answer from your document only?

**Options:**
- A) "Answer only from the text below; if it is not there, say so"
- B) "Be helpful and detailed"
- C) "You are the world's best expert"
- D) "Use your general knowledge where needed"

**Correct Answer:** A

**Explanation:**
- **A)** Correct: it limits the source and gives a way out.
- **B)** Wrong: it encourages filling gaps.
- **C)** Wrong: a role does not limit the source.
- **D)** Wrong: it invites outside facts.

---

## <font color='blue'>Topic 4: Summaries and Tables from a CSV</font> `30 min`

> <font color='purple'>**Now the numbers. How do we ask so that we can verify the answer?**</font>

### <font color='green'>Example: a stated summary</font>

> <font color='purple'>**What exactly should come back?**</font>

Attach the CSV, then send:

```text
Using only the attached file, report:
1) number of orders, 2) total revenue_rs, 3) total quantity.
Say how you computed each. Do not estimate.
```

Check in a spreadsheet. Correct values: **120 orders**, **₹46,600** revenue and **378** units.

> <font color="red">**🎯 Instructor Note**</font> Ask learners to compare their tool's numbers with these. If a tool did not run a calculation on the file, treat its numbers as unverified.

#### <font color='#c2410c'>Logic Explanation</font>

- Naming the columns avoids a wrong guess about "sales".
- Asking for the method shows whether the tool really read the file.

> <font color='green'>**Result**</font> The reply is useful only after the three values match.

### <font color='green'>Extending it: fix the columns and grain</font>

> <font color='purple'>**How do we get the same table every time?**</font>

```text
Return one table. One row per city.
Columns: city, orders, units, revenue_rs, avg_order_rs (2 decimals).
Sort by revenue_rs, highest first. Add no other columns or rows.
```

The correct table, computed from the file:

| city | orders | units | revenue_rs | avg_order_rs |
|:--|:-:|:-:|:-:|:-:|
| Delhi | 57 | 189 | 23,410 | 410.70 |
| Jaipur | 33 | 105 | 13,010 | 394.24 |
| Lucknow | 30 | 84 | 10,180 | 339.33 |

#### <font color='#c2410c'>Logic Explanation</font>

- **Grain** is one row per city. Without it, the tool might return one row per order.
- Column names and order make the table easy to paste and compare.
- Orders add to 120 and revenue to ₹46,600, which matches the first check.

> <font color='green'>**Result**</font> A fixed layout makes errors easy to spot.

> <font color='#b45309'>**Common mistake**</font> Asking for "a summary table". The tool chooses the rows and columns for you.

### <font color='purple'>Quiz 4</font>

**Question:** You want revenue for each product in each city. What is the row grain?

**Options:**
- A) One row per order
- B) One row per city and product pair
- C) One row per city
- D) One row for the whole month

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: that is the raw data.
- **B)** Correct: each row stands for one city with one product.
- **C)** Wrong: it loses the product split.
- **D)** Wrong: it loses both splits.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

Return to the evening deadline.

> <font color='purple'>**1. What do we hand to AI? (Topic 1)**</font>

Drafts and suggestions. A person verifies and decides.

> <font color='purple'>**2. How do we control the replies? (Topic 2 and Topic 3)**</font>

Examples for fixed labels, a system prompt for standing rules and supplied text for policy answers.

> <font color='purple'>**3. How do we trust the numbers? (Topic 4)**</font>

State the columns and grain, then check totals against the file.

### <font color='green'>Outcome</font>

| | "Analyse my sales" | Bounded prompts |
|:--|:-:|:-:|
| Layout | Tool's choice | Stated |
| Policy answers | May be invented | Tied to supplied text |
| Numbers | Unchecked | Compared with 120, ₹46,600 and 378 |

> <font color='green'>**Therefore,**</font> use the chat tool as a drafting partner with clear limits, and verify before sending.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll. A vague request does not guarantee the same layout, so the safe answer is No.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Classify tasks | AI drafts; people verify and decide |
| Zero-shot and few-shot | Add examples when labels or format must be exact |
| System prompt | State role, scope and constraints |
| Grounding | Supply the text, allow "does not say" |
| CSV summary | Name the figures and check them |
| Result table | Fix columns and grain |
| **Practical value** | You can hand routine drafting to AI without losing control of the facts |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
