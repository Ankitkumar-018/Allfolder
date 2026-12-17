# <span style="color:#2F7DDE">Connect Your App to a Real API and Ship It to a URL</span>

---

### <span style="color:#2F7DDE">Mental Map</span>

```mermaid
flowchart LR
    A["<b>Course use case</b><br/>A trip weather app<br/>with live data"]
    B["<b>Real-world example</b><br/>Ordering at a counter<br/>with a token"]
    C["<b>What you will explore</b><br/>Requests, keys,<br/>tests and a web link"]
    D["<b>The Big Question</b><br/>Is it safe to<br/>share the link?"]
    A --> C
    B --> C
    C --> D
```

---

### <span style="color:#2F7DDE">What You'll Learn</span>

Have you ever shared a link and then wondered what a stranger would see?

By the end of this session, you will be able to:

- <span style="color:#D9660B">**Describe**</span> what happens when a program calls a web API.
- <span style="color:#D9660B">**Configure**</span> a credential so a step can sign in.
- <span style="color:#D9660B">**Validate**</span> a reply against the fields your code needs.
- <span style="color:#D9660B">**Test**</span> an app for broken flows, missing checks and exposed keys.
- <span style="color:#D9660B">**Deploy**</span> an app to a link and confirm a new user can use it.

> <span style="color:#2F7DDE">**Topics:**</span> API calls, stored keys, checking replies, testing, deploying to a shareable URL

Join the session to learn each of these in detail.

---

### <span style="color:#2F7DDE">Why You Are Learning This Topic</span>

At a juice counter you show a token, ask for a drink and get a cup. Without the token, the counter says no. The cup must hold what you ordered.

An <span style="color:#D9660B">**API**</span> means a counter where one program asks another for data.

In this course, you will connect your app to live data and share it safely.

> <span style="color:#2F7DDE">**Think about it:**</span> What happens if you drop your token on the street?

---

### <span style="color:#2F7DDE">Counter Puzzle</span>

Here is one order at the counter and the cup that came back.

| Part | Content |
|:----------:|:----------:|
| Order | City: Goa, 3 days |
| Token | Shown at the counter |
| Cup returned | Date, temperature, rain chance |
| Cup needed by the app | Date, temperature, rain chance, city |

<span style="color:#D9660B">**What the traveller wishes for:**</span>

- Live weather in the app.
- The token kept out of public view.
- A link that a friend can open.

> <span style="color:#D9660B">**Wonder about this:**</span>
>
> - Which field is missing from the cup?
> - Where should the token be kept?

---

### <span style="color:#2F7DDE">Think It Through</span>

There is no wrong first try. Keep your guesses for the session.

**1. Who asks and who answers at the counter?**
Hint: Think of the app and the weather service.

**2. Which field does the app need that the cup lacks?**
Hint: Compare the last two rows.

**3. What should a friend see when opening the link?**
Hint: Think of a first-time visitor.

---

### <span style="color:#2F7DDE">One Question to Carry Into the Session</span>

> <span style="color:#2F7DDE">**What must never be visible in a shared app?**</span>
>
> How would you check for it?
