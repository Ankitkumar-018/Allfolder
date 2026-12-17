# <font color='#1d4ed8'>Lecture Script: Pipeline Webhooks with Monitoring and Rate Limits</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Three ways a workflow starts | Classify a workflow trigger as scheduled, webhook or application-event based | 20 |
| 2 | Retries on a shaky service | Configure error handling and retries on a node calling an unreliable service | 25 |
| 3 | Watch the failed runs | Monitor a scheduled workflow and report its failed runs over a period | 30 |
| 4 | Rate limits and what to automate first | Explain what a rate limit is and what a 429 response requires the client to do<br>Prioritize the steps of a manual process for automation, justifying by frequency and error rate | 35 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: use n8n Cloud with Make as the fallback. Keep Topic 4 to two worked cases.

---

## <font color='blue'>Scenario</font>

A Delhivery-style courier firm runs an hourly workflow. It asks a partner's tracking service for parcel status, writes it to a sheet and emails a delay alert.

| Day | Runs | Failed | Cause noted |
|:-:|:-:|:-:|:--|
| Mon | 24 | 0 | — |
| Tue | 24 | 1 | Timeout |
| Wed | 24 | 6 | "429 Too Many Requests" |
| Thu | 24 | 0 | — |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting; the runs and causes are invented.

---

## <font color='blue'>Problem Statement</font>

On Wednesday six checks failed. Nobody knew until a customer called. The team also cannot decide which manual task to automate next.

> <font color='purple'>**How do we make a workflow retry, report its failures and respect the service's limits?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "Should the workflow retry at once when it gets a 429?" Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Term | Plain meaning |
|:--|:--|
| **Webhook** | A web address that starts a workflow when called |
| **Retry** | Trying a failed step again |
| **Execution log** | The list of runs and their results |
| **Rate limit** | A cap on requests per period |
| **429** | The reply code for "too many requests" |

---

## <font color='blue'>How: Walking Through the Hourly Check</font>

