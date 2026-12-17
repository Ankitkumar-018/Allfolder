# Instructor Reference: Session 14.1 — Data Storytelling: Turning Charts into Business Insights

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Mixed | Tools: Python 3, Pandas, Matplotlib | Prior: Visualising Data II: Seaborn for Relationships and Categories | Next: Exploratory Data Analysis: An End-to-End Practice | Visual load: High

**Goal:** Get students to turn a chart into a clear business insight, avoid misleading or cluttered visuals, and present a finding with a recommendation as a short visual narrative.

**Student profile:** Can build bar, line, scatter, and category charts with Matplotlib and Seaborn, but tends to stop at "here is the chart" without saying what it means or what to do.

**Key outcome:** By the end, every student can take one chart, fix it so it is honest and uncluttered, write an insight sentence with a number in it, and finish with a recommendation and a caveat.

| Block | Minutes |
|---|---|
| Segment 1 — From Chart to Insight | 18 |
| Segment 2 — Chart Selection and Misleading Visuals | 18 |
| Break 1 | 5 |
| Segment 3 — Decluttering: Making the Message Visible | 18 |
| Segment 4 — Structuring a Short Visual Narrative | 18 |
| Break 2 | 5 |
| Segment 5 — Presenting a Finding with a Recommendation | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Paste this at the top of the notebook. The data is a small, hand-typed table of monthly orders and online-order share for four cities. Every student gets identical numbers and charts.

```python
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
monthly = pd.DataFrame({
    "month": months * 4,
    "city": ["Delhi"] * 6 + ["Mumbai"] * 6 + ["Pune"] * 6 + ["Chennai"] * 6,
    "orders": [800, 850, 920, 1000, 1150, 1300,
               1200, 1210, 1190, 1220, 1200, 1230,
               700, 710, 690, 720, 705, 715,
               500, 510, 505, 495, 500, 510],
    "online_share": [22, 25, 29, 34, 40, 46,
                     31, 30, 32, 31, 30, 31,
                     18, 19, 17, 18, 19, 18,
                     12, 11, 12, 13, 12, 12],
})
print(monthly.shape)
print(monthly.head(3))
```

Expected:
```
(24, 4)
  month   city  orders  online_share
0   Jan  Delhi     800            22
1   Feb  Delhi     850            25
2   Mar  Delhi     920            29
```

---

## SEGMENT 1 — From Chart to Insight `(18 min)`

> Instructor note: In 13.2 students learned to choose a chart that fits the question. Name it. Today the question is what the chart tells a manager, not how to draw it.

**Hook-in** `(30 sec)`

"In 13.2 you could draw a chart for any question. Now imagine a manager looks at your chart and asks, 'So what?' Today we make sure you always have the answer."

**Concept** `(4 min)`

Analogy: A doctor does not hand you a blood report and say "here are the numbers". The doctor says, "Your iron is low, so eat more spinach and come back in a month." The numbers are the observation, the diagnosis is the insight, and the advice is the action.

**An insight is a finding that is specific, backed by a number, and tells someone what it means for the business; an observation only describes what the chart shows.**

Why it matters: Managers do not act on charts, they act on conclusions, so a chart without an insight leaves the decision to chance.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Observation: what the chart shows"] --> B["Insight: why it matters, with a number"] --> C["Action: what to do next"]
```

> **Say while pointing:** "Most analysts stop at the first box; the value is in the second box, and the decision is in the third."

**Implementation / Demonstration** `(8 min)`

We start from the data, find the biggest change, and let the code give us the numbers for the insight sentence.

```python
total = monthly.groupby("month", sort=False)["orders"].sum()
print(total.to_dict())

jan_jun = monthly[monthly["month"].isin(["Jan", "Jun"])].pivot_table(
    index="city", columns="month", values="orders")[["Jan", "Jun"]]
jan_jun["change"] = jan_jun["Jun"] - jan_jun["Jan"]
jan_jun["pct"] = (jan_jun["change"] / jan_jun["Jan"] * 100).round(1)
print(jan_jun.sort_values("change", ascending=False))

fig, ax = plt.subplots(figsize=(7, 4))
ax.bar(jan_jun.index, jan_jun["change"], color="#4C78A8")
ax.set_title("Orders added Jan to Jun, by city")
ax.set_ylabel("Extra orders per month")
plt.show()

