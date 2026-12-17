# <span style="color:#2F7DDE">Vibe Coding a Work App Safely</span>

---

### <span style="color:#2F7DDE">Mental Map</span>

```mermaid
flowchart LR
    A["<b>Course use case</b><br/>Checking warranty<br/>claims in an app"]
    B["<b>Real-world example</b><br/>A library working out<br/>late return fines"]
    C["<b>What you will explore</b><br/>Describing an app<br/>and testing it"]
    D["<b>The Big Question</b><br/>It runs, but<br/>is it right?"]
    A --> C
    B --> C
    C --> D
```

---

### <span style="color:#2F7DDE">What You'll Learn</span>

Have you ever wondered if you could make an app by only describing it?

By the end of this session, you will be able to:

- <span style="color:#D9660B">**Build**</span> a small app from a plain description.
- <span style="color:#D9660B">**Validate**</span> its rules with chosen test values.
- <span style="color:#D9660B">**Classify**</span> a use by the harm a failure causes.
- <span style="color:#D9660B">**Identify**</span> credit and data rules in a service's terms.

> <span style="color:#2F7DDE">**Topics:**</span> Vibe coding, Bolt.new, test cases, risk levels, terms of service

Join the session to learn each of these in detail.

---

### <span style="color:#2F7DDE">Why You Are Learning This Topic</span>

A college library charges Rs 2 for each late day. A student returns a book on the due date. A new app charges Rs 2 anyway.

A <span style="color:#D9660B">**test case**</span> means an input whose correct answer you already know.

In this course, you will check AI-built tools before anyone relies on them.

> <span style="color:#2F7DDE">**Think about it:**</span> Which return date should the app have been tried with?

---

### <span style="color:#2F7DDE">Library Fine Puzzle</span>

The rule: no fine up to the due date, then Rs 2 per day.

| Return | Days after due date | Fine shown |
|:----------:|:----------:|:----------:|
| Book 1 | 3 | Rs 6 |
| Book 2 | 0 | Rs 2 |
| Book 3 | 1 | Rs 2 |

<span style="color:#D9660B">**What the librarian wishes for:**</span>

- A correct fine on every date.
- A reason shown with each fine.
- No student data kept without need.

> <span style="color:#D9660B">**Wonder about this:**</span>
>
> - Which line in the table breaks the rule?
> - How bad is it if the fine is wrong?

---

### <span style="color:#2F7DDE">Think It Through</span>

There is no wrong first try. Keep your guesses for the session.

**1. What should Book 2 show?**
Hint: Read the rule for the due date.

**2. Write the rule so nobody can misread it.**
Hint: Say what happens on the due date itself.

**3. What other date would you try?**
Hint: Think about an early return.

---

### <span style="color:#2F7DDE">One Question to Carry Into the Session</span>

> <span style="color:#2F7DDE">**How would you know an app is wrong if it never crashes?**</span>
>
> What would the librarian test first?

---

### <span style="color:#2F7DDE">Set Up Before the Session</span>

- Create a free account at https://bolt.new
