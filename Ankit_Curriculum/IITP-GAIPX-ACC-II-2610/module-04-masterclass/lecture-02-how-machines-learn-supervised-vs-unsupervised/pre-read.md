# <span style="color:#2F7DDE">How Machines Learn: Supervised vs Unsupervised</span>

---

### <span style="color:#2F7DDE">Mental Map</span>

```mermaid
flowchart LR
    A["<b>Course use case</b><br/>Guessing which cab<br/>bookings get cancelled"]
    B["<b>Real-world example</b><br/>A fruit seller judging<br/>ripe mangoes"]
    C["<b>What you will explore</b><br/>Learning from examples<br/>and testing it"]
    D["<b>The Big Question</b><br/>Did it learn or<br/>only memorise?"]
    A --> C
    B --> C
    C --> D
```

---

### <span style="color:#2F7DDE">What You'll Learn</span>

Have you ever wondered how an app guesses what you will buy next?

By the end of this session, you will be able to:

- <span style="color:#D9660B">**Identify**</span> the clues and the answer in a table.
- <span style="color:#D9660B">**Classify**</span> a problem by how the machine learns.
- <span style="color:#D9660B">**Explain**</span> why a test needs unseen examples.

> <span style="color:#2F7DDE">**Topics:**</span> Features and labels, supervised and unsupervised learning, held-back data

Join the session to learn each of these in detail.

---

### <span style="color:#2F7DDE">Why You Are Learning This Topic</span>

A fruit seller tells ripe mangoes by colour and smell. A new helper learns from ten mangoes with known answers. Then a different box arrives.

A <span style="color:#D9660B">**label**</span> means the known answer attached to an example.

In this course, you will understand what AI systems learn from and how to check them.

> <span style="color:#2F7DDE">**Think about it:**</span> How would you know the helper has learned?

---

### <span style="color:#2F7DDE">Mango Basket Puzzle</span>

Here are four mangoes the helper studied.

| Colour | Smell | Ripe? |
|:----------:|:----------:|:----------:|
| Yellow | Strong | Yes |
| Green | Weak | No |
| Yellow | Strong | Yes |
| Green | Weak | No |

<span style="color:#D9660B">**What the seller wishes for:**</span>

- A rule that works on a new box.
- A fair way to test the helper.
- A way to sort fruit with no answers given.

> <span style="color:#D9660B">**Wonder about this:**</span>
>
> - What would the helper say about a yellow mango with weak smell?
> - Is it fair to test with the same four mangoes?

---

### <span style="color:#2F7DDE">Think It Through</span>

There is no wrong first try. Keep your guesses for the session.

**1. Which columns are clues and which is the answer?**
Hint: Ask which one you want to guess.

**2. Write a rule from the table.**
Hint: Look at the colour column.

**3. How could you group fruit if "Ripe?" were missing?**
Hint: Put similar fruit together.

---

### <span style="color:#2F7DDE">One Question to Carry Into the Session</span>

> <span style="color:#2F7DDE">**What makes a test fair for a learner?**</span>
>
> How would you test the helper?
