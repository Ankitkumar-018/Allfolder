# <span style="color:#2F7DDE">Discrete vs Continuous: Binomial and Normal</span>

---

### <span style="color:#2F7DDE">Mental Map</span>

```mermaid
flowchart LR
    A["<b>Course use case</b><br/>Estimating how often a<br/>2-second page load is missed"]
    B["<b>Real-world example</b><br/>A student planning the<br/>bus ride to college"]
    C["<b>What you will explore</b><br/>Counting chances and<br/>measuring spread"]
    D["<b>The Big Question</b><br/>How often will a<br/>promise break?"]
    A --> C
    B --> C
    C --> D
```

---

### <span style="color:#2F7DDE">What You'll Learn</span>

Have you ever wondered how early to leave so that you are rarely late?

By the end of this session, you will be able to:

- <span style="color:#D9660B">**Classify**</span> a number as counted or measured.
- <span style="color:#D9660B">**Calculate**</span> the chance of a certain count in a fixed set of tries.
- <span style="color:#D9660B">**Determine**</span> how far a value sits from the usual one.
- <span style="color:#D9660B">**Estimate**</span> the share of values near the middle without a calculator.

> <span style="color:#2F7DDE">**Topics:**</span> Discrete vs continuous, binomial, normal and z-scale, empirical rule

Join the session to learn each of these in detail.

---

### <span style="color:#2F7DDE">Why You Are Learning This Topic</span>

Imran takes a bus to college. The ride takes 40 minutes on average. He leaves exactly 40 minutes before class. He is late far more often than he expected.

A <span style="color:#D9660B">**probability**</span> means a number from 0 to 1 that shows how likely something is.

In this course, you will use probability to say how often a target will be missed.

> <span style="color:#2F7DDE">**Think about it:**</span> Why is leaving by the average ride time a risky plan?

---

### <span style="color:#2F7DDE">College Bus Puzzle</span>

Here are Imran's last five rides.

| Day | Ride time | Seat found |
|:----------:|:----------:|:----------:|
| Monday | 37 minutes | Yes |
| Tuesday | 44 minutes | No |
| Wednesday | 39 minutes | Yes |
| Thursday | 47 minutes | No |
| Friday | 38 minutes | Yes |

<span style="color:#D9660B">**What Imran wishes for:**</span>

- A leaving time that works on most days.
- A way to guess the number of days in a week without a seat.
- A quick check of whether a 50-minute ride is unusual.

> <span style="color:#D9660B">**Wonder about this:**</span>
>
> - Which column holds a count, and which holds a measurement?
> - Would five rides be enough to trust a guess?

---

### <span style="color:#2F7DDE">Think It Through</span>

There is no wrong first try. Keep your guesses for the session.

**1. What is the average of the five ride times?**
Hint: Add them and divide by 5.

**2. Which days did the ride take longer than that average?**
Hint: Compare each ride with your answer.

**3. Can a ride take 40.5 minutes? Can 2.5 days lack a seat?**
Hint: Think about measuring and counting.

---

### <span style="color:#2F7DDE">One Question to Carry Into the Session</span>

> <span style="color:#2F7DDE">**If the average is not enough, what else must we know?**</span>
>
> How would that change the time Imran leaves home?
