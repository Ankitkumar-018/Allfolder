# <span style="color:#2F7DDE">Chain Three Systems into One n8n Pipeline</span>

---

### <span style="color:#2F7DDE">Mental Map</span>

```mermaid
flowchart LR
    A["<b>Course use case</b><br/>Enquiry form to sheet<br/>to email, automatically"]
    B["<b>Real-world example</b><br/>A school office passing<br/>notes between desks"]
    C["<b>What you will explore</b><br/>Mapping, branching<br/>and testing"]
    D["<b>The Big Question</b><br/>How do you trust it<br/>before it goes live?"]
    A --> C
    B --> C
    C --> D
```

---

### <span style="color:#2F7DDE">What You'll Learn</span>

Have you ever copied the same details from one place to another, three times a day?

By the end of this session, you will be able to:

- <span style="color:#D9660B">**Design**</span> a multi-step automation for a manual process.
- <span style="color:#D9660B">**Configure**</span> field mapping between two connected services.
- <span style="color:#D9660B">**Implement**</span> branching with a filter or router node.
- <span style="color:#D9660B">**Test**</span> a workflow on sample data before it goes live.

> <span style="color:#2F7DDE">**Topics:**</span> Form, sheet and email chain, branching on an AI answer, field mapping, end-to-end test

Join the session to learn each of these in detail.

---

### <span style="color:#2F7DDE">Why You Are Learning This Topic</span>

A school office gets a note at one desk. A clerk copies it to a register. Another clerk writes a reply. A note sits unread for two days.

A <span style="color:#D9660B">**workflow**</span> means a chain of steps that runs on its own when an event happens.

In this course, you will chain three tools so no one copies by hand.

> <span style="color:#2F7DDE">**Think about it:**</span> Which step in the office would you hand to a machine first?

---

### <span style="color:#2F7DDE">Office Desk Puzzle</span>

Here are three notes the office received.

| Note | Name | Email | Request |
|:----------:|:----------:|:----------:|:----------:|
| 1 | Anita | anita@mail.test | Fee receipt |
| 2 | Rohan | (blank) | Bus timing |
| 3 | School trust | trust@mail.test | Bulk uniform order |

<span style="color:#D9660B">**What the office wishes for:**</span>

- Every note copied into the register without typing.
- A reply sent to the right person.
- A way to stop a reply when the email is blank.

> <span style="color:#D9660B">**Wonder about this:**</span>
>
> - Which note needs a different reply?
> - What should happen to note 2?

---

### <span style="color:#2F7DDE">Think It Through</span>

There is no wrong first try. Keep your guesses for the session.

**1. Which three places hold the details?**
Hint: Think of the note, the register and the reply.

**2. Which note needs a different path?**
Hint: Look at the Request column.

**3. What would you check before turning the chain on?**
Hint: Try it on three sample notes.

---

### <span style="color:#2F7DDE">One Question to Carry Into the Session</span>

> <span style="color:#2F7DDE">**What could go wrong when a machine copies for you?**</span>
>
> How would you find out before a real note arrives?