d = jan_jun.loc["Delhi"]
share = d["change"] / jan_jun["change"].sum() * 100
print(f"Observation: Delhi orders rose from {int(d['Jan'])} to {int(d['Jun'])} a month.")
print(f"Insight: Delhi supplied {share:.0f}% of all new orders this half-year.")
print("Action: Check delivery capacity in Delhi before July.")
```

Expected:
```
{'Jan': 3200, 'Feb': 3280, 'Mar': 3305, 'Apr': 3435, 'May': 3555, 'Jun': 3755}
month       Jan     Jun  change   pct
city                                 
Delhi     800.0  1300.0   500.0  62.5
Mumbai   1200.0  1230.0    30.0   2.5
Pune      700.0   715.0    15.0   2.1
Chennai   500.0   510.0    10.0   2.0
Observation: Delhi orders rose from 800 to 1300 a month.
Insight: Delhi supplied 90% of all new orders this half-year.
Action: Check delivery capacity in Delhi before July.
```

The chart is a vertical bar chart with four bars (Delhi, Mumbai, Pune, Chennai), titled "Orders added Jan to Jun, by city", y-axis "Extra orders per month". The Delhi bar reaches 500 and the other three are barely visible at 30, 15, and 10.

Say: "The observation is true but weak: Delhi went up. The insight carries a number that does the work: 90% of all growth came from one city. That number turns a chart into a decision. Notice that the pivot, the change column, and the share all use Pandas you already know. Storytelling starts with the same groupby and pivot skills."

**Key point**

**Never show a chart without one sentence that has a number in it and says why it matters.**

**Room check** `(30 sec)`

> **Ask:** "Which is the insight: 'Delhi orders went up' or 'Delhi gave 90% of the growth'?"
>
> **Answer:** The second. It has a number and tells the reader where the growth comes from.

**Student try** `(3 min)`

Using `monthly`, find how many percentage points Delhi's `online_share` rose from Jan to Jun, and print one insight sentence that includes that number.

Success: Prints a sentence containing `24` points (22 in Jan, 46 in Jun).

---

## SEGMENT 2 — Chart Selection and Misleading Visuals `(18 min)`

**Hook-in** `(30 sec)`

"A true number can still tell a false story. Let me show you two charts where only the axis or the shape changes, and the message flips."

**Concept** `(4 min)`

Analogy: A shopkeeper holds a 1 kg bag and a 1.025 kg bag and covers the bottom of the scale so only the top 25 grams show. The bags look hugely different, yet they are nearly the same. A truncated axis does exactly this to a bar chart.

**A misleading visual distorts the size of a difference through its design, for example a truncated bar axis, too many pie slices, or the wrong chart type for the question, even when every number is correct.**

Why it matters: Stakeholders trust charts quickly, so a distorted chart can push a wrong decision, and it costs you your credibility.

**Implementation / Demonstration** `(8 min)`

First, the truncated axis. The online rating is 4.15 and the walk-in rating is 4.05. We draw the chart badly, then correctly, and measure how much each one exaggerates the gap.

```python
ratings = pd.Series({"Online": 4.15, "Walk-in": 4.05})
print("true ratio:", round(ratings["Online"] / ratings["Walk-in"], 3))
bottom = 4.0
print("drawn ratio:", round((ratings["Online"] - bottom) / (ratings["Walk-in"] - bottom), 1))

fig, (a, b) = plt.subplots(1, 2, figsize=(9, 4))
a.bar(ratings.index, ratings.values, color="#4C78A8")
a.set_ylim(4.0, 4.2)
a.set_title("BEFORE: axis starts at 4.0")
b.bar(ratings.index, ratings.values, color="#4C78A8")
b.set_ylim(0, 5)
b.set_title("AFTER: axis starts at 0")
for ax in (a, b):
    for i, v in enumerate(ratings.values):
        ax.text(i, v, f"{v}", ha="center", va="bottom")
