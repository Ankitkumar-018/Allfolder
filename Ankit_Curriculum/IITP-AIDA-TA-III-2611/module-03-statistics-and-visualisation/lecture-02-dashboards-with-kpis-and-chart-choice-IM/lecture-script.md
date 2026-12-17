# <font color='#1d4ed8'>Lecture Script: Dashboards with KPIs and Chart Choice</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Pick the right chart | Select a chart type for a stated question, justifying by the comparison asked for and each variable's measurement type | 25 |
| 2 | Filter a view | Configure a filter on a view and set whether it applies to one worksheet or all | 20 |
| 3 | Put views on one canvas | Build a dashboard combining multiple views on a single canvas at a fixed size<br>Configure a dashboard action so selecting a mark filters the other views | 35 |
| 4 | Show progress against a target | Write a KPI target stating the metric, a number and a date<br>Build a KPI tile that shows a headline number against a target or prior period | 30 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: keep chart choice brisk with chat answers. Give the dashboard and KPI tile the most hands-on time.

---

## <font color='blue'>Scenario</font>

Monday, 9 a.m. An Oyo-style hotel booking app's city manager opens a file of **130 bookings** from January to March 2026.

> "Cancellations feel higher. Are they? Where? And are we inside our limit?"

The file `data/hotel_bookings.csv` has `booking_id`, `booking_date`, `city`, `channel`, `nights`, `amount_rs` and `cancelled` (1 means cancelled, 0 means kept).

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting. All data is invented for teaching. Use Tableau Public.

---

## <font color='blue'>Problem Statement</font>

An analyst sends the manager five separate charts by email. One is a pie of monthly rates, one covers only Goa, and none shows a target. The manager cannot tell whether March is a problem and takes no action.

> <font color='purple'>**How do we build one screen that shows whether cancellations need action, and where to look?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "Which chart shows a change over months best: pie, line or table?" Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

In the last session you connected a CSV, built a bar view and changed an aggregation. This time we combine views.

| Topic | Tools | In one line |
|:-:|:--|:--|
| 1 | Marks type, Show Me | Match the chart to the question |
| 2 | Filters shelf | Keep only the rows you need |
| 3 | Dashboard canvas, actions | Combine views and link them |
| 4 | Calculated fields, text marks | Show a number against a target |

> <font color="red">**🎯 Instructor Note**</font> Menu wording can differ between Tableau versions. Anything published to Tableau Public is visible to everyone.

---

## <font color='blue'>How: Walking Through the Manager's Screen</font>

