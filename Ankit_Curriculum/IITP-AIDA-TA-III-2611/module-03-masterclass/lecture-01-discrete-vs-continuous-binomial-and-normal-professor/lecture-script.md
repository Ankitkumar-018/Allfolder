# <font color='#1d4ed8'>Lecture Script: Discrete vs Continuous: Binomial and Normal</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Sort random variables | Classify a random variable as discrete or continuous | 20 |
| 2 | Count late orders | Compute a binomial probability for a stated number of successes | 35 |
| 3 | Work with delivery minutes | Compute a normal probability by standardising to the z-scale | 35 |
| 4 | Estimate quickly | Apply the empirical rule to estimate the proportion of values within k standard deviations | 20 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: keep Topic 1 quick. Give most time to the binomial calculation and the z-scale.

---

## <font color='blue'>Scenario</font>

A Chai Point-style tea chain delivers to offices. Its team wants to print a promise on the app.

| Question on the whiteboard | What is known (invented) |
|:--|:--|
| Out of 10 orders, how many arrive late? | Each order has a 10% chance of being late |
| How long does one delivery take? | Mean 30 minutes, standard deviation 4 minutes |

The two rows are separate planning examples. The 10% figure comes from a stricter internal cut-off than the 36-minute promise discussed later.

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting. All numbers are invented for teaching. A sample of 120 delivery times is in `data/delivery_minutes.csv`.

---

## <font color='blue'>Problem Statement</font>

A manager promises "delivery in 30 minutes" because 30 is the average. Many customers receive tea after 30 minutes and complain. The manager did not ask how the times spread around the average.

> <font color='purple'>**What promise can the chain make, and how often will it break?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "If the mean is 30 minutes and times are bell-shaped, about what share take longer than 30? 10%, 30% or 50%?" Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

Earlier you computed probability, complements, the mean and the standard deviation. Here we apply them to two models.

| Term | Plain meaning |
|:--|:--|
| **Random variable** $X$ | A number decided by chance |
| **Discrete** | Takes separate values that can be listed |
| **Continuous** | Can take any value in a range |
| **Binomial** $X \sim B(n, p)$ | Number of successes in $n$ independent trials with the same chance $p$ |
| **Normal** $X \sim N(\mu, \sigma)$ | A symmetric bell curve with mean $\mu$ and standard deviation $\sigma$ |
| **z-score** | Distance from the mean, counted in standard deviations |

$$\boxed{P(X = k) = \binom{n}{k} p^k (1-p)^{n-k}} \qquad \boxed{z = \frac{x - \mu}{\sigma}}$$

Google Sheets can check each answer.

---

## <font color='blue'>How: Walking Through the Delivery Promise</font>