plt.show()
print("before ylim:", tuple(float(y) for y in a.get_ylim()), "after ylim:", tuple(float(y) for y in b.get_ylim()))
```

Expected:
```
true ratio: 1.025
drawn ratio: 3.0
before ylim: (4.0, 4.2) after ylim: (0.0, 5.0)
```

The BEFORE chart shows two bars where Online looks three times taller than Walk-in. The AFTER chart shows two nearly equal bars on a 0 to 5 axis, with value labels 4.15 and 4.05.

Second, the wrong chart type. Eight pie slices are hard to compare, so we swap the pie for sorted horizontal bars.

```python
cuisine = pd.Series({"North Indian": 31, "South Indian": 22, "Chinese": 14, "Fast Food": 11,
                     "Biryani": 9, "Desserts": 6, "Street Food": 4, "Cafe": 3})
print(cuisine.sum(), cuisine.sort_values(ascending=False).head(3).sum())

fig, (a, b) = plt.subplots(1, 2, figsize=(10, 4))
a.pie(cuisine.values, labels=cuisine.index)
a.set_title("BEFORE: 8-slice pie")
s = cuisine.sort_values()
b.barh(s.index, s.values, color="#4C78A8")
b.set_title("AFTER: sorted bars (% of orders)")
plt.show()
print(len(cuisine), len(b.patches))
print(s.index.tolist()[-3:])
```

Expected:
```
100 67
8 8
['Chinese', 'South Indian', 'North Indian']
```

The BEFORE chart is a pie with eight similar-looking slices, where Biryani, Desserts, Street Food, and Cafe are hard to tell apart. The AFTER chart is a horizontal bar chart sorted so North Indian (31) is the longest bar at the top.

Say: "The drawn ratio is 3.0 but the true ratio is 1.025. That is the lie a truncated axis tells. Bars must start at zero because length is the message. Lines can use a tighter range because the message is the shape. For the pie, sorted bars let the eye compare lengths, and the top three cuisines add up to 67%, which is now easy to see. Quick chart selection rule: comparing categories means bars, change over time means a line, two numbers against each other means a scatter, and parts of a whole with only two or three parts can use a pie."

Also worth knowing: dual y-axes, 3D bars, and cherry-picked date ranges are the other common offenders.

**Key point**

**Bars start at zero, pies have few slices, and the chart type must match the question.**

**Room check** `(30 sec)`

> **Ask:** "A bar chart of two values, 4.15 and 4.05, uses a y-axis from 4.0 to 4.2. What is wrong?"
>
> **Answer:** The bars exaggerate a 2.5% difference into a three-times difference. Start the bar axis at zero.

**Student try** `(3 min)`

Compute the drawn ratio and the true ratio for Chennai (510 orders) against Mumbai (1230 orders) in June if a bar axis starts at 400 instead of 0.

Success: Prints a drawn ratio of `7.5` (Mumbai bar over Chennai bar) against a true ratio of `2.41`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: the opposite problem. The chart is honest, but it has so much on it that nobody can find the message."

---

## SEGMENT 3 — Decluttering: Making the Message Visible `(18 min)`

**Hook-in** `(30 sec)`

"Before the break we stopped charts from lying. Now we stop them from shouting. Four rainbow lines, a legend, a grid, and thick markers hide the one thing we want people to see."

**Concept** `(4 min)`

Analogy: A good road sign has one message in big letters. A sign with ten messages in ten colours makes the driver miss the exit. A cluttered chart is that second sign.

**Decluttering removes every visual element that does not help the message and uses one highlight colour, direct labels, and a title that states the finding, so the eye goes straight to the point.**

Why it matters: Viewers give a chart a few seconds, and everything that is not the message competes with it.

**Implementation / Demonstration** `(8 min)`

We draw the same four lines twice. The left chart is cluttered; the right chart tells one story.

```python
wide = monthly.pivot_table(index="month", columns="city", values="orders").loc[months]
colors = ["red", "green", "blue", "orange"]

fig, (a, b) = plt.subplots(1, 2, figsize=(11, 4))
for c, col in zip(wide.columns, colors):
    a.plot(wide.index, wide[c], color=col, marker="o", linewidth=3, label=c)
a.grid(True)
a.legend()
a.set_title("Orders")
print("BEFORE: lines", len(a.lines), "legend", a.get_legend() is not None,
      "grid", a.xaxis.get_gridlines()[0].get_visible())

grey = "#B0B0B0"
for c in wide.columns:
    if c != "Delhi":
        b.plot(wide.index, wide[c], color=grey, linewidth=1.5)
        b.text(5.1, wide[c].iloc[-1], c, color="#707070", va="center")
