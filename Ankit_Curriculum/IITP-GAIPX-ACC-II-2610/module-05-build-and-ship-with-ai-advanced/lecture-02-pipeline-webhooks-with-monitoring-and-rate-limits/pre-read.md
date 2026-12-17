# <span style="color:#2F7DDE">Pipeline Webhooks with Monitoring and Rate Limits</span>

---

### <span style="color:#2F7DDE">Mental Map</span>

```mermaid
flowchart LR
    A["<b>Course use case</b><br/>A parcel status check<br/>that runs every hour"]
    B["<b>Real-world example</b><br/>A watchman who rings<br/>a bell for visitors"]
    C["<b>What you will explore</b><br/>Triggers, retries<br/>and limits"]
    D["<b>The Big Question</b><br/>What if the other side<br/>says wait?"]
    A --> C
    B --> C
    C --> D
```

---

### <span style="color:#2F7DDE">What You'll Learn</span>

Have you ever pressed a button again and again because a page did not answer?

By the end of this session, you will be able to:

- <span style="color:#D9660B">**Classify**</span> a trigger as scheduled, webhook or app event.
- <span style="color:#D9660B">**Configure**</span> retries on a step that calls an unreliable service.
- <span style="color:#D9660B">**Monitor**</span> a scheduled workflow and report its failed runs.
- <span style="color:#D9660B">**Explain**</span> what a 429 reply asks a client to do.
- <span style="color:#D9660B">**Prioritize**</span> manual steps for automation by frequency and errors.

> <span style="color:#2F7DDE">**Topics:**</span> Trigger types, retries, failed-run monitoring, rate limits, choosing what to automate first

Join the session to learn each of these in detail.

---

### <span style="color:#2F7DDE">Why You Are Learning This Topic</span>

A watchman rings a bell when a visitor arrives. A second man checks the gate every hour. A third waits when the register clerk says "one at a time".

A <span style="color:#D9660B">**rate limit**</span> means a cap on how often you may ask a service for something.

In this course, you will build workflows that cope when services fail or say wait.

> <span style="color:#2F7DDE">**Think about it:**</span> Which of the three men starts work without being asked?

---

### <span style="color:#2F7DDE">Gate Duty Puzzle</span>

Here is one week of the hourly gate check.

| Day | Checks | Failed |
|:----------:|:----------:|:----------:|
| Mon | 24 | 0 |
| Tue | 24 | 1 |
| Wed | 24 | 6 |
| Thu | 24 | 0 |

<span style="color:#D9660B">**What the watchman wishes for:**</span>

- A try again when the register is busy.
- A weekly list of failed checks.
- A way to start with the most painful task.

> <span style="color:#D9660B">**Wonder about this:**</span>
>
> - What might have happened on Wednesday?
> - Would trying again at once help?

---

### <span style="color:#2F7DDE">Think It Through</span>

There is no wrong first try. Keep your guesses for the session.

**1. Which duty runs by the clock and which by an event?**
Hint: Think of the hourly check and the bell.

**2. What is the total of failed checks in the week?**
Hint: Add the Failed column.

**3. Which task would you automate first, a daily one or a yearly one?**
Hint: Think about how often it repeats.

---

### <span style="color:#2F7DDE">One Question to Carry Into the Session</span>

> <span style="color:#2F7DDE">**When a service says "slow down", what should you do?**</span>
>
> How long would you wait?
