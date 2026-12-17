# <font color='#1d4ed8'>Lecture Script: Building Charts in Tableau</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Connect the data | Configure a connection from a BI tool to a CSV, Excel or database source | 20 |
| 2 | Sort out the fields | Classify each field in a loaded table as a dimension or a measure<br>Classify a variable by measurement scale as nominal, ordinal, interval or ratio | 30 |
| 3 | Build and change a view | Build a view by assigning fields to rows, columns and marks in a BI tool<br>Apply a non-default aggregation to a measure in a view | 40 |
| 4 | Make it readable | Format numbers, titles and tooltips in a view so the values read correctly without explanation | 20 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: connect quickly. Spend the most time building views and changing the aggregation.

---

## <font color='blue'>Scenario</font>

A Cult.fit-style fitness chain keeps one file of class bookings. It has **120 rows** from 5 January to 29 March 2026.

| Column | Example | Column | Example |
|:--|:--|:--|:--|
| `booking_id` | 1 | `level` | Advanced |
| `class_date` | 2026-03-05 | `studio_temp_c` | 29 |
| `city` | Bengaluru | `minutes` | 45 |
| `centre` | HSR Layout | `fee_rs` | 300 |
| `class_type` | Zumba | `rating` | 3 (from 1 to 5) |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting. All data is invented for teaching. The file is `data/gym_bookings.csv`. Keep Tableau Public (desktop) open.

---

## <font color='blue'>Problem Statement</font>

A manager asks, "Which class type brings in the most money?" A new analyst counts bookings, sees that Yoga has the most, and answers "Yoga". The manager adds more Yoga slots. Later, the fee totals show a different leader.

> <font color='purple'>**How do we build a chart that answers the question asked, and that anyone can read?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "Is the class with the most bookings always the one earning the most? Yes / No." Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

Tableau Public is a free tool for building charts by dragging fields. A **view** is one chart or table on a worksheet.

| Topic | Tools | In one line |
|:-:|:--|:--|
| 1 | Connect pane, Data Source page | Load a file and check it |
| 2 | Data pane, data type icons | Tell what each field is |
| 3 | Columns, Rows, Marks card | Place fields and choose the calculation |
| 4 | Format pane, titles, tooltips | Make values clear |

> <font color="red">**🎯 Instructor Note**</font> Anything saved to the Tableau Public website can be seen by everyone. Never load private or company data. Menu wording can differ between versions.

---

## <font color='blue'>How: Walking Through the Booking File</font>