b.plot(wide.index, wide["Delhi"], color="#D1495B", linewidth=3)
b.text(5.1, wide["Delhi"].iloc[-1], "Delhi", color="#D1495B", fontweight="bold", va="center")
b.set_title("Delhi added 500 orders a month since January", loc="left")
b.spines[["top", "right"]].set_visible(False)
b.set_ylabel("Orders per month")
plt.show()
print("AFTER: lines", len(b.lines), "legend", b.get_legend() is not None,
      "texts", len(b.texts), "spines shown", sum(s.get_visible() for s in b.spines.values()))
print(wide.loc["Jun"].to_dict())
```

Expected:
```
BEFORE: lines 4 legend True grid True
AFTER: lines 4 legend False texts 4 spines shown 2
{'Chennai': 510.0, 'Delhi': 1300.0, 'Mumbai': 1230.0, 'Pune': 715.0}
```

The left chart has four thick lines in red, green, blue, and orange with circle markers, a grid, a legend, and the vague title "Orders". The right chart has three thin grey lines and one thick red Delhi line climbing from 800 to 1300, city names written at the line ends instead of a legend, no top or right border, and the left-aligned title "Delhi added 500 orders a month since January".

Say: "Both charts hold the same four lines and the same data. On the right we made three changes: grey for the context, one colour for the hero, and labels at the end of each line so the eye does not travel to a legend. The title changed from a topic, 'Orders', to a message, 'Delhi added 500 orders a month'. Titles that state the finding are called action titles. Removing the top and right borders is free decluttering."

**Key point**

**Grey out the context, colour the one thing that matters, label directly, and write the title as the finding.**

**Room check** `(30 sec)`

> **Ask:** "In the AFTER chart, why is Delhi red but the other cities grey?"
>
> **Answer:** Delhi is the message; grey keeps the other cities as context without competing for attention.

**Student try** `(3 min)`

Re-draw the right-hand chart so that Mumbai is the highlighted line instead of Delhi, with a title that states Mumbai's change from Jan to Jun.

Success: Four lines, no legend, four text labels, Mumbai coloured, and a title that says Mumbai added 30 orders a month.

---

## SEGMENT 4 — Structuring a Short Visual Narrative `(18 min)`

**Hook-in** `(30 sec)`

"One clean chart is good. But a stakeholder rarely needs one chart; they need a short story. What is going on, where is it coming from, and why is it happening?"

**Concept** `(4 min)`

Analogy: A good five-minute news report has a headline, a map showing where it happened, and a reason. If it opens with the reason, you do not know what it is about. Three charts in the right order work like that report.

**A visual narrative is a short sequence of two to four charts, ordered as context, then focus, then cause, where each chart title states one claim that leads to the next.**

Why it matters: Order carries meaning, and a stakeholder who follows the steps will agree with the conclusion because they watched it unfold.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["1. Context: orders are up 17%"] --> B["2. Focus: Delhi drives it"] --> C["3. Cause: Delhi online share doubled"]
```

> **Say while pointing:** "Each box is one chart; its title is the claim, and the arrow means the next chart answers the question the previous one raised."

**Implementation / Demonstration** `(8 min)`

We build all three charts in one row and print the numbers behind each title, so each claim can be checked.

```python
wide = monthly.pivot_table(index="month", columns="city", values="orders").loc[months]
total = wide.sum(axis=1)
share = monthly.pivot_table(index="month", columns="city", values="online_share").loc[months]
print(total.tolist())
print(round((total["Jun"] / total["Jan"] - 1) * 100, 1))
print(share["Delhi"].tolist(), share.drop(columns="Delhi").mean(axis=1).round(1).tolist())

fig, axes = plt.subplots(1, 3, figsize=(15, 4))
axes[0].plot(months, total, color="#4C78A8", linewidth=3)
axes[0].set_title("1. Orders are up 17% since January", loc="left")
axes[1].bar(wide.columns, wide.loc["Jun"] - wide.loc["Jan"],
            color=["#B0B0B0", "#D1495B", "#B0B0B0", "#B0B0B0"])
axes[1].set_title("2. Delhi drives the growth", loc="left")
axes[2].plot(months, share["Delhi"], color="#D1495B", linewidth=3)
axes[2].plot(months, share.drop(columns="Delhi").mean(axis=1), color="#B0B0B0", linewidth=2)
axes[2].set_title("3. Delhi's online share doubled", loc="left")
fig.tight_layout()
plt.show()
print(list(wide.columns), (wide.loc["Jun"] - wide.loc["Jan"]).tolist())
```

