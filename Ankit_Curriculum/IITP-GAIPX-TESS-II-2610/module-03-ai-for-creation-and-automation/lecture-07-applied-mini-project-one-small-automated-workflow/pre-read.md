# <span style="color:#2F7DDE">Applied Mini-Project: One Small Automated Workflow</span>

---

### <span style="color:#2F7DDE">Mental Map</span>

```mermaid
flowchart LR
    A["<b>Course use case</b><br/>Flagging short<br/>vegetable deliveries"]
    B["<b>Real-world example</b><br/>A tiffin service checking<br/>daily milk supply"]
    C["<b>What you will explore</b><br/>Designing and testing<br/>one full flow"]
    D["<b>The Big Question</b><br/>Does it do what<br/>was asked?"]
    A --> C
    B --> C
    C --> D
```

---

### <span style="color:#2F7DDE">What You'll Learn</span>

Have you ever wondered which of your daily checks a machine could do?

By the end of this session, you will be able to:

- <span style="color:#D9660B">**Design**</span> a flow with ordered steps for a manual job.
- <span style="color:#D9660B">**Diagnose**</span> a step that does not match the request.
- <span style="color:#D9660B">**Test**</span> the flow with sample values before it goes live.
- <span style="color:#D9660B">**Compute**</span> how much of a free plan it uses each month.

> <span style="color:#2F7DDE">**Topics:**</span> Workflow design, conditions, sample testing, monthly task counts

Join the session to learn each of these in detail.

---

### <span style="color:#2F7DDE">Why You Are Learning This Topic</span>

Joseph runs a tiffin service. He orders 40 litres of milk daily. On certain days less arrives. He notices only while cooking.

A <span style="color:#D9660B">**condition**</span> means a yes or no test that decides the next step.

In this course, you will turn one manual routine into a tested flow.

> <span style="color:#2F7DDE">**Think about it:**</span> How small a shortfall is worth an alert?

---

### <span style="color:#2F7DDE">Milk Supply Puzzle</span>

Joseph wants an alert below 38 litres.

| Day | Ordered (litres) | Received (litres) |
|:----------:|:----------:|:----------:|
| Monday | 40 | 40 |
| Tuesday | 40 | 38 |
| Wednesday | 40 | 35 |
| Thursday | 40 | Not noted |

<span style="color:#D9660B">**What Joseph wishes for:**</span>

- Every day written down on its own.
- An alert only when it matters.
- A flow that fits a free plan.

> <span style="color:#D9660B">**Wonder about this:**</span>
>
> - Should 38 litres raise an alert?
> - What should happen when nothing is noted?

---

### <span style="color:#2F7DDE">Think It Through</span>

There is no wrong first try. Keep your guesses for the session.

**1. Which days should raise an alert?**
Hint: Look for values below 38.

**2. Write the job as steps in order.**
Hint: Start with the delivery being noted.

**3. With 3 actions a day, what is the total for 30 days?**
Hint: Multiply the two numbers.

---

### <span style="color:#2F7DDE">One Question to Carry Into the Session</span>

> <span style="color:#2F7DDE">**What would you check before trusting a flow with real work?**</span>
>
> Which day in the table would you test first?

---

### <span style="color:#2F7DDE">Set Up Before the Session</span>

- Keep your Make and Dify accounts ready from the earlier sessions.
