# <span style="color:#2F7DDE">AI-Assisted SQL and Excel: Write and Debug</span>

---

### <span style="color:#2F7DDE">Mental Map</span>

```mermaid
flowchart LR
    A["<b>Course use case</b><br/>Checking a drafted query<br/>over 10,000 payments"]
    B["<b>Real-world example</b><br/>A club treasurer checking<br/>a total for paid members"]
    C["<b>What you will explore</b><br/>Asking for help, then<br/>testing the answer"]
    D["<b>The Big Question</b><br/>It runs, but<br/>is it right?"]
    A --> C
    B --> C
    C --> D
```

---

### <span style="color:#2F7DDE">What You'll Learn</span>

Have you ever wondered how a total can look sensible and still be wrong?

By the end of this session, you will be able to:

- <span style="color:#D9660B">**Write**</span> a request that tells a chat tool about your data.
- <span style="color:#D9660B">**Check**</span> a drafted answer against the question you asked.
- <span style="color:#D9660B">**Solve**</span> a failing calculation and test the fix.
- <span style="color:#D9660B">**Judge**</span> whether a total is safe to send.

> <span style="color:#2F7DDE">**Topics:**</span> Prompting for SQL, prompting for spreadsheet formulas, validating queries and formulas, debugging

Join the session to learn each of these in detail.

---

### <span style="color:#2F7DDE">Why You Are Learning This Topic</span>

Joseph keeps the accounts of a sports club. He asks a chat tool to total the fees. The total looks fine. It also counts members who never paid.

To <span style="color:#D9660B">**validate**</span> means to test that an answer matches what was asked.

In this course, you will let AI draft queries while you stay in charge of the numbers.

> <span style="color:#2F7DDE">**Think about it:**</span> What did Joseph forget to tell the tool?

---

### <span style="color:#2F7DDE">Club Fees Puzzle</span>

Here are four rows from Joseph's list.

| Member | Fee | Status |
|:----------:|:----------:|:----------:|
| Anu | Rs 500 | Paid |
| Ben | Rs 800 | Not paid |
| Chitra | Rs 500 | Paid |
| Dev | Rs 800 | Refunded |

<span style="color:#D9660B">**What Joseph wishes for:**</span>

- A total that counts the right rows only.
- A way to test the answer in one minute.
- Help when a cell shows an error.

> <span style="color:#D9660B">**Wonder about this:**</span>
>
> - Should a refunded fee count?
> - Which rows would you use to test a formula?

---

### <span style="color:#2F7DDE">Think It Through</span>

There is no wrong first try. Keep your guesses for the session.

**1. What is the total of paid fees?**
Hint: Add only the rows marked Paid.

**2. What is the total if every row is counted?**
Hint: Add all four fees.

**3. What would you tell a helper before asking for a total?**
Hint: Name the columns and the rule.

---

### <span style="color:#2F7DDE">One Question to Carry Into the Session</span>

> <span style="color:#2F7DDE">**What makes you trust a number someone else calculated?**</span>
>
> How could Joseph test the total without redoing everything?
