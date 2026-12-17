# <font color='#1d4ed8'>Lecture Script: Build a Real App from a Spec</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Write the spec and build | Build a working application from a natural-language specification with an AI app builder or coding assistant | 30 |
| 2 | The data table behind it | Configure a data table backing a no-code app's create and read actions | 25 |
| 3 | Find what does not match | Diagnose a generated no-code screen or workflow step that does not match the stated requirement | 35 |
| 4 | Check before shipping | Validate AI-generated application logic against the stated requirement before shipping | 20 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: Topic 3 is the longest. Use Bolt.new; Replit is the fallback.

---

## <font color='blue'>Scenario</font>

A Meesho-style reseller runs a home business and tracks orders in a notebook. She wants a small app with a page to add orders and a page to list them.

| Customer | Item | Price | Quantity | Expected bill |
|:--|:--|:-:|:-:|:-:|
| Asha | Saree | 400 | 2 | 800 |
| Ravi | Shirt | 600 | 1 | 600 |
| Neha | Kurta | 500 | 3 | 1,500 |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting; the names and prices are invented.

---

## <font color='blue'>Problem Statement</font>

Her first generated app shows Neha's bill as 500, and it saves an order with no price. She trusted the first screen and sent a wrong bill.

> <font color='purple'>**How do we get an app that does exactly what we wrote, and prove it?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "What should Neha's bill show?" Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Term | Plain meaning |
|:--|:--|
| **Spec** | A written list of what the app must do |
| **Screen** | One page of the app |
| **Data table** | Rows and columns where the app keeps records |
| **Create / Read** | Add a record / show records |
| **Test case** | An input with the answer you expect |

---

## <font color='blue'>How: Walking Through the Order App</font>