```mermaid
flowchart LR
    A["Topic 1<br>Triggers"] --> B["Topic 2<br>Retries"]
    B --> C["Topic 3<br>Monitoring"]
    C --> D["Topic 4<br>Limits, priority"]
    D --> E["Closing<br>Plan"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Three Kinds of Trigger</font> `20 min`

> <font color='purple'>**What makes a workflow start?**</font>

### <font color='green'>Example: classify</font>

> <font color='purple'>**Which kind is each of these?**</font>

| Start condition | Kind |
|:--|:--|
| Every hour on the hour | Scheduled |
| A partner calls our web address when a parcel is scanned | Webhook |
| A new row appears in the sheet | Application event |

> <font color='green'>**Result**</font> Clock, call from outside, or change inside an app.

### <font color='green'>Extending it: choose one</font>

> <font color='purple'>**Which kind suits "email a delay alert the moment a parcel is late"?**</font>

> <font color="red">**🎯 Instructor Note**</font> A webhook or app event; a schedule only notices on the next hour.

> <font color='green'>**Result**</font> Pick the trigger by how fast you must react.

### <font color='purple'>Quiz 1</font>

**Question:** A workflow starts when a customer submits a form. Which trigger is this?

**Options:**
- A) Scheduled
- B) Webhook or application event
- C) Manual only
- D) None

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: no clock is involved.
- **B)** Correct: an event starts it.
- **C)** Wrong: nobody presses start.
- **D)** Wrong: every workflow has a trigger.

---

## <font color='blue'>Topic 2: Retries and Error Handling</font> `25 min`

> <font color='purple'>**What if the tracking service is slow for a moment?**</font>

### <font color='green'>Example: node settings</font>

> <font color='purple'>**How many tries, and how long between them?**</font>

| Setting | Value |
|:--|:--|
| Retry on fail | On |
| Max tries | 3 |
| Wait between tries | 30 seconds |
| If still failing | Send an error alert to the team |

> <font color="red">**🎯 Instructor Note**</font> In n8n: node Settings, then Retry On Fail. In Make: an error handler route.

> <font color='green'>**Result**</font> A short outage heals itself; a long one raises an alert.

> <font color='#b45309'>**Common mistake**</font> Retrying 50 times with no wait; this can make the problem worse.

### <font color='purple'>Quiz 2</font>

**Question:** The service times out once and works on the second try. What did the retry do?

**Options:**
- A) Nothing
- B) Made the first call succeed
- C) Recovered without anyone noticing
- D) Deleted the log

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: it saved the run.
- **B)** Wrong: the first call still failed.
- **C)** Correct: the run completed on the retry.
- **D)** Wrong: logs are kept.

---

## <font color='blue'>Topic 3: Monitoring Failed Runs</font> `30 min`

> <font color='purple'>**How do we find out about Wednesday before a customer calls?**</font>

### <font color='green'>Example: read the execution log</font>

> <font color='purple'>**What does the week show?**</font>

| Measure | Value |
|:--|:-:|
| Total runs (4 days shown) | 96 |
| Failed runs | 7 |
| Failure share | 7 of 96, about 7% |
| Worst day | Wednesday, 6 failed |

> <font color='green'>**Result**</font> One day holds most failures, so look there first.

### <font color='green'>Extending it: a weekly report</font>

> <font color='purple'>**What goes in a short report to the team?**</font>

```text
Period: Mon-Thu. Runs: 96. Failed: 7.
Worst day: Wed (6), cause "429".
Action: slow the checks to every 2 hours.
```

> <font color="red">**🎯 Instructor Note**</font> The action comes from the cause noted, not a guess.

> <font color='green'>**Result**</font> Counts, worst period, cause, action.

### <font color='purple'>Quiz 3</font>

**Question:** Which line belongs in the failure report?

**Options:**
- A) "It mostly works"
- B) "Failed 7 of 96 runs, 6 on Wednesday"
- C) "Someone should look"
- D) "No problems"

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: vague.
- **B)** Correct: counts and the worst day.
- **C)** Wrong: no owner or detail.
- **D)** Wrong: it ignores the failures.

---

## <font color='blue'>Topic 4: Rate Limits, then What to Automate First</font> `35 min`

> <font color='purple'>**What does "429" ask us to do, and which task earns automation first?**</font>

### <font color='green'>Example: the 429 reply</font>

> <font color='purple'>**What should the client do?**</font>

```text
Status: 429 Too Many Requests
Retry-After: 60
```

| Client behaviour | Result |
|:--|:--|
| Retry immediately | Likely 429 again |
| Wait the stated 60 seconds, then retry | Usually accepted |
| Slow the schedule overall | Fewer 429 replies |

> <font color='green'>**Result**</font> A 429 means "slow down and try later".

### <font color='green'>Extending it: rank manual tasks</font>

> <font color='purple'>**Which task do we automate first?**</font>

| Task | Times per week | Error rate | Priority |
|:--|:-:|:-:|:-:|
| Copy status to sheet | 120 | 5% | 1 |
| Write weekly report | 1 | 20% | 3 |
| Email delay alerts | 40 | 10% | 2 |

> <font color="red">**🎯 Instructor Note**</font> Weigh both columns: a frequent, error-prone task wins.

> <font color='green'>**Result**</font> Frequency and error rate justify the order.

### <font color='purple'>Quiz 4</font>

**Question:** Which task do you automate first: 3 times a week at 2% errors, or 100 times a week at 8% errors?

**Options:**
- A) The first
- B) Neither
- C) Both at once
- D) The second

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: low frequency and few errors.
- **B)** Wrong: the second clearly pays back.
- **C)** Wrong: start with the larger gain.
- **D)** Correct: more runs and more errors.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**1. How does the workflow start and recover? (Topic 1 and Topic 2)**</font>

By schedule, webhook or app event, with retries and an alert at the end.

> <font color='purple'>**2. How do we run it responsibly? (Topic 3 and Topic 4)**</font>

Read the log, report failures, obey 429 and choose tasks by frequency and error rate.

### <font color='green'>Outcome</font>

| | Before | After |
|:--|:-:|:-:|
| Wednesday failures | Unnoticed | Reported with a cause |
| On a 429 | Retry at once | Wait, then slow the schedule |
| Next task | Guess | Ranked |

> <font color='green'>**Therefore,**</font> A reliable workflow retries calmly, reports failures and respects limits.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: no. Wait for the stated time, then retry.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Trigger kinds | Schedule, webhook, app event |
| Retries | Few tries, with a wait, then alert |
| Monitoring | Count failed runs by period |
| Rate limit and 429 | Slow down and retry later |
| Prioritising | Frequency and error rate |
| **Practical value** | You can keep an automation running and choose the next one |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