```mermaid
flowchart LR
    A["Topic 1<br>Connect"] --> B["Topic 2<br>Know the fields"]
    B --> C["Topic 3<br>Build the view"]
    C --> D["Topic 4<br>Format"]
    D --> E["Closing<br>Answer the manager"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Connect to Data</font> `20 min`

> <font color='purple'>**The answer is inside a file. How does Tableau read it?**</font>

Earlier you cleaned data and built pivot tables in a spreadsheet. A **BI tool** (business intelligence tool) uses the same kind of table to make charts.

### <font color='green'>Example: connect the booking CSV</font>

> <font color='purple'>**How do we load `gym_bookings.csv`?**</font>

1. Open Tableau Public.
2. In the **Connect** pane, choose **Text file**.
3. Select `gym_bookings.csv`.
4. On the Data Source page, check the column names, types and rows.
5. Open **Sheet 1**.

#### <font color='#c2410c'>Logic Explanation</font>

- A **connection** tells Tableau where the data is and how to read it.
- A CSV is plain text with commas between values, so it appears under Text file.
- Check the preview first. A wrong type here causes wrong charts later.
- The file has 120 data rows and 10 columns.

> <font color='green'>**Result**</font> The data is connected when the preview shows 10 columns and the first rows look like the file.

> <font color="red">**🎯 Instructor Note**</font> Ask learners to type their column count in chat. Expected: 10.

### <font color='green'>Extending it: Excel and database sources</font>

> <font color='purple'>**What if the same table lives somewhere else?**</font>

| Source | How you connect | What you also choose |
|:--|:--|:--|
| CSV file | Connect pane, **Text file** | The file |
| Excel file | Connect pane, **Microsoft Excel** | The file, then the sheet |
| Database | A database connector in **Tableau Desktop** | Server, database, sign-in, then the table |

> <font color='#b45309'>**Common mistake**</font> Looking for a MySQL server option in Tableau Public. Tableau Public mainly works with files. For a class database, export the table as CSV.

### <font color='purple'>Quiz 1</font>

**Question:** A colleague sends bookings as an Excel workbook with three sheets. What do you do in Tableau Public?

**Options:**
- A) Choose Microsoft Excel, select the file, then choose the sheet that holds the bookings
- B) Choose Text file and select the workbook
- C) Type the rows into Tableau by hand
- D) Build the chart first, then connect the file

**Correct Answer:** A

**Explanation:**
- **A)** Correct: a workbook uses the Excel connector, and you pick the sheet.
- **B)** Wrong: Text file is for plain text files such as CSV.
- **C)** Wrong: retyping adds errors and cannot be refreshed.
- **D)** Wrong: a view needs fields, which come from a connection.

---

## <font color='blue'>Topic 2: Dimensions, Measures and Scales</font> `30 min`

> <font color='purple'>**The columns are loaded. Which ones group the data, and which ones do we calculate with?**</font>

### <font color='green'>Example: dimension or measure</font>

> <font color='purple'>**Where should each field belong?**</font>

A **dimension** splits the data into groups. A **measure** is a number that we summarise.

| Field | Role | Why |
|:--|:--|:--|
| `city`, `centre`, `class_type`, `level` | Dimension | They name groups |
| `class_date` | Dimension | It places bookings in time |
| `booking_id` | Dimension | A label, even though it is a number |
| `fee_rs`, `minutes` | Measure | Totals and averages make sense |
| `studio_temp_c` | Measure | An average makes sense, a total does not |
| `rating` | Measure | We usually want its average or spread |

#### <font color='#c2410c'>Logic Explanation</font>

- Tableau guesses the role from the data type. Numbers often become measures.
- Check every number field. Ask, "Would adding these up mean anything?"
- To fix a wrong guess, drag the field to the other part of the Data pane, or right-click and convert it.

> <font color="red">**🎯 Instructor Note**</font> Ask, "Is `booking_id` a measure?" Expected: no. Adding ID numbers means nothing.

> <font color='green'>**Result**</font> Role depends on how we use a field, not only on whether it looks like a number.

### <font color='green'>Extending it: the four measurement scales</font>

> <font color='purple'>**What kind of comparison does each variable allow?**</font>

| Scale | What you can say | Booking example |
|:--|:--|:--|
| **Nominal** | Same or different; no order | `city`, `class_type` |
| **Ordinal** | Order, but gaps may not be equal | `level`, `rating` |
| **Interval** | Equal gaps, but zero is only a chosen point | `studio_temp_c`, `class_date` |
| **Ratio** | Equal gaps and a true zero, so "twice" makes sense | `fee_rs`, `minutes` |

- A ₹400 fee is twice a ₹200 fee. Zero rupees means no money.
- 28 °C is not twice as hot as 14 °C. Zero Celsius does not mean no heat.
- A rating of 4 is higher than 2, but not "twice as happy".

> <font color='#b45309'>**Common mistake**</font> Treating ratings as exact quantities. An average rating is common practice, but say that it assumes equal gaps.

### <font color='purple'>Quiz 2</font>

**Question:** Which pairing is correct for `studio_temp_c`?

**Options:**
- A) Dimension, nominal
- B) Measure, ratio
- C) Measure, interval
- D) Measure, ordinal

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: temperatures are ordered numbers that we can average.
- **B)** Wrong: zero Celsius is not a true zero.
- **C)** Correct: we average it, its gaps are equal and zero is a chosen point.
- **D)** Wrong: its gaps are equal, which ordinal does not promise.

---

## <font color='blue'>Topic 3: Build a View and Change the Aggregation</font> `40 min`

> <font color='purple'>**We know the fields. Where do we put them to answer the manager?**</font>

**Columns** and **Rows** set the layout. The **Marks card** controls how each mark looks: colour, size, label and tooltip. A **mark** is one bar, point or line segment.

### <font color='green'>Example: total fees by class type</font>

> <font color='purple'>**Which class type brings in the most money?**</font>

1. Drag `class_type` to **Columns**.
2. Drag `fee_rs` to **Rows**. Tableau shows `SUM(fee_rs)`.
3. Drag `fee_rs` to **Label** on the Marks card.
4. Sort the bars from high to low.

**Predict before running: What will happen?** Which bar is tallest?

> <font color="red">**🎯 Instructor Note**</font> Common guess: Yoga, because it has the most bookings. Actual leader: Strength.

<p align="center"><img src="images/01_fees_by_class.png" alt="Bar chart of total fees: Strength 12,250 rupees, Zumba 9,600, Yoga 9,000, Cycling 6,800" width="900"></p>

#### <font color='#c2410c'>Logic Explanation</font>

- **Aggregation** means turning many rows into one number. The default for a measure is **SUM**.
- Strength: $35 \times 350 = ₹12{,}250$.
- Yoga: $36 \times 250 = ₹9{,}000$.
- The four bars add up to the file total of ₹37,650.
- The images in this script are drawn from the same file. Your Tableau styling will look different.

> <font color='green'>**Result**</font> Strength earns the most, even though Yoga has one more booking.

### <font color='green'>Extending it: change SUM to a count and an average</font>

> <font color='purple'>**What does the same view show if we change the calculation?**</font>

Right-click `SUM(fee_rs)` on Rows, choose **Measure**, then choose **Count** or **Average**.

| Class type | Count of bookings | SUM of fees (₹) | AVG fee (₹) | AVG rating |
|:--|:-:|:-:|:-:|:-:|
| Strength | 35 | 12,250 | 350 | 4.09 |
| Zumba | 32 | 9,600 | 300 | 3.50 |
| Yoga | 36 | 9,000 | 250 | 3.94 |
| Cycling | 17 | 6,800 | 400 | 3.59 |

<p align="center"><img src="images/02_bookings_vs_avg.png" alt="Bar chart of booking counts: Strength 35, Zumba 32, Yoga 36, Cycling 17" width="900"></p>

- **SUM** answers "how much in total".
- **COUNT** answers "how many bookings".
- **AVG** answers "how much for a typical booking, using the mean".

> <font color="red">**🎯 Instructor Note**</font> Ask which calculation fits "Which class do guests rate best?" Expected: average rating, Strength.

> <font color='#b45309'>**Common mistake**</font> Leaving `SUM(rating)` in a chart. It grows with the number of bookings, so it measures popularity as much as satisfaction.

### <font color='green'>Extending it: dates and a second dimension</font>

> <font color='purple'>**How did fees move over the three months?**</font>

1. Open a new sheet. Drag `class_date` to **Columns**.
2. Open the date field's menu and choose the **Month** that includes the year.
3. Drag `fee_rs` to **Rows**.
4. Drag `city` to **Color** to split each month by city.

| Month (2026) | Bookings | Total fees (₹) |
|:--|:-:|:-:|
| January | 47 | 14,550 |
| February | 30 | 9,100 |
| March | 43 | 14,000 |

<p align="center"><img src="images/03_fees_by_month.png" alt="Bar chart of total fees by month: January 14,550 rupees, February 9,100, March 14,000" width="900"></p>

> <font color='green'>**Result**</font> February is the lowest month. The chart shows what happened, but not why.

### <font color='purple'>Quiz 3</font>

**Question:** The manager asks, "What is the typical fee for a Cycling booking?" Which setup answers it?

**Options:**
- A) `SUM(fee_rs)` by `class_type`
- B) `COUNT(fee_rs)` by `class_type`
- C) `SUM(minutes)` by `class_type`
- D) `AVG(fee_rs)` by `class_type`

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: it gives total money, ₹6,800 for Cycling.
- **B)** Wrong: it gives the number of bookings, 17.
- **C)** Wrong: it adds class time, not money.
- **D)** Correct: the average is ₹400 for Cycling.

---

## <font color='blue'>Topic 4: Format So the View Explains Itself</font> `20 min`

> <font color='purple'>**The bars are right. Could a manager read them without you in the room?**</font>

### <font color='green'>Example: before and after</font>

> <font color='purple'>**What must change in the fees chart?**</font>

| Part | Before | After | How |
|:--|:--|:--|:--|
| Title | Sheet 1 | Total class fees by type, 5 Jan to 29 Mar 2026 | Double-click the title |
| Numbers | 12,250 | ₹12,250 | Right-click the field, **Format**, custom number with ₹ |
| Axis | fee_rs | Fees (₹) | Right-click the axis, **Edit Axis** |
| Tooltip | Field names | "Strength: ₹12,250 from 35 bookings" | Click **Tooltip** on the Marks card |

For the tooltip's booking count, first drag `booking_id` to **Tooltip** and set it to **Count**.

#### <font color='#c2410c'>Logic Explanation</font>

- A good **title** says what is measured, how it is split and for which period.
- A **unit** stops a reader from mistaking money for a count.
- A **tooltip** is the box shown when the pointer rests on a mark. Write it as a sentence.
- Remove anything that repeats or distracts, such as a colour legend that only repeats the axis names.

> <font color='green'>**Result**</font> The view now states what, in which unit and for which dates.

> <font color="red">**🎯 Instructor Note**</font> Show a partner the chart for 10 seconds and ask what it says. Give learners 30 seconds to respond in chat.

### <font color='purple'>Quiz 4</font>

**Question:** Which title helps a reader most?

**Options:**
- A) Chart 1
- B) Average rating by class type, 5 Jan to 29 Mar 2026
- C) SUM(rating)
- D) Fitness data

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: it says nothing about the content.
- **B)** Correct: it states the measure, the calculation, the split and the period.
- **C)** Wrong: it is a field name, and a rating total misleads.
- **D)** Wrong: it names a topic, not what the chart shows.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

Return to the manager's question.

> <font color='purple'>**1. Is the data in? (Topic 1)**</font>

Yes. The CSV is connected, with 120 rows and 10 columns.

> <font color='purple'>**2. What do we compare? (Topic 2)**</font>

`class_type` is a nominal dimension. `fee_rs` is a ratio measure.

> <font color='purple'>**3. What do we show? (Topic 3 and Topic 4)**</font>

`SUM(fee_rs)` by `class_type`, sorted, with a clear title, ₹ labels and a sentence tooltip.

### <font color='green'>Outcome</font>

| Class type | Rank by bookings | Rank by fees |
|:--|:-:|:-:|
| Yoga | 1 | 3 |
| Strength | 2 | 1 |
| Zumba | 3 | 2 |
| Cycling | 4 | 4 |

> <font color='green'>**Therefore,**</font> Strength brings in the most money. The most booked class is not the top earner. Fees alone do not show profit, so class costs are needed before adding slots.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: the answer is No.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Connect to a source | Pick the connector for the source, then check the preview |
| Dimension or measure | Dimensions group; measures are summarised |
| Measurement scale | The scale limits which comparisons make sense |
| Build a view | Columns and Rows set layout; Marks sets appearance |
| Change aggregation | Choose SUM, COUNT or AVG to match the question |
| Format a view | Title, units and tooltip let the chart explain itself |
| **Practical value** | You can turn a file into a chart that answers the question asked |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