```mermaid
flowchart LR
    A["Topic 1<br>Spec, build"] --> B["Topic 2<br>Table"]
    B --> C["Topic 3<br>Diagnose"]
    C --> D["Topic 4<br>Validate"]
    D --> E["Closing<br>Ship"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Write the Spec and Build</font> `30 min`

> <font color='purple'>**What must the app do, in words anyone can check?**</font>

### <font color='green'>Example: the spec</font>

> <font color='purple'>**Which lines are testable?**</font>

```text
App: Order Tracker. Two screens.
1. Add Order: customer, item, price, quantity. All required.
2. Order List: every order, with bill = price x quantity.
Show a message if any field is empty.
```

> <font color='green'>**Result**</font> Each line can be checked as true or false.

### <font color='green'>Extending it: paste and build</font>

> <font color='purple'>**What do we do with the spec?**</font>

> <font color="red">**🎯 Instructor Note**</font> Paste the spec into Bolt.new as the prompt. Do not add more features yet.

> <font color='green'>**Result**</font> A two-screen app appears in the preview.

> <font color='#b45309'>**Common mistake**</font> Asking for "a nice order app" with no rules to check.

### <font color='purple'>Quiz 1</font>

**Question:** Which spec line is easiest to test?

**Options:**
- A) "Make it look professional"
- B) "Bill = price x quantity"
- C) "It should feel fast"
- D) "Users should love it"

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: opinion.
- **B)** Correct: a calculation with one right answer.
- **C)** Wrong: no measure.
- **D)** Wrong: not checkable.

---

## <font color='blue'>Topic 2: The Data Table</font> `25 min`

> <font color='purple'>**Where do saved orders live?**</font>

### <font color='green'>Example: table columns</font>

> <font color='purple'>**What does each action do to the table?**</font>

| Column | Type |
|:--|:--|
| customer | Text |
| item | Text |
| price | Number |
| quantity | Number |

| Action | Table effect |
|:--|:--|
| Create (Add Order) | Adds one row |
| Read (Order List) | Shows all rows |

> <font color="red">**🎯 Instructor Note**</font> Ask the builder to use a database table. Open it and check the columns.

> <font color='green'>**Result**</font> Reload the page; the orders are still there.

### <font color='purple'>Quiz 2</font>

**Question:** Orders vanish when the page reloads. What is the likely cause?

**Options:**
- A) The orders are kept only on screen, not in the table
- B) The table is too large
- C) The price is a number
- D) The bill is correct

**Correct Answer:** A

**Explanation:**
- **A)** Correct: nothing was saved to the table.
- **B)** Wrong: size does not delete rows.
- **C)** Wrong: types do not erase records.
- **D)** Wrong: the bill is unrelated.

---

## <font color='blue'>Topic 3: Diagnose a Mismatch</font> `35 min`

> <font color='purple'>**Neha's bill shows 500. What do we fix?**</font>

### <font color='green'>Example: compare with the spec</font>

> <font color='purple'>**Which spec line fails?**</font>

| Spec line | Result in the app |
|:--|:--|
| All fields required | Fails: saved with empty price |
| Bill = price x quantity | Fails: shows price only |
| Message when empty | Fails: no message |
| Order List shows every order | Passes |

> <font color='green'>**Result**</font> Three failures, each tied to a spec line.

### <font color='green'>Extending it: a precise fix request</font>

> <font color='purple'>**How do we ask for the fix?**</font>

```text
The bill column shows price only. Change it to price x
quantity. Also block saving if price is empty and show
"Please enter a price".
```

> <font color="red">**🎯 Instructor Note**</font> Fix one issue per request, then check again.

> <font color='green'>**Result**</font> Name the line that fails and the change wanted.

### <font color='purple'>Quiz 3</font>

**Question:** Which fix request is best?

**Options:**
- A) "It is wrong, fix it"
- B) "Make the app better"
- C) "Change the bill to price x quantity"
- D) "Try again"

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: no detail.
- **B)** Wrong: unclear aim.
- **C)** Correct: names the line and the change.
- **D)** Wrong: it repeats the problem.

---

## <font color='blue'>Topic 4: Validate Before Shipping</font> `20 min`

> <font color='purple'>**How do we prove it meets the spec?**</font>

### <font color='green'>Example: test cases</font>

> <font color='purple'>**What do we enter, and what do we expect?**</font>

| Input | Expected | Result |
|:--|:--|:-:|
| Neha, Kurta, 500, 3 | Bill 1,500 | Pass |
| Ravi, Shirt, 600, 1 | Bill 600 | Pass |
| Empty price | Message, not saved | Pass |
| Reload page | Orders still listed | Pass |

> <font color="red">**🎯 Instructor Note**</font> Write expected results before testing. Ship only when all pass.

> <font color='green'>**Result**</font> A short table of passes is the proof.

### <font color='purple'>Quiz 4</font>

**Question:** The app looks right on one order. Is it ready to ship?

**Options:**
- A) Yes
- B) Only after the test cases, including an empty price, pass
- C) No, AI apps cannot ship
- D) Yes, if it looks modern

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: one case proves little.
- **B)** Correct: the spec decides.
- **C)** Wrong: they can ship once checked.
- **D)** Wrong: looks are not logic.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**1. What did we create? (Topic 1 and Topic 2)**</font>

A two-screen app and a table that keeps orders.

> <font color='purple'>**2. How do we trust it? (Topic 3 and Topic 4)**</font>

Compare with the spec, fix one issue at a time and run test cases.

### <font color='green'>Outcome</font>

| | First build | After checking |
|:--|:-:|:-:|
| Neha's bill | 500 | 1,500 |
| Empty price | Saved | Blocked |
| Reload | Unclear | Orders kept |

> <font color='green'>**Therefore,**</font> The spec is the standard, and AI output is checked against it.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: 1,500, which is 500 x 3.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Build from a spec | Testable lines, then paste |
| Data table | Create adds a row, read shows rows |
| Diagnose | Match each failure to a spec line |
| Validate | Test cases before shipping |
| **Practical value** | You can describe an app, build it with AI and prove it works |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
