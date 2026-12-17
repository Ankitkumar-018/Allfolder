# <span style="color:#2F7DDE">Recommendation Systems</span>

---

### <span style="color:#2F7DDE">Mental Map</span>

```mermaid
flowchart LR
    A["<b>Course use case</b><br/>Suggesting films a<br/>viewer may enjoy"]
    B["<b>Real-world example</b><br/>A librarian picking<br/>the next book"]
    C["<b>What you will explore</b><br/>Two ways to suggest<br/>and a hard start"]
    D["<b>The Big Question</b><br/>What can you suggest<br/>to a stranger?"]
    A --> C
    B --> C
    C --> D
```

---

### <span style="color:#2F7DDE">What You'll Learn</span>

Have you ever wondered why an app suggests exactly the film you wanted?

By the end of this session, you will be able to:

- <span style="color:#D9660B">**Compare**</span> two recommendation methods by the data each needs.
- <span style="color:#D9660B">**Explain**</span> why a brand-new user or item is hard to suggest.

> <span style="color:#2F7DDE">**Topics:**</span> Content-based and collaborative suggestions, the cold start

Join the session to learn each of these in detail.

---

### <span style="color:#2F7DDE">Why You Are Learning This Topic</span>

A librarian knows Asha loved an adventure book. She hands Asha another adventure book. Then a new reader walks in. The librarian knows nothing about them.

A <span style="color:#D9660B">**recommendation**</span> means a suggestion based on what is known about a person or an item.

In this course, you will understand how apps choose what to show you.

> <span style="color:#2F7DDE">**Think about it:**</span> What could the librarian ask the new reader?

---

### <span style="color:#2F7DDE">Library Shelf Puzzle</span>

Here are ratings out of 5. A dash means not read yet.

| Reader | Adventure 1 | Adventure 2 | Romance 1 |
|:----------:|:----------:|:----------:|:----------:|
| Asha | 5 | - | 1 |
| Binu | 5 | 5 | 1 |
| New reader | - | - | - |

<span style="color:#D9660B">**What the librarian wishes for:**</span>

- A fitting next book for Asha.
- A way to use other readers' tastes.
- Something to offer the new reader.

> <span style="color:#D9660B">**Wonder about this:**</span>
>
> - Which book would you offer Asha, and why?
> - What can you offer the new reader?

---

### <span style="color:#2F7DDE">Think It Through</span>

There is no wrong first try. Keep your guesses for the session.

**1. Which book would you offer Asha?**
Hint: Look at the books she rated high.

**2. Who has tastes close to Asha's?**
Hint: Compare her row with Binu's.

**3. What would you offer the new reader?**
Hint: Think about what is popular.

---

### <span style="color:#2F7DDE">One Question to Carry Into the Session</span>

> <span style="color:#2F7DDE">**What does a system need before it can suggest anything?**</span>
>
> What happens when that data is missing?