Expected:
```
[3200.0, 3280.0, 3305.0, 3435.0, 3555.0, 3755.0]
17.3
[22.0, 25.0, 29.0, 34.0, 40.0, 46.0] [20.3, 20.0, 20.3, 20.7, 20.3, 20.3]
['Chennai', 'Delhi', 'Mumbai', 'Pune'] [10.0, 500.0, 30.0, 15.0]
```

The figure has three panels in a row. Panel 1 is a blue line rising from 3200 to 3755. Panel 2 is a bar chart where the Delhi bar is red at 500 and the Chennai, Mumbai, and Pune bars are small and grey. Panel 3 has a red Delhi line rising from 22 to 46 and a flat grey line near 20 for the other cities' average.

Say: "Read only the titles aloud and you hear the whole story: orders are up 17%, Delhi drives it, Delhi's online share doubled. The first chart is the context the manager already cares about. The second narrows to the source. The third offers a possible cause: other cities average about 20% online share all half-year, while Delhi went from 22 to 46. We say 'possible cause' because a chart shows that two things moved together, not that one made the other happen. We come back to that in the caveat."

**Key point**

**A short visual narrative moves from context to focus to cause, and each chart title states the claim.**

**Room check** `(30 sec)`

> **Ask:** "If I swap chart 2 and chart 3, what breaks?"
>
> **Answer:** The reader sees Delhi's online share before they know why Delhi matters, so the story loses its logic.

**Student try** `(3 min)`

Compute Delhi's share of total June orders (1300 out of the June total) as a percentage rounded to one decimal, and write a chart-2 title that includes it.

Success: Prints `34.6` and a title such as "Delhi is 34.6% of June orders".

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the last step. We have the story, now we have to land it with a recommendation, because a story without an ask is just entertainment."

---

## SEGMENT 5 — Presenting a Finding with a Recommendation `(18 min)`

**Hook-in** `(30 sec)`

"Your three charts end on 'Delhi's online share doubled'. The stakeholder's next words will be 'OK, so what should we do?' This segment is about answering that before they ask."

**Concept** `(4 min)`

Analogy: A GPS does not stop at "you are here". It says "turn left in 200 metres". A finding is where you are; a recommendation is the turn.

**A strong finding follows four parts: the finding with a number, the evidence that backs it, a recommendation that is specific and actionable, and a caveat that states what the data cannot tell us.**

Why it matters: Stakeholders trust analysts who say what to do and also say what they are unsure about.

**Implementation / Demonstration** `(8 min)`

We make the final single-chart slide, then build the four-part message from the data so the numbers cannot drift from the chart.

```python
wide = monthly.pivot_table(index="month", columns="city", values="orders").loc[months]
share = monthly.pivot_table(index="month", columns="city", values="online_share").loc[months]
gain = wide.loc["Jun"] - wide.loc["Jan"]
delhi_pct = gain["Delhi"] / gain.sum() * 100

fig, ax = plt.subplots(figsize=(8, 4.5))
ax.plot(months, wide["Delhi"], color="#D1495B", linewidth=3)
ax.annotate("1,300 orders in June", xy=(5, 1300), xytext=(2.6, 1280),
            arrowprops=dict(arrowstyle="->"))
ax.set_title("Delhi is our growth engine: +500 orders a month since January", loc="left")
ax.set_ylabel("Orders per month")
ax.spines[["top", "right"]].set_visible(False)
plt.show()

slide = {
    "Finding": f"Delhi supplied {delhi_pct:.0f}% of new orders since January.",
    "Evidence": f"Orders rose from {int(wide['Delhi']['Jan'])} to {int(wide['Delhi']['Jun'])}; "
                f"online share rose from {int(share['Delhi']['Jan'])}% to {int(share['Delhi']['Jun'])}%.",
    "Recommendation": "Add delivery partners in Delhi before July, and test the same online offers in a Pune pilot.",
    "Caveat": "Six months of data. Mumbai has a high online share but flat orders, so online share alone may not explain the growth.",
}
for k, v in slide.items():
    print(f"{k}: {v}")
print(len(slide))
```

