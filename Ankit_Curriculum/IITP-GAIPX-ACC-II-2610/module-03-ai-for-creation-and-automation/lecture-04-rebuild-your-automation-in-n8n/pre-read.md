# <span style="color:#2F7DDE">Rebuild Your Automation in n8n</span>

---

### <span style="color:#2F7DDE">Mental Map</span>

```mermaid
flowchart LR
    A["<b>Course use case</b><br/>Rebuilding a booking<br/>email in a second tool"]
    B["<b>Real-world example</b><br/>A tuition teacher sending<br/>class reminders"]
    C["<b>What you will explore</b><br/>Connecting steps and<br/>checking each run"]
    D["<b>The Big Question</b><br/>Why did this<br/>run fail?"]
    A --> C
    B --> C
    C --> D
```

---

### <span style="color:#2F7DDE">What You'll Learn</span>

Have you ever received a message that began "Dear ," with no name?

By the end of this session, you will be able to:

- <span style="color:#D9660B">**Build**</span> the same flow in a second tool.
- <span style="color:#D9660B">**Configure**</span> which value lands in which box.
- <span style="color:#D9660B">**Test**</span> a flow with made-up rows before it goes live.
- <span style="color:#D9660B">**Debug**</span> a failed run by reading its record.

> <span style="color:#2F7DDE">**Topics:**</span> n8n canvas, nodes, field mapping, executions, run logs

Join the session to learn each of these in detail.

---

### <span style="color:#2F7DDE">Why You Are Learning This Topic</span>

Neha teaches evening classes. Her reminder flow sends a message from a sheet. One day she renames a column. The next reminder reaches parents without the child's name.

A <span style="color:#D9660B">**run log**</span> means a record of what each step received and did.

In this course, you will test and repair flows that work with real messages.

> <span style="color:#2F7DDE">**Think about it:**</span> Why would a new column name break the message?

---

### <span style="color:#2F7DDE">Class Reminder Puzzle</span>

Here are three rows from Neha's sheet.

| Child | Parent email | Class time |
|:----------:|:----------:|:----------:|
| Aman | parent1@example.com | 5 pm |
| Bela | (empty) | 6 pm |
| (empty) | parent3@example.com | 7 pm |

<span style="color:#D9660B">**What Neha wishes for:**</span>

- No message with a missing name.
- A warning when an address is absent.
- A way to see why a message failed.

> <span style="color:#D9660B">**Wonder about this:**</span>
>
> - Which row should send nothing?
> - Would you test on real parents or on yourself?

---

### <span style="color:#2F7DDE">Think It Through</span>

There is no wrong first try. Keep your guesses for the session.

**1. Which rows have all three values?**
Hint: Check each row for an empty cell.

**2. What rule would stop a bad message?**
Hint: Start the rule with "Send only when".

**3. Where would you look after a failed send?**
Hint: Think about what the tool records.

---

### <span style="color:#2F7DDE">One Question to Carry Into the Session</span>

> <span style="color:#2F7DDE">**What would prove a flow is safe to switch on?**</span>
>
> Which test row would you add for Neha?

---

### <span style="color:#2F7DDE">Set Up Before the Session</span>

- Start a free trial at https://n8n.io
- Keep your test form and its Google Sheet from the last session.
