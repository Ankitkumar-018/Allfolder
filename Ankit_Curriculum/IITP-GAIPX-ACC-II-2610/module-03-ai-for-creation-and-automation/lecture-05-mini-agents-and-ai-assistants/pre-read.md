# <span style="color:#2F7DDE">Mini-Agents and AI Assistants</span>

---

### <span style="color:#2F7DDE">Mental Map</span>

```mermaid
flowchart LR
    A["<b>Course use case</b><br/>Sorting delivery<br/>complaints"]
    B["<b>Real-world example</b><br/>A helper booking<br/>a family's train tickets"]
    C["<b>What you will explore</b><br/>Letting AI take<br/>steps with limits"]
    D["<b>The Big Question</b><br/>When must it<br/>ask me first?"]
    A --> C
    B --> C
    C --> D
```

---

### <span style="color:#2F7DDE">What You'll Learn</span>

Have you ever wondered whether you would let a helper spend your money?

By the end of this session, you will be able to:

- <span style="color:#D9660B">**Compare**</span> fixed steps with a system that picks its next step.
- <span style="color:#D9660B">**Build**</span> a step where a model reads earlier data.
- <span style="color:#D9660B">**Configure**</span> a reply with named fields.
- <span style="color:#D9660B">**Write**</span> standing rules for an assistant.
- <span style="color:#D9660B">**Justify**</span> when a person must approve an action.

> <span style="color:#2F7DDE">**Topics:**</span> Agents and chains, Dify workflow, structured fields, system prompts, human approval

Join the session to learn each of these in detail.

---

### <span style="color:#2F7DDE">Why You Are Learning This Topic</span>

Farah asks a cousin to book train tickets. He may check timings freely. He books the wrong date without asking. Cancelling costs money.

An <span style="color:#D9660B">**agent**</span> means a system that chooses its own next step towards a goal.

In this course, you will build small assistants and decide what they may do alone.

> <span style="color:#2F7DDE">**Think about it:**</span> Which of the cousin's steps needed Farah's yes?

---

### <span style="color:#2F7DDE">Ticket Booking Puzzle</span>

Here are the cousin's possible actions.

| Action | Can it be undone? |
|:----------:|:----------:|
| Search trains | Nothing to undo |
| Shortlist two trains | Yes |
| Pay for tickets | Only with a fee |
| Send tickets to family | No |

<span style="color:#D9660B">**What Farah wishes for:**</span>

- Fast searching without questions.
- A question before any payment.
- A short, clear note of what was chosen.

> <span style="color:#D9660B">**Wonder about this:**</span>
>
> - Which actions could run without her?
> - What rule would you give the cousin first?

---

### <span style="color:#2F7DDE">Think It Through</span>

There is no wrong first try. Keep your guesses for the session.

**1. Which actions need approval?**
Hint: Read the second column.

**2. Write one rule the helper must never break.**
Hint: Start with the word "Never".

**3. Which three facts should the note contain?**
Hint: Think about what Farah must check.

---

### <span style="color:#2F7DDE">One Question to Carry Into the Session</span>

> <span style="color:#2F7DDE">**Which mistakes can you take back?**</span>
>
> How should that change what a machine may do?

---

### <span style="color:#2F7DDE">Set Up Before the Session</span>

- Create a free account at https://dify.ai