Expected:
```
Finding: Delhi supplied 90% of new orders since January.
Evidence: Orders rose from 800 to 1300; online share rose from 22% to 46%.
Recommendation: Add delivery partners in Delhi before July, and test the same online offers in a Pune pilot.
Caveat: Six months of data. Mumbai has a high online share but flat orders, so online share alone may not explain the growth.
4
```

The chart is a single red line from 800 in Jan to 1300 in Jun, an arrow labelled "1,300 orders in June" pointing at the last point, a left-aligned title that states the finding, and no top or right border.

Say: "Look at how the message is built. The finding has a number. The evidence repeats the same numbers as the chart, because we pulled them from the data. The recommendation is specific: delivery partners, Delhi, before July, and a test in Pune, not 'improve delivery'. The caveat is honest: Mumbai has an online share of about 31% but flat orders, so we cannot claim online share is the sole cause. Saying so makes the rest of the story more believable. If you only have one minute with a stakeholder, say these four lines in this order."

**Key point**

**Finish every analysis with a finding, evidence, a specific recommendation, and an honest caveat.**

**Room check** `(30 sec)`

> **Ask:** "Is 'We should improve delivery' a good recommendation? Why or why not?"
>
> **Answer:** No. It is vague. A good one says who does what, where, and by when, such as "Add delivery partners in Delhi before July".

**Student try** `(3 min)`

Write a `slide` dictionary of your own for Mumbai. Use the numbers (1200 to 1230 orders, online share about 31%) and give a finding, evidence, a specific recommendation, and a caveat. Print it.

Success: Four printed lines, a finding with a number, and a recommendation that names an action and a place.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Truncating a bar chart axis

**Wrong:**
```python
ax.bar(["Online", "Walk-in"], [4.15, 4.05])
ax.set_ylim(4.0, 4.2)
```

**Right:**
```python
ax.bar(["Online", "Walk-in"], [4.15, 4.05])
ax.set_ylim(0, 5)
```

**Why it matters:** A 2.5% gap becomes a three-times gap, and the reader makes a wrong decision from correct numbers.

### Mistake 2: Stopping at the observation

**Wrong:**
```python
print("Delhi orders went up.")
```

**Right:**
```python
print("Delhi supplied 90% of all new orders, so check delivery capacity there before July.")
```

**Why it matters:** An observation leaves the reader asking "so what?", while an insight gives them the decision.

### Mistake 3: Highlighting everything

**Wrong:**
```python
for c in wide.columns:
    ax.plot(wide.index, wide[c], linewidth=3, marker="o")
ax.legend()
```

**Right:**
```python
for c in wide.columns:
    ax.plot(wide.index, wide[c], color="#B0B0B0", linewidth=1.5)
ax.plot(wide.index, wide["Delhi"], color="#D1495B", linewidth=3)
```

**Why it matters:** When everything is bold, nothing stands out.

### Mistake 4: A topic title instead of a message title

**Wrong:**
```python
ax.set_title("Orders by city")
```

**Right:**
```python
ax.set_title("Delhi added 500 orders a month since January", loc="left")
```

**Why it matters:** Viewers read the title first, and a message title tells them what to look for in the chart.

### Mistake 5: Claiming a cause from a chart

**Wrong:**
```python
print("Online share caused Delhi's growth.")
```

**Right:**
```python
print("Delhi's growth went with a rising online share; Mumbai shows the link may not be the whole story.")
```

**Why it matters:** Two lines moving together do not prove cause, and an overclaim damages trust the first time someone checks it.

**Live room check:**

> **Ask:** "A chart shows sales by month with the y-axis starting at 9,000 instead of 0, as a bar chart. The bars look 5 times different, but the values are 10,000 and 9,200. What is the true ratio, and what do you change?"
>
> **Answer:** The true ratio is about 1.09 (10,000 divided by 9,200). Start the bar axis at 0, or switch to a line chart if only the trend matters.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Turn a chart into a clear business insight | An insight has a number and a meaning; observation is what you see, insight is why it matters, action is what to do. |
| Structure a short visual narrative for a stakeholder | Use two to four charts in the order context, focus, cause, and write each title as the claim. |
| Avoid misleading or cluttered visuals | Bars start at zero, pies stay small, the chart type fits the question, and one highlight colour with direct labels removes clutter. |
| Present a finding with a recommendation | Say the finding with a number, the evidence, a specific recommendation, and a caveat. |