```mermaid
flowchart LR
    A["Topic 1<br>Choose charts"] --> B["Topic 2<br>Filter"]
    B --> C["Topic 3<br>Dashboard and action"]
    C --> D["Topic 4<br>KPI tile"]
    D --> E["Closing<br>Answer the manager"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Choose a Chart Type</font> `25 min`

> <font color='purple'>**The manager asked three questions. Does one chart type suit all of them?**</font>

### <font color='green'>Example: is the cancellation rate rising?</font>

> <font color='purple'>**What do we compare, and what type is each variable?**</font>

The question compares **time periods**. `booking_date` is a date (interval scale). The cancellation rate is a ratio measure. A change over time suits a **line**.

Create a calculated field named `Cancel Rate`:

```
SUM([cancelled]) / COUNT([booking_id])
```

1. Drag `booking_date` to **Columns** and choose Month with year.
2. Drag `Cancel Rate` to **Rows**.
3. Set the Marks type to **Line** and format the values as a percentage.

<p align="center"><img src="images/01_trend.png" alt="Line chart of cancellation rate: January 7.5 percent, February 12.5, March 18.0, with a target line at 10 percent" width="900"></p>

#### <font color='#c2410c'>Logic Explanation</font>

- `cancelled` is 1 or 0, so its sum counts cancelled bookings.
- January is $3/40 = 7.5\%$, February $5/40 = 12.5\%$ and March $9/50 = 18.0\%$.
- The chart is drawn from the same file. Tableau's styling will differ.

> <font color='green'>**Result**</font> The rate rose in each month shown.

### <font color='green'>Extending it: match other questions to charts</font>

> <font color='purple'>**What changes when the question changes?**</font>

> <font color="red">**🎯 Instructor Note**</font> Cover the last two columns and ask learners to choose first.

| Question | Variables | Chart | Reason |
|:--|:--|:--|:--|
| Which city earns the most from kept bookings? | Nominal city, ratio money | **Sorted bar** | Compares groups by length |
| Is the rate rising? | Date, ratio rate | **Line** | Shows change in order |
| Do longer stays pay more? | Ratio nights, ratio amount | **Scatter plot** | Shows how two numbers move together |
| How are booking amounts spread? | Ratio amount | **Histogram** | Shows counts in value ranges |
| What are the exact figures by city and month? | Two dimensions, one measure | **Table** | Readers look up values |

<p align="center"><img src="images/02_city_revenue.png" alt="Bar chart of revenue from kept bookings: Goa 208,800 rupees, Jaipur 201,600, Mysuru 105,000" width="900"></p>

> <font color='#b45309'>**Common mistake**</font> Using a pie for change over time. Slices have no order of time, and their sizes are hard to compare.

### <font color='purple'>Quiz 1</font>

**Question:** A manager asks, "Which booking channel has the most cancellations?" Which chart fits best?

**Options:**
- A) A line chart with channel on the horizontal axis
- B) A sorted bar chart of cancellations by channel
- C) A histogram of booking amounts
- D) A scatter plot of nights against amount

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: a line suggests an order between channels, which is not there.
- **B)** Correct: it compares a count across nominal groups.
- **C)** Wrong: it shows the spread of amounts, not channels.
- **D)** Wrong: it compares two numbers, not channels.

---

## <font color='blue'>Topic 2: Filters and Where They Apply</font> `20 min`

> <font color='purple'>**March looks high. How do we look at only some of the bookings?**</font>

### <font color='green'>Example: filter one view to Goa</font>

> <font color='purple'>**What is the rate trend in Goa alone?**</font>

1. On the trend sheet, drag `city` to the **Filters** shelf.
2. Tick **Goa** only and choose OK.
3. Right-click the filter and choose **Show Filter** so a reader can change it.

#### <font color='#c2410c'>Logic Explanation</font>

- A **filter** keeps the rows that match and hides the rest. It does not delete data.
- Goa has 46 of the 130 bookings, and 8 of them were cancelled, so its overall rate is 17.4%.
- A filtered view needs a clear label, or readers think it shows everything.

> <font color='green'>**Result**</font> The same view now answers a question about one city.

### <font color='green'>Extending it: one worksheet or all</font>

> <font color='purple'>**Should the city choice change only this chart?**</font>

Right-click the filter and open **Apply to Worksheets**.

| Setting | What it affects | Use it when |
|:--|:--|:--|
| **Only This Worksheet** | The current view | One chart needs a special cut |
| **Selected Worksheets** | The views you tick | Some charts share the choice |
| **All Using This Data Source** | Every view built on this data | One choice should control the page |

> <font color="red">**🎯 Instructor Note**</font> Ask what goes wrong if the city filter hits only one of two charts. Expected: the charts describe different bookings.

> <font color='#b45309'>**Common mistake**</font> A total card that ignores the filter beside a chart that follows it. Set the scope on purpose.

### <font color='purple'>Quiz 2</font>

**Question:** A dashboard has a trend and a city bar from one data source. The manager wants a channel choice to change both. What do you set?

**Options:**
- A) Only This Worksheet on the trend
- B) A second data source for the bar
- C) Apply the channel filter to all worksheets using this data source
- D) Delete the other channels from the CSV

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: the bar would not change.
- **B)** Wrong: a second source makes the link harder.
- **C)** Correct: both views then follow one choice.
- **D)** Wrong: deleting data loses it for every other question.

---

## <font color='blue'>Topic 3: Build the Dashboard and Link It</font> `35 min`

> <font color='purple'>**We have a trend and a city bar. How do they work as one screen?**</font>

A **dashboard** is a single canvas that holds several views.

### <font color='green'>Example: a fixed-size canvas</font>

> <font color='purple'>**How do we stop the layout from shifting on another screen?**</font>

1. Click the **New Dashboard** tab.
2. Under **Size**, choose **Fixed size** and set 1200 by 800 pixels.
3. Drag the trend sheet onto the canvas.
4. Drag the city revenue sheet below it.
5. Add a title: "Hotel bookings, January to March 2026".

#### <font color='#c2410c'>Logic Explanation</font>

- A **fixed size** keeps every item where you placed it.
- Its cost is that a small screen may need scrolling.
- Put the most important view at the top left, where reading usually starts.

> <font color='green'>**Result**</font> Two views now sit on one page of a known size.

### <font color='green'>Extending it: click a city to filter the trend</font>

> <font color='purple'>**Can the reader ask "Where?" by clicking?**</font>

1. Open the **Dashboard** menu and choose **Actions**.
2. Choose **Add Action**, then **Filter**.
3. Source sheet: city revenue. Target sheet: trend.
4. Run the action on **Select**.
5. For "Clearing the selection will", choose **Show all values**.

**Predict before running: What will happen?** What does the trend show after you click Mysuru?

> <font color="red">**🎯 Instructor Note**</font> Expected: only Mysuru bookings. Clicking empty space brings back all 130.

#### <font color='#c2410c'>Logic Explanation</font>

- A **dashboard action** passes the selected mark's value to another view.
- A filter on the shelf is set in advance. An action filter follows the reader's click.
- With few bookings, a city's monthly rate can swing widely from one cancellation.

> <font color='green'>**Result**</font> One click now narrows the trend to the chosen city.

> <font color='#b45309'>**Common mistake**</font> Choosing the same sheet as source and target. The clicked chart then filters itself.

### <font color='purple'>Quiz 3</font>

**Question:** A reader clicks the Jaipur bar, but the trend does not change. What should you check first?

**Options:**
- A) The action's source sheet, target sheet and run option
- B) The colour of the Jaipur bar
- C) The font of the dashboard title
- D) The number of columns in the CSV

**Correct Answer:** A

**Explanation:**
- **A)** Correct: these settings decide which click filters which view.
- **B)** Wrong: colour does not control filtering.
- **C)** Wrong: a font has no effect on data.
- **D)** Wrong: the views already load, so the file is read.

---

## <font color='blue'>Topic 4: KPI Targets and Tiles</font> `30 min`

> <font color='purple'>**The rate is rising. Is 18% bad enough to act on?**</font>

Earlier you wrote metrics and KPIs for a ride service. A **KPI** is a measure tied to a goal.

### <font color='green'>Example: write the target</font>

> <font color='purple'>**What exactly do we want, and by when?**</font>

| Part | Value |
|:--|:--|
| **Metric** | Cancellation rate: cancelled bookings ÷ all bookings in the month |
| **Number** | At most 10% |
| **Date** | By the month of June 2026 |

> "Bring the monthly cancellation rate to 10% or lower by June 2026."

#### <font color='#c2410c'>Logic Explanation</font>

- A target without a **metric definition** can be argued about later.
- Without a **number**, nobody can say whether it was met.
- Without a **date**, it can wait forever.
- Here, lower is better. Say so on the tile.

> <font color='green'>**Result**</font> The target now has a metric, a number and a date.

### <font color='green'>Extending it: build the KPI tile</font>

> <font color='purple'>**How does March compare with the target and with February?**</font>

Create a calculated field named `March Rate`:

```
SUM(IF MONTH([booking_date]) = 3 THEN [cancelled] END)
/ SUM(IF MONTH([booking_date]) = 3 THEN 1 END)
```

1. Open a new sheet and drag `March Rate` to **Text** on the Marks card.
2. Format it as a percentage with one decimal place.
3. Edit the text to add the target and February's rate.
4. Add the sheet to the top of the dashboard.

```
March 2026 cancellation rate
18.0%
Target: 10% or lower  |  8.0 points above
February: 12.5%  |  up 5.5 points
```

> <font color="red">**🎯 Instructor Note**</font> The gap is in percentage points: $18.0 - 10 = 8.0$. Do not call it "8% higher".

#### <font color='#c2410c'>Logic Explanation</font>

- `IF` keeps March rows. Rows from other months give no value, so they are not added.
- The tile shows **one headline number**, its target and its earlier value.
- The February and target values typed as text do not update by themselves. A new month needs new fields or text.
- This file has one year only. With more years, test the year as well as the month.

> <font color='green'>**Result**</font> March is 8.0 points above the target and 5.5 points above February.

### <font color='purple'>Quiz 4</font>

**Question:** Which statement is a complete KPI target?

**Options:**
- A) Reduce cancellations soon
- B) Cancellation rate is important
- C) Make guests happier by June
- D) Bring the monthly cancellation rate to 10% or lower by June 2026

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: it has no number and no clear date.
- **B)** Wrong: it states no goal.
- **C)** Wrong: it has no defined metric or number.
- **D)** Correct: it states the metric, the number and the date.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

Return to the manager's three questions.

> <font color='purple'>**1. Are cancellations higher? (Topic 1)**</font>

Yes. The line rises from 7.5% to 18.0%.

> <font color='purple'>**2. Where should we look? (Topic 2 and Topic 3)**</font>

Over three months, Goa has the highest city rate at 17.4%. Click a city or filter by channel to look closer. The Partner channel is highest at 18.8%.

> <font color='purple'>**3. Are we inside the limit? (Topic 4)**</font>

No. March is 18.0% against a target of 10% or lower.

### <font color='green'>Outcome</font>

| | Five emailed charts | One dashboard |
|:--|:-:|:-:|
| Shows change over time | Unclear | Line by month |
| Shows a target | No | KPI tile |
| Reader can narrow down | No | Filter and click action |

> <font color='green'>**Therefore,**</font> cancellations need action. Start by checking Goa and the Partner channel. These counts are small, and the data does not show why guests cancelled.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: a line shows change over months best.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Choose a chart | Match it to the comparison and the variable types |
| Set a filter's scope | Decide whether it changes one view or all |
| Build a dashboard | Combine views on a fixed canvas |
| Add an action | A click on one view filters another |
| Write a KPI target | Metric, number and date |
| Build a KPI tile | Headline number against target and prior period |
| **Practical value** | You can give a manager one screen that points to the next question |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