```mermaid
flowchart LR
    A["Topic 1<br>Discrete or continuous"] --> B["Topic 2<br>Binomial"]
    B --> C["Topic 3<br>Normal and z"]
    C --> D["Topic 4<br>Empirical rule"]
    D --> E["Closing<br>Choose a promise"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Discrete or Continuous</font> `20 min`

> <font color='purple'>**"How many are late" and "how long it takes" are both numbers. Are they the same kind?**</font>

### <font color='green'>Example: two variables from the same orders</font>

> <font color='purple'>**What values can each one take?**</font>

| Variable | Possible values | Type |
|:--|:--|:--|
| $X$ = late orders out of 10 | 0, 1, 2, …, 10 | **Discrete** |
| $Y$ = minutes for one delivery | Any value such as 29.4 or 29.437 | **Continuous** |

#### <font color='#c2410c'>Logic Explanation</font>

- Ask, "Do we **count** it or **measure** it?"
- A count has gaps: there is no 2.5 late orders.
- Time has no gaps: between 29 and 30 minutes there are more values.
- A clock may record whole minutes, but the quantity itself is continuous.

> <font color='green'>**Result**</font> $X$ is discrete and $Y$ is continuous.

### <font color='green'>Extending it: a quick sort</font>

> <font color='purple'>**Which are counted and which are measured?**</font>

> <font color="red">**🎯 Instructor Note**</font> Show the first column only and collect answers in chat.

| Variable | Type |
|:--|:--|
| Cups in one order | Discrete |
| Temperature of the tea | Continuous |
| Complaints today | Discrete |
| Volume of tea in a cup | Continuous |

> <font color='#b45309'>**Common mistake**</font> Calling every whole-number reading discrete. Ask what is being counted or measured.

### <font color='purple'>Quiz 1</font>

**Question:** Which random variable is continuous?

**Options:**
- A) Number of orders in an hour
- B) Number of damaged cups in a box
- C) Number of riders on duty
- D) Distance a rider travels for one order

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: orders are counted.
- **B)** Wrong: damaged cups are counted.
- **C)** Wrong: riders are counted.
- **D)** Correct: distance is measured and can take any value in a range.

---

## <font color='blue'>Topic 2: The Binomial Distribution</font> `35 min`

> <font color='purple'>**Late orders are a count. What is the chance of exactly 2 late orders out of 10?**</font>

### <font color='green'>Example: exactly 2 late out of 10</font>

> <font color='purple'>**Does the binomial model fit?**</font>

| Condition | In this case |
|:--|:--|
| A fixed number of trials | 10 orders |
| Two outcomes each time | Late or not late |
| Same chance each time | $p = 0.1$ |
| Independent trials | One late order does not change the next, which we assume |

Here a "success" means the outcome we count, which is a late order.

**Predict before running: What will happen?** Is exactly 2 late more likely than exactly 1?

> <font color="red">**🎯 Instructor Note**</font> Expected: no. $P(1)$ is 0.3874 and $P(2)$ is 0.1937.

$$P(X=2) = \binom{10}{2}(0.1)^2(0.9)^8 = 45 \times 0.01 \times 0.43047 \approx 0.1937$$

In Google Sheets: `=BINOMDIST(2, 10, 0.1, FALSE)`

#### <font color='#c2410c'>Logic Explanation</font>

- $\binom{10}{2} = 45$ counts which 2 of the 10 orders are late.
- $(0.1)^2$ is the chance that those 2 are late.
- $(0.9)^8$ is the chance that the other 8 are on time.

> <font color='green'>**Result**</font> The chance of exactly 2 late orders is about 19.4%.

<p align="center"><img src="images/01_binomial.png" alt="Binomial probabilities for 10 orders with p 0.1: 0.3487 for none late, 0.3874 for one, 0.1937 for two, 0.0574 for three" width="900"></p>

### <font color='green'>Extending it: "at most" and "at least"</font>

> <font color='purple'>**What is the chance of at most 2 late orders, and of 3 or more?**</font>

$$P(X \le 2) = P(0) + P(1) + P(2) = 0.3487 + 0.3874 + 0.1937 = 0.9298$$

$$P(X \ge 3) = 1 - P(X \le 2) = 0.0702$$

In Google Sheets, `TRUE` adds up from zero: `=BINOMDIST(2, 10, 0.1, TRUE)`

> <font color='green'>**Result**</font> Three or more late orders happen in about 7 of every 100 batches of 10, under this model.

> <font color='#b45309'>**Common mistake**</font> Using `FALSE` for "at most". `FALSE` gives exactly $k$.

### <font color='green'>Extending it: when the model fails</font>

> <font color='purple'>**What if it rains and every rider slows down?**</font>

#### <font color='#c2410c'>Logic Explanation</font>

- Rain raises the chance of lateness, so $p$ is no longer the same.
- Late orders then tend to arrive together, so trials are not independent.
- Large groups of late orders become more likely than this model says.

> <font color='green'>**Result**</font> Check the four conditions before using the formula.

### <font color='purple'>Quiz 2</font>

**Question:** Each of 5 orders has a 20% chance of being late, independently. What is the probability that exactly 1 is late?

**Options:**
- A) 0.2000
- B) 0.4096
- C) 0.0819
- D) 1.0000

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: 0.2 is the chance for one given order.
- **B)** Correct: $5 \times 0.2 \times 0.8^4 = 0.4096$.
- **C)** Wrong: this is $0.2 \times 0.8^4$ and forgets the 5 positions.
- **D)** Wrong: this is $5 \times 0.2$, the expected count, not a probability.

---

## <font color='blue'>Topic 3: The Normal Distribution and z-Scale</font> `35 min`

> <font color='purple'>**Delivery time is continuous. How often does it exceed 36 minutes?**</font>

For a continuous variable, probability is the **area under a curve** over a range. The chance of exactly 36.000 minutes is 0.

### <font color='green'>Example: longer than 36 minutes</font>

> <font color='purple'>**How far is 36 from the mean, in standard deviations?**</font>

Assume $Y \sim N(30, 4)$.

$$z = \frac{36 - 30}{4} = 1.5$$

$$P(Y > 36) = 1 - P(Z \le 1.5) = 1 - 0.9332 = 0.0668$$

In Google Sheets: `=1 - NORMDIST(36, 30, 4, TRUE)`

#### <font color='#c2410c'>Logic Explanation</font>

- The z-score turns any normal variable into one common scale, with mean 0 and standard deviation 1.
- The table value 0.9332 is the area to the **left** of 1.5.
- "Longer than" needs the area on the **right**, so we subtract from 1.

<p align="center"><img src="images/03_tail.png" alt="Normal curve with mean 30 and standard deviation 4; the area right of 36 minutes is shaded and equals 0.0668" width="900"></p>

> <font color='green'>**Result**</font> About 6.7% of deliveries would take longer than 36 minutes.

### <font color='green'>Extending it: below a value and between two values</font>

> <font color='purple'>**How often is delivery under 25 minutes, or between 25 and 36?**</font>

$$z = \frac{25-30}{4} = -1.25, \qquad P(Y < 25) = 0.1056$$

$$P(25 < Y < 36) = 0.9332 - 0.1056 = 0.8275 \text{ (unrounded)}$$

> <font color="red">**🎯 Instructor Note**</font> The rounded values give 0.8276. The unrounded answer is 0.8275. Say why they differ.

> <font color='green'>**Result**</font> A negative z-score means the value is below the mean.

### <font color='green'>Extending it: does a bell curve fit?</font>

> <font color='purple'>**Do the 120 recorded times look like the model?**</font>

<p align="center"><img src="images/02_histogram_curve.png" alt="Histogram of 120 invented delivery times with a normal curve of mean 30 and standard deviation 4" width="900"></p>

- The sample mean is 29.86 and the standard deviation is 3.86.
- Only 3 of 120 times (2.5%) exceed 36, against 6.7% in the model.
- A small sample can differ from the model, especially in the tail.
- Real delivery times often have a long right tail. Plot them before assuming a bell.

> <font color='#b45309'>**Common mistake**</font> Using the normal model for strongly skewed data. Tail answers can then be badly wrong.

### <font color='purple'>Quiz 3</font>

**Question:** $X \sim N(50, 5)$. What is $P(X > 60)$?

**Options:**
- A) 0.9772
- B) 0.1587
- C) 0.0228
- D) 0.0455

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: this is the area to the left of $z = 2$.
- **B)** Wrong: this is the area above $z = 1$.
- **C)** Correct: $z = 2$ and $1 - 0.9772 = 0.0228$.
- **D)** Wrong: this is the area in both tails beyond 2 standard deviations.

---

## <font color='blue'>Topic 4: The Empirical Rule</font> `20 min`

> <font color='purple'>**Can we estimate without a calculator?**</font>

### <font color='green'>Example: one, two and three standard deviations</font>

> <font color='purple'>**What share of deliveries fall within $k$ standard deviations?**</font>

$$\boxed{\mu \pm 1\sigma: \approx 68\% \quad \mu \pm 2\sigma: \approx 95\% \quad \mu \pm 3\sigma: \approx 99.7\%}$$

| $k$ | Range in minutes | Rule | Normal model | 120 orders |
|:-:|:-:|:-:|:-:|:-:|
| 1 | 26 to 34 | 68% | 68.27% | 67.5% |
| 2 | 22 to 38 | 95% | 95.45% | 97.5% |
| 3 | 18 to 42 | 99.7% | 99.73% | 100% |

#### <font color='#c2410c'>Logic Explanation</font>

- Multiply the standard deviation by $k$, then add and subtract it from the mean.
- The rule holds for bell-shaped data, not for every dataset.

> <font color='green'>**Result**</font> About 95% of deliveries take 22 to 38 minutes under the model.

### <font color='green'>Extending it: one side only</font>

> <font color='purple'>**What share takes longer than 38 minutes?**</font>

> <font color="red">**🎯 Instructor Note**</font> Common wrong answer: 5%. That is both tails together.

By symmetry, $(100 - 95)/2 = 2.5\%$. The model gives 2.28%.

> <font color='green'>**Result**</font> Split the outside share equally between the two tails.

### <font color='purple'>Quiz 4</font>

**Question:** Scores are bell-shaped with mean 70 and standard deviation 8. About what share lies between 54 and 86?

**Options:**
- A) 95%
- B) 68%
- C) 99.7%
- D) 50%

**Correct Answer:** A

**Explanation:**
- **A)** Correct: 54 and 86 are 2 standard deviations from 70.
- **B)** Wrong: 68% covers 62 to 78.
- **C)** Wrong: 99.7% covers 46 to 94.
- **D)** Wrong: 50% is the share on one side of the mean.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

Return to the delivery promise.

> <font color='purple'>**1. What kind of numbers are these? (Topic 1)**</font>

Minutes are continuous. Late orders out of 10 are discrete.

> <font color='purple'>**2. What does a 36-minute promise mean for 10 orders? (Topic 2 and Topic 3)**</font>

One order breaks it with probability $p = 0.0668$. For 10 independent orders:

$$P(\text{no late order}) \approx 0.5009, \qquad P(3 \text{ or more late}) \approx 0.0251$$

> <font color='purple'>**3. Is the answer sensible? (Topic 4)**</font>

36 minutes is $1.5\sigma$ above the mean. It lies between $1\sigma$ and $2\sigma$, so the late share should lie between about 16% and 2.5%.

### <font color='green'>Outcome</font>

| Promise | Share of orders late (model) |
|:--|:-:|
| 30 minutes | 50% |
| 36 minutes | 6.68% |
| 38 minutes | 2.28% |

> <font color='green'>**Therefore,**</font> do not promise the average. A 36-minute promise breaks for about 7 orders in 100. A longer promise breaks less often but may attract fewer orders, which this data cannot tell.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: 50%.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Discrete or continuous | Counted values are discrete; measured values are continuous |
| Binomial probability | Fixed $n$, same $p$, two outcomes, independent trials |
| Normal probability | Standardise with $z$, then take the correct area |
| Empirical rule | About 68%, 95% and 99.7% within 1, 2 and 3 standard deviations |
| **Practical value** | You can state how often a promise or limit will be broken, and what you assumed |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
