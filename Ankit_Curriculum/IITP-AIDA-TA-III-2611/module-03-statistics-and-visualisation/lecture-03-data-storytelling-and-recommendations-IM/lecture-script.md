# <font color='#1d4ed8'>Lecture Script: Data Storytelling and Recommendations</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Arrange the page and add words | Design a dashboard layout that places the headline metric above supporting detail<br>Construct a narrative layer for a dashboard with headline, context and recommended action | 30 |
| 2 | Walk a reader through views | Build a sequenced set of views that walks a reader from question to recommendation | 25 |
| 3 | Turn findings into advice | Construct an insight statement pairing an observation with its business implication<br>Construct an analytical memo using a context, insight and recommendation structure | 35 |
| 4 | Check before publishing | Validate dashboard totals against the source data before publishing | 20 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: give writing time in Topic 3. Do not let layout styling take over Topic 1.

---

## <font color='blue'>Scenario</font>

Last session you built a cancellation dashboard for an Oyo-style booking app, from **130 bookings** of January to March 2026.

| What the head of operations gets | What they need |
|:--|:--|
| A trend, a city bar and a KPI tile | To know what happened, why it matters and what to do |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting. All data is invented for teaching. The file is `data/hotel_bookings.csv`.

---

## <font color='blue'>Problem Statement</font>

The head of operations opens the dashboard for two minutes before a meeting. They see colourful charts, ask "So what?" and move on. March cancellations stay unaddressed.

> <font color='purple'>**How do we turn a correct dashboard into a message that leads to a decision?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "What should a reader see first: a headline number, a detail table or a filter?" Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Topic | Tools | In one line |
|:-:|:--|:--|
| 1 | Dashboard canvas, text objects | Put the message where the eye starts |
| 2 | Tableau **Story** and story points | Show views in a set order |
| 3 | Insight sentence, one-page memo | Say what it means and what to do |
| 4 | Source file, a spreadsheet | Confirm the numbers |

---

## <font color='blue'>How: Walking Through the Message to Operations</font>