Quick fire (2 min, cold-call): "What are the three steps from chart to action? Where must a bar axis start? What is an action title? What four parts finish an analysis?"

**Path forward:**
Exploratory Data Analysis: An End-to-End Practice — You can now present one finding well. Next, you run the whole workflow yourself on a messy dataset: clean it, explore it, aggregate it, visualise it, and summarise it as a short data story using everything from Modules 2 and 3.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Segment 2 lands best when students see the BEFORE chart first and vote on which bar is "about 3 times bigger" before you reveal the drawn ratio.
- Keep colour choices consistent: grey `#B0B0B0` for context, red `#D1495B` for the hero, blue `#4C78A8` for a neutral single series. Mention that colour-blind viewers also read position and labels, so labels matter.
- The story in Segments 1, 4, and 5 is one thread: Delhi is the hero. Refer back to earlier charts so students feel the narrative build.
- In virtual rooms, ask students to share a screenshot of their Segment 3 AFTER chart in chat; it is a quick check of the whole skill.
- Charts were checked with Matplotlib 3.x. Printed numbers are exact; chart descriptions are what you should see on screen.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install numpy pandas matplotlib`
- [ ] The setup block (`monthly` and `months`) pasted at the top of the notebook
- [ ] Screen share ready with the notebook at a large font size
- [ ] One example of a real misleading chart from news or social media, optional

### Timing Contingencies

- Running short: Skip the pie-to-bar example in Segment 2 and the Segment 4 student try.
- Running ahead: Show a dual-axis chart and explain why it is risky, or let students swap in the `online_share` column for the Segment 3 declutter exercise.

### Answer Key

- S1 Room check: the second sentence, since it has a number and a meaning.
- S1 Student try: `d = monthly[(monthly.city == "Delhi") & (monthly.month == "Jun")]["online_share"].iloc[0] - 22`, which gives 24 points, e.g. `print("Delhi's online share rose 24 points, from 22% to 46%.")`.
- S2 Student try: `round((1230 - 400) / (510 - 400), 1)` gives `7.5`; `round(1230 / 510, 2)` gives `2.41`.
- S3 Student try: copy the AFTER code, test `if c != "Mumbai"` for the grey lines, plot Mumbai in colour, and use the title "Mumbai added only 30 orders a month since January". Check: `len(ax.lines) == 4` and `ax.get_legend() is None`.
- S4 Student try: `round(1300 / 3755 * 100, 1)` gives `34.6`.
- S5 Student try: any dictionary with the four keys; for example the finding "Mumbai is flat at about 1,200 orders despite a 31% online share", recommendation "Survey Mumbai customers about delivery times before July".
- S6 live room check: 10,000 / 9,200 = 1.087, so about 1.09.

### Recap Quiz (10 questions)

1. What are the three steps from chart to action? Answer: observation, insight, action.
2. Which is an insight: "Orders rose" or "Delhi gave 90% of new orders"? Answer: the second.
3. Where must the y-axis of a bar chart start? Answer: at zero.
4. A bar axis starts at 4.0 for values 4.15 and 4.05. The true ratio is 1.025. What is the drawn ratio? Answer: 3.0.
5. Name two other design choices that mislead. Answer: for example dual y-axes, 3D bars, too many pie slices, or a cherry-picked date range.
6. Which chart type fits change over time? Answer: a line chart.
7. What does an action title do? Answer: it states the finding instead of the topic.
8. In a decluttered line chart, how do you show the main series? Answer: one strong colour, with other series in grey and direct labels.
9. What order should a three-chart narrative follow? Answer: context, focus, cause.
10. What four parts finish an analysis? Answer: finding, evidence, recommendation, caveat.

### Glossary

- **Insight:** A finding with a number that says why something matters.
- **Observation:** A plain description of what a chart shows.
- **Truncated axis:** A y-axis that does not start at zero, which exaggerates bar differences.
- **Declutter:** Removing visual elements that do not support the message.
- **Action title:** A chart title that states the finding.
- **Visual narrative:** A short, ordered sequence of charts that tells one story.
- **Recommendation:** A specific action with a place, a person, or a deadline.
- **Caveat:** A limit on what the data can claim.