```mermaid
flowchart LR
    A["Topic 1<br>Layout and words"] --> B["Topic 2<br>Story points"]
    B --> C["Topic 3<br>Insight and memo"]
    C --> D["Topic 4<br>Check totals"]
    D --> E["Closing<br>Publish"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Layout and Narrative Layer</font> `30 min`

> <font color='purple'>**The reader has two minutes. Where should their eyes go first?**</font>

### <font color='green'>Example: headline above detail</font>

> <font color='purple'>**How do we arrange the page?**</font>

| Row on the canvas | Content | Question it answers |
|:--|:--|:--|
| Top | Headline and KPI tile (March 18.0%, target 10% or lower) | Is there a problem? |
| Middle | Monthly trend | Since when? |
| Bottom | City and channel bars | Where should we look? |

#### <font color='#c2410c'>Logic Explanation</font>

- Readers of English usually start at the **top left**. Put the most important number there.
- Detail sits below, for a reader who wants more.
- Keep one accent colour for the problem. Use grey for the rest.

> <font color='green'>**Result**</font> A reader can see the problem without touching a filter.

### <font color='green'>Extending it: the narrative layer</font>

> <font color='purple'>**What words should sit beside the charts?**</font>

A **narrative layer** is the text that tells the reader what the charts mean. Add it with **Text** objects.

| Part | Text for this dashboard |
|:--|:--|
| **Headline** | March cancellations reached 18.0%, against a target of 10% or lower |
| **Context** | The rate was 7.5% in January and 12.5% in February (130 bookings in total) |
| **Recommended action** | Record a reason for every cancellation for four weeks, starting with Website and Partner |

> <font color="red">**🎯 Instructor Note**</font> Ask learners to improve the headline "Cancellation Analysis". A good answer states the finding with a number.

> <font color='#b45309'>**Common mistake**</font> A headline that names the topic. "Cancellations" is a label. "March cancellations reached 18%" is a message.

### <font color='purple'>Quiz 1</font>

**Question:** Which belongs at the top of this dashboard?

**Options:**
- A) A table of all 130 bookings
- B) The March rate against its target, with a one-line headline
- C) A colour legend for cities
- D) The name of the CSV file

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: it is detail, and the reader cannot scan it quickly.
- **B)** Correct: it answers first whether there is a problem.
- **C)** Wrong: a legend supports a chart and is not the message.
- **D)** Wrong: a source note belongs near the bottom.

---

## <font color='blue'>Topic 2: A Sequence with Story Points</font> `25 min`

> <font color='purple'>**One page shows everything at once. How do we lead a reader one idea at a time?**</font>

In Tableau, a **Story** is a set of **story points**. Each point holds one sheet or dashboard with a caption.

### <font color='green'>Example: build the story</font>

> <font color='purple'>**How do we move from question to recommendation?**</font>

1. Click the **New Story** tab.
2. Drag the KPI sheet onto the first point. Write its caption.
3. Add a blank point and drag the trend sheet onto it.
4. Add points for the channel bar and the recommendation.

| Point | View | Caption |
|:-:|:--|:--|
| 1 | KPI tile | Are we inside the 10% limit? No: March is 18.0% |
| 2 | Monthly trend | The rate rose from 7.5% to 12.5% to 18.0% |
| 3 | Channel bar | Over three months, Partner has the highest rate: 18.8% |
| 4 | Text | Collect cancellation reasons for four weeks, then decide |

<p align="center"><img src="images/01_trend.png" alt="Line chart of cancellation rate rising from 7.5 percent in January to 18.0 percent in March, above a 10 percent target" width="900"></p>

#### <font color='#c2410c'>Logic Explanation</font>

- The order follows the reader's questions: problem, trend, place, action.
- Each point carries **one idea**. A caption states it as a sentence.

> <font color='green'>**Result**</font> A reader can click through the argument without a presenter.

### <font color='green'>Extending it: do not hide what weakens the story</font>

> <font color='purple'>**Is Partner also the highest in March?**</font>

<p align="center"><img src="images/02_channel_rate.png" alt="Cancellation rate by channel for the three months: App 12.1 percent, Website 10.0, Partner 18.8" width="900"></p>

| Channel | All three months | March only |
|:--|:-:|:-:|
| App | 12.1% (7 of 58) | 12.5% (3 of 24) |
| Website | 10.0% (4 of 40) | 25.0% (4 of 16) |
| Partner | 18.8% (6 of 32) | 20.0% (2 of 10) |

> <font color="red">**🎯 Instructor Note**</font> Ask, "Should the story blame Partner for March?" Expected: no. Website is higher in March, and the counts are tiny.

> <font color='green'>**Result**</font> The story must say that Partner leads overall, while Website leads in March.

### <font color='purple'>Quiz 2</font>

**Question:** Which order best walks a reader from question to recommendation?

**Options:**
- A) Recommendation, data file, problem, trend
- B) Channel bar, title page, filters, KPI
- C) Trend, then the same trend in another colour
- D) Problem against target, trend, where to look, recommended action

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: the reader gets advice before knowing the problem.
- **B)** Wrong: it starts with detail and never reaches an action.
- **C)** Wrong: it repeats one idea.
- **D)** Correct: each point answers the reader's next question.

---

## <font color='blue'>Topic 3: Insight Statements and the Memo</font> `35 min`

> <font color='purple'>**"The line goes up." Why would a manager care?**</font>

### <font color='green'>Example: from observation to insight</font>

> <font color='purple'>**What makes a sentence an insight?**</font>

An **insight statement** pairs what we saw with what it means for the business.

| | Sentence |
|:--|:--|
| **Observation** | Cancellations rose from 7.5% in January to 18.0% in March |
| **Implication** | Cancelled March bookings were worth ₹49,200 that the app may not collect |
| **Insight** | Cancellations rose to 18.0% in March, putting ₹49,200 of booked value at risk |

#### <font color='#c2410c'>Logic Explanation</font>

- ₹49,200 is the booked value of the cancelled March bookings.
- It is not the same as lost profit. Fees or rebookings may recover some of it.
- Say "may" where the data cannot prove the effect.

> <font color='green'>**Result**</font> The insight gives the reader a reason to act.

### <font color='green'>Extending it: a context, insight and recommendation memo</font>

> <font color='purple'>**How do we put it on half a page?**</font>

> **To:** Head of operations
>
> **Context:** We reviewed 130 bookings from January to March 2026. Our target is a monthly cancellation rate of 10% or lower.
>
> **Insight:** The rate rose from 7.5% to 18.0%. Cancelled March bookings were worth ₹49,200. Partner has the highest three-month rate (18.8%), while Website was highest in March (25.0%). These counts are small.
>
> **Recommendation:** The support lead records a reason for every cancellation for four weeks. We then review Website and Partner reasons together and choose a fix.

> <font color="red">**🎯 Instructor Note**</font> Give 8 minutes to write a memo, then swap. A partner checks: owner, action, time and evidence.

> <font color='#b45309'>**Common mistake**</font> "Improve cancellations." It names no owner, action or time.

### <font color='purple'>Quiz 3</font>

**Question:** Which is an insight statement?

**Options:**
- A) The chart has three points
- B) March had 50 bookings
- C) March cancellations hit 18.0%, putting ₹49,200 of booked value at risk
- D) Please look at the dashboard

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: it describes the chart, not the business.
- **B)** Wrong: it is an observation with no implication.
- **C)** Correct: it joins an observation with its effect.
- **D)** Wrong: it is a request with no finding.

---

## <font color='blue'>Topic 4: Check Totals Against the Source</font> `20 min`

> <font color='purple'>**The memo quotes numbers. What if the dashboard is wrong?**</font>

### <font color='green'>Example: reconcile three totals</font>

> <font color='purple'>**Do the dashboard and the file agree?**</font>

Open the CSV in a spreadsheet. With `amount_rs` in column F and `cancelled` in column G:

| Check | Spreadsheet formula | Source | Dashboard must show |
|:--|:--|:-:|:-:|
| Bookings | `=COUNT(A2:A131)` | 130 | 130 |
| Cancelled | `=SUM(G2:G131)` | 17 | 17 |
| Kept revenue | `=SUMIF(G2:G131, 0, F2:F131)` | ₹515,400 | ₹515,400 |

> <font color="red">**🎯 Instructor Note**</font> Learners run all three formulas and post their results in chat.

#### <font color='#c2410c'>Logic Explanation</font>

- Compare the **source** with the **screen**, using the same definition.
- Check a count, a flag total and a money total.
- Do this with all filters cleared, then test one filter.

> <font color='green'>**Result**</font> Publish only after the three totals match.

### <font color='green'>Extending it: find the cause of a mismatch</font>

> <font color='purple'>**The screen says ₹208,800 of revenue. What happened?**</font>

> <font color="red">**🎯 Instructor Note**</font> Expected: a Goa filter was left on. ₹208,800 is Goa's kept revenue.

| Screen value | Likely cause |
|:--|:--|
| ₹208,800 | A filter on Goa is still active |
| ₹611,700 | Cancelled bookings are included |
| 46 bookings | The same Goa filter |

> <font color='#b45309'>**Common mistake**</font> Typing the source figure into a text box to "fix" the screen. Fix the filter or the calculation.

### <font color='purple'>Quiz 4</font>

**Question:** The source total of kept revenue is ₹515,400, but the dashboard shows ₹611,700. What is the most likely cause?

**Options:**
- A) The calculation includes cancelled bookings
- B) A city filter hides rows
- C) The chart uses a bar instead of a line
- D) The title is too long

**Correct Answer:** A

**Explanation:**
- **A)** Correct: ₹515,400 plus ₹96,300 of cancelled value is ₹611,700.
- **B)** Wrong: hiding rows would lower the total.
- **C)** Wrong: chart type does not change a sum.
- **D)** Wrong: text has no effect on totals.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

Return to the two-minute reader.

> <font color='purple'>**1. What do they see first? (Topic 1)**</font>

A headline and the March rate against its target.

> <font color='purple'>**2. How do they follow the argument? (Topic 2 and Topic 3)**</font>

Four story points, then a memo with a named owner and a four-week action.

> <font color='purple'>**3. Can they trust it? (Topic 4)**</font>

Yes, after the count, the cancellations and the revenue match the source.

### <font color='green'>Outcome</font>

| | Charts only | Story with memo |
|:--|:-:|:-:|
| States the problem | No | Yes |
| Names an action and owner | No | Yes |
| Totals checked | Unknown | Yes |

> <font color='green'>**Therefore,**</font> lead with the message, support it in order, state the limits and check the numbers before publishing.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: the headline number comes first.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Layout | Headline metric above detail |
| Narrative layer | Headline, context and action |
| Sequenced views | One idea per story point |
| Insight statement | Observation plus implication |
| Memo | Context, insight, recommendation |
| Validate totals | Match the screen to the source before publishing |
| **Practical value** | Your analysis is more likely to lead to a decision |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
