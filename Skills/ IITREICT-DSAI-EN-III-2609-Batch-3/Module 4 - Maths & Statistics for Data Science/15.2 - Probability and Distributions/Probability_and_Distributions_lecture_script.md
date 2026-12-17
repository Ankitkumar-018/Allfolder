# Instructor Reference: Session 15.2 — Probability and Distributions

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Mixed | Tools: Python 3, NumPy, Pandas | Prior: Math Foundations for Data Science | Next: Sampling and Estimation | Visual load: Low

**Goal:** Get students to compute basic and conditional probabilities from data, read discrete and continuous distributions, recognise the common ones, and see how a model's probabilities express confidence.

**Student profile:** Comfortable with Pandas, scaling, logs, and vectors, but has used the words "chance" and "likely" only in everyday speech.

**Key outcome:** By the end, every student can compute P(A) and P(A | B) from a table, evaluate a binomial and a normal probability, and check whether a model's stated confidence is believable.

| Block | Minutes |
|---|---|
| Segment 1 — Basic probability: counting and simulating | 18 |
| Segment 2 — Conditional probability and Bayes | 18 |
| Break 1 | 5 |
| Segment 3 — Discrete distributions | 18 |
| Segment 4 — Continuous distributions and the normal curve | 18 |
| Break 2 | 5 |
| Segment 5 — Common distributions and model confidence | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Paste this at the top of the notebook. Twelve restaurants, hand-typed so every probability can be checked by counting.

```python
import math
import numpy as np
import pandas as pd

df = pd.DataFrame({
    "name": ["R1", "R2", "R3", "R4", "R5", "R6", "R7", "R8", "R9", "R10", "R11", "R12"],
    "online_order": ["Yes", "Yes", "No", "Yes", "No", "Yes", "No", "Yes", "No", "Yes", "No", "Yes"],
    "rating": [4.3, 4.1, 3.8, 4.5, 4.0, 3.6, 4.2, 4.4, 3.5, 4.0, 3.9, 4.2],
})
df["high"] = df["rating"] >= 4.0
print(df.shape, int(df["high"].sum()))
```

Expected:
```
(12, 4) 8
```

---

## SEGMENT 1 — Basic Probability: Counting and Simulating `(18 min)`

> Instructor note: Students used `value_counts` and boolean filters in Module 2 and the EDA session. Name them; a probability is a filtered count divided by a total.

**Hook-in** `(30 sec)`

"In the EDA session you counted how many restaurants accept online orders. Divide that count by the total and you have your first probability."

**Concept** `(4 min)`

Analogy: A bag holds 12 marbles, 8 of them red. Reach in without looking. You do not know the colour, but you do know it is red 8 times out of 12. Probability is that "8 out of 12" turned into a number between 0 and 1.

**Probability is a number from 0 (impossible) to 1 (certain) that measures how likely an event is, found by dividing the number of outcomes where the event happens by the total number of equally likely outcomes.**

Why it matters: Every statement a model makes about "how sure" it is, and every business claim like "most customers return", rests on probability.

**Implementation / Demonstration** `(8 min)`

Three rules, three formulas: `P(A) = favourable / total`; `P(not A) = 1 - P(A)`; `P(A or B) = P(A) + P(B) - P(A and B)`.

```python
n = len(df)
p_high = df["high"].sum() / n
p_yes = (df["online_order"] == "Yes").sum() / n
p_both = ((df["online_order"] == "Yes") & df["high"]).sum() / n

print(round(p_high, 4), round(p_yes, 4), round(p_both, 4))
print("not high:", round(1 - p_high, 4))
print("yes or high:", round(p_yes + p_high - p_both, 4))
print("check by filter:", ((df["online_order"] == "Yes") | df["high"]).mean().round(4))
```

Expected:
```
0.6667 0.5833 0.5
not high: 0.3333
yes or high: 0.75
check by filter: 0.75
```

Say: "By hand: 8 high-rated restaurants out of 12 gives 0.6667. The complement, 'not high', is 1 - 0.6667 = 0.3333. For 'online or high', we add 7/12 and 8/12 and subtract the 6/12 that were counted twice, giving 9/12 = 0.75. The last line gets the same number by filtering, and a boolean mean is a probability: the mean of True and False values is the share of True."

Now see probability appear from repeated chance. Roll a die 10,000 times with a fixed seed and compare with the exact 1/6.

```python
rng = np.random.default_rng(42)
rolls = rng.integers(1, 7, size=10000)
print(round((rolls == 6).mean(), 4), round(1 / 6, 4))

for k in [10, 100, 1000, 10000]:
    print(k, round((rolls[:k] == 6).mean(), 3))
```

Expected:
```
0.1625 0.1667
10 0.1
100 0.14
1000 0.159
10000 0.162
```

Say: "No single roll is predictable, but the long-run share settles near 1/6 = 0.1667. Short runs wobble, which is the law of large numbers in action, and a topic we pick up properly in the next session on sampling."

**Key point**

**A probability is a share: the count where the event happens divided by the total, and a boolean mean computes it in one line.**

**Room check** `(30 sec)`

> **Ask:** "If P(high rating) is 0.6667, what is the probability a restaurant is not high-rated?"
>
> **Answer:** 1 - 0.6667 = 0.3333.

**Student try** `(3 min)`

Compute the probability that a random restaurant does not accept online orders.

Success: Prints `0.4167` (5 of 12).

---

## SEGMENT 2 — Conditional Probability and Bayes `(18 min)`

**Hook-in** `(30 sec)`

"A moment ago we asked 'how likely is a high rating?'. A sharper question is 'how likely is a high rating, given that the restaurant accepts online orders?'"

**Concept** `(4 min)`

Analogy: The chance that a random person carries an umbrella is low. The chance that a person carries an umbrella, given that it is raining, is much higher. The words "given that" shrink the crowd you are looking at.

**Conditional probability P(A | B) is the probability of A after restricting attention to cases where B is true, computed as P(A and B) divided by P(B).**

Why it matters: Models predict outcomes given the features they see, so "given" is the heart of every prediction.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["all 12 restaurants"] --> B["keep only online = Yes: 7"] --> C["of those, high rating: 6"] --> D["P(high | Yes) = 6/7"]
```

> **Say while pointing:** "We start with everyone on the left, throw away everything that fails the condition, and the answer is the share inside what remains."

**Implementation / Demonstration** `(8 min)`

Formulas: `P(A | B) = P(A and B) / P(B)`, and Bayes' rule, `P(A | B) = P(B | A) * P(A) / P(B)`.

```python
print(pd.crosstab(df["online_order"], df["high"]))

p_h_given_y = p_both / p_yes
print("P(high | Yes):", round(p_h_given_y, 4))

no = df[df["online_order"] == "No"]
print("P(high | No):", round(no["high"].mean(), 4))

print("independent would give:", round(p_yes * p_high, 4), "but we see", round(p_both, 4))
```

Expected:
```
high          False  True 
online_order              
No                3      2
Yes               1      6
P(high | Yes): 0.8571
P(high | No): 0.4
independent would give: 0.3889 but we see 0.5
```

Say: "Of 7 online restaurants, 6 are high-rated, so P(high | Yes) = 6/7 = 0.8571, while for the 5 offline ones only 2 are, giving 0.4. If online and rating were unrelated (independent), the chance of both would be 0.5833 * 0.6667 = 0.3889, but we see 0.5. The gap says the two are linked in this data. Be careful with the word linked: it is not proof that online ordering causes high ratings."

Bayes' rule flips the direction of a condition. A medical test: 1% of people have a condition; the test catches 90% of true cases (sensitivity) and wrongly flags 9% of healthy people.

```python
p_cond = 0.01
p_pos_given_cond = 0.90
p_pos_given_healthy = 0.09

p_pos = p_pos_given_cond * p_cond + p_pos_given_healthy * (1 - p_cond)
posterior = p_pos_given_cond * p_cond / p_pos
print(round(p_pos, 4), round(posterior, 4))

people = 10000
sick = int(people * p_cond)
true_pos = round(sick * p_pos_given_cond)
false_pos = round((people - sick) * p_pos_given_healthy)
print(sick, true_pos, false_pos, round(true_pos / (true_pos + false_pos), 4))
```

Expected:
```
0.0981 0.0917
100 90 891 0.0917
```

Say: "A positive result sounds alarming, yet the chance of actually having the condition is only about 9%. In 10,000 people, 100 are sick and 90 of those test positive, but 891 healthy people also test positive. So of 981 positives, just 90 are real. When the thing you are looking for is rare, even a good test produces mostly false alarms."

**Key point**

**P(A | B) is a share inside the group where B is true, and Bayes' rule is how you turn P(B | A) into P(A | B).**

**Room check** `(30 sec)`

> **Ask:** "Is P(high | Yes) the same as P(Yes | high)?"
>
> **Answer:** No. The first is 6/7 (out of online restaurants); the second is 6/8 (out of high-rated restaurants). The condition changes the denominator.

**Student try** `(3 min)`

Compute P(online_order is Yes | rating is below 4.0), that is, among the low-rated restaurants, the share that accept online orders.

Success: Prints `0.25` (1 of the 4 low-rated restaurants).

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: instead of one probability at a time, we look at the whole spread of probabilities for every possible outcome. That spread is called a distribution."

---

## SEGMENT 3 — Discrete Distributions `(18 min)`

**Hook-in** `(30 sec)`

"So far we asked about one event at a time. Now we list the probability of every possible count, side by side."

**Concept** `(4 min)`

Analogy: A school notice board lists how many students scored 0, 1, 2, ... marks out of 5, with a column for the share of the class at each score. Add the shares and you get 100%. A discrete distribution is that list, for chance.

**A discrete distribution lists every possible whole-number outcome with its probability, the probabilities add to 1, and the expected value is the outcome averaged by those probabilities.**

Why it matters: Counts, such as orders per hour, clicks per ad, or defects per batch, are everywhere, and each has a distribution you can reason about.

**Implementation / Demonstration** `(8 min)`

First, read a discrete distribution from real data. Here are hourly order counts for 20 hours.

```python
hourly = pd.Series([3, 5, 2, 4, 6, 3, 4, 5, 2, 3, 4, 4, 7, 3, 5, 4, 2, 6, 4, 3])

pmf = hourly.value_counts(normalize=True).sort_index()
print(pmf.round(2))
print(round(pmf.sum(), 2))
print("mean:", hourly.mean(), " P(4 or more):", round((hourly >= 4).mean(), 2))
```

Expected:
```
2    0.15
3    0.25
4    0.30
5    0.15
6    0.10
7    0.05
Name: proportion, dtype: float64
1.0
mean: 3.95  P(4 or more): 0.6
```

Say: "`value_counts(normalize=True)` is an empirical distribution: the share of hours with each count. The shares add to 1. In 20 hours, 4 orders happened most often (6 times, 0.30). The mean is 3.95 orders an hour."

Second, a named discrete distribution: the binomial. Each of 5 customers orders online with probability 0.6, independently. How many order online? The formula is `P(k) = C(n, k) * p^k * (1-p)^(n-k)`.

```python
n_, p_ = 5, 0.6
pmf_b = [math.comb(n_, k) * p_**k * (1 - p_)**(n_ - k) for k in range(n_ + 1)]
for k, pr in enumerate(pmf_b):
    print(k, round(pr, 4))
print("sum:", round(sum(pmf_b), 4))
print("expected value:", round(sum(k * pr for k, pr in enumerate(pmf_b)), 2), "= n * p =", n_ * p_)

rng = np.random.default_rng(7)
sim = rng.binomial(n_, p_, size=20000)
print(np.round(np.bincount(sim, minlength=6) / 20000, 3))
```

Expected:
```
0 0.0102
1 0.0768
2 0.2304
3 0.3456
4 0.2592
5 0.0778
sum: 1.0
expected value: 3.0 = n * p = 3.0
[0.01  0.078 0.234 0.342 0.261 0.076]
```

Say: "By hand for k = 3: there are `C(5, 3) = 10` ways to pick which 3 customers order online, each with chance 0.6 cubed times 0.4 squared = 0.216 * 0.16 = 0.03456, so 10 * 0.03456 = 0.3456. The expected value of a binomial is simply n * p = 3. The simulated shares from 20,000 trials land close to the exact ones, so the formula and the simulation tell the same story."

**Key point**

**A discrete distribution is a list of outcomes and probabilities that sums to 1; the binomial counts successes in n independent tries.**

**Room check** `(30 sec)`

> **Ask:** "The probabilities in a discrete distribution add up to what number, and why?"
>
> **Answer:** 1, because exactly one of the listed outcomes must happen.

**Student try** `(3 min)`

Using `pmf_b`, print the probability that at least 4 of the 5 customers order online.

Success: Prints `0.337` (0.2592 + 0.0778).

---

## SEGMENT 4 — Continuous Distributions and the Normal Curve `(18 min)`

**Hook-in** `(30 sec)`

"Counts come in whole numbers. Heights, delivery times, and ratings do not: between 4.0 and 4.1 there are infinitely many values. That changes how we talk about probability."

**Concept** `(4 min)`

Analogy: A dart thrown at a wall will never hit one exact mathematical point, but it will land inside the red ring some share of the time. For smooth measurements we stop asking "what is the chance of exactly this value" and ask "what is the chance of landing in this range".

**A continuous distribution describes a measurement that can take any value in a range, probability is the area under its density curve between two values, and the normal distribution is the symmetric bell curve defined by a mean and a standard deviation.**

Why it matters: Errors, heights, test scores, and averages of many things tend to be bell-shaped, and the normal curve lets you turn "how far from average" into a probability.

**Implementation / Demonstration** `(8 min)`

Formulas: the z-score `z = (x - mean) / std` from the last session, and the normal cumulative probability `P(X <= x) = 0.5 * (1 + erf(z / sqrt(2)))`, where `erf` is built into Python's `math` module.

```python
def norm_cdf(x, mean=0.0, std=1.0):
    z = (x - mean) / std
    return 0.5 * (1 + math.erf(z / math.sqrt(2)))

print(round(norm_cdf(0), 4))
print(round(norm_cdf(1) - norm_cdf(-1), 4))
print(round(norm_cdf(2) - norm_cdf(-2), 4))
print(round(norm_cdf(3) - norm_cdf(-3), 4))

print("P(3.7 < rating < 4.3):", round(norm_cdf(4.3, 4.0, 0.3) - norm_cdf(3.7, 4.0, 0.3), 4))
print("P(rating > 4.6):", round(1 - norm_cdf(4.6, 4.0, 0.3), 4))
```

Expected:
```
0.5
0.6827
0.9545
0.9973
P(3.7 < rating < 4.3): 0.6827
P(rating > 4.6): 0.0228
```

Say: "The `cdf` gives the area to the left of a value. Half the area lies below the mean, so `norm_cdf(0)` is 0.5. The three differences are the famous 68-95-99.7 rule: about 68% of values lie within 1 standard deviation of the mean, 95% within 2, and 99.7% within 3. If ratings have mean 4.0 and std 0.3, then 3.7 to 4.3 is exactly one std either side, so the chance is 0.6827. And a rating above 4.6 is 2 stds up, a rare event of about 2.3%."

Now check it against data. We generate 1,000 ratings from a normal curve with a seeded generator, then confirm the rule, and also show a skewed variable and how a log repairs it.

```python
rng = np.random.default_rng(11)
r = rng.normal(4.0, 0.3, size=1000)
print(round(r.mean(), 3), round(r.std(), 3))
for k in [1, 2, 3]:
    inside = (np.abs(r - r.mean()) <= k * r.std()).mean()
    print(k, "std:", round(float(inside), 3))

counts, edges = np.histogram(r, bins=[2.8, 3.4, 3.7, 4.0, 4.3, 4.6, 5.2])
print(counts)

votes = rng.lognormal(mean=6.0, sigma=1.0, size=1000)
print("votes mean/median:", round(votes.mean()), round(float(np.median(votes))))
lv = np.log(votes)
print("log mean/median:", round(lv.mean(), 2), round(float(np.median(lv)), 2))
```

Expected:
```
4.005 0.3
1 std: 0.676
2 std: 0.952
3 std: 0.999
[ 21 145 317 356 134  27]
votes mean/median: 658 403
log mean/median: 6.0 6.0
```

Say: "The simulated ratings have mean close to 4.0 and std close to 0.3, and the shares inside 1, 2, and 3 stds sit near 0.68, 0.95, and 0.997 (here 0.676, 0.952, and 0.999). The histogram counts rise to a peak in the middle two bins and fall away on both sides: a bell. Votes are different: the mean sits well above the median, a right-skewed shape. Taking the log, as in the last session, pulls the mean and median together and makes it bell-shaped. When you read a distribution in real data, first ask: symmetric or skewed, one peak or two, and where is the centre."

**Key point**

**For a continuous variable, probability is area under the curve, and the normal curve turns a z-score into a probability.**

**Room check** `(30 sec)`

> **Ask:** "For a normal curve, roughly what share of values lie within 2 standard deviations of the mean?"
>
> **Answer:** About 95%.

**Student try** `(3 min)`

With mean 4.0 and std 0.3, compute the probability that a rating is above 4.3 using `norm_cdf`.

Success: Prints `0.1587`.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the three or four distributions that cover most real situations, and then the link to what a model means when it says 'I am 90% sure'."

---

## SEGMENT 5 — Common Distributions and Model Confidence `(18 min)`

**Hook-in** `(30 sec)`

"Back in Segment 3 the hourly orders averaged 3.95. There is a named distribution built exactly for counts like that, and we meet it now."

**Concept** `(4 min)`

Analogy: Cooking has a few mother sauces, and most dishes are one of them with a twist. Statistics has a few mother distributions. If you can tell which one a variable resembles, you already know a lot about its behaviour.

**The common distributions each fit a situation: uniform when every value is equally likely, binomial for successes in n tries, Poisson for event counts in a fixed interval, and normal for measurements and averages; a model expresses confidence by outputting probabilities that add to 1.**

Why it matters: Naming the right distribution lets you predict, simulate, and spot anything that does not fit.

**Implementation / Demonstration** `(8 min)`

Poisson formula: `P(k) = e^(-lambda) * lambda^k / k!`, where lambda is the average count per interval. Compare it with the real hourly counts from Segment 3.

```python
lam = hourly.mean()
emp = hourly.value_counts(normalize=True).reindex(range(8), fill_value=0)
poi = pd.Series([math.exp(-lam) * lam**k / math.factorial(k) for k in range(8)])

print(pd.DataFrame({"empirical": emp.round(3), "poisson": poi.round(3)}))
print("P(0 orders in an hour):", round(math.exp(-lam), 4))
```

Expected:
```
   empirical  poisson
0       0.00    0.019
1       0.00    0.076
2       0.15    0.150
3       0.25    0.198
4       0.30    0.195
5       0.15    0.154
6       0.10    0.102
7       0.05    0.057
P(0 orders in an hour): 0.0193
```

Say: "Both columns peak at 3 to 4 orders and fade out on either side, so a Poisson with lambda 3.95 is a sensible model for this variable. With only 20 hours the match is rough, which is normal. A Poisson also tells us that an hour with zero orders has about a 2% chance, useful for staffing or alerts."

The following table is the cheat sheet for the room. Read two rows aloud and skip the rest.

| Distribution | Shape | Typical use |
|---|---|---|
| Uniform | Flat | Random IDs, random shuffles, a fair die |
| Binomial | Count out of n | Customers who click, items that pass a check |
| Poisson | Counts per interval | Orders per hour, calls per minute |
| Normal | Bell curve | Measurement error, heights, averages |

Also worth knowing: the lognormal (skewed money and votes, shown in Segment 4) and the exponential (waiting time between events) complete the usual list.

Now confidence. A classifier gives a score for each class. Softmax turns scores into probabilities with `p_i = exp(s_i) / sum(exp(s_j))`, and a trustworthy model's 90% should be right about 90% of the time.

```python
def softmax(s):
    e = np.exp(s - np.max(s))
    return e / e.sum()

scores = np.array([2.0, 1.0, 0.1])
p = softmax(scores)
print(p.round(3), p.sum().round(1))
print(softmax(np.array([1.0, 1.0, 1.0])).round(3))

rng = np.random.default_rng(3)
n_cases = 1000
well_calibrated = rng.random(n_cases) < 0.90
over_confident = rng.random(n_cases) < 0.70
print("model A says 90%, is right:", well_calibrated.mean())
print("model B says 90%, is right:", over_confident.mean())
```

Expected:
```
[0.659 0.242 0.099] 1.0
[0.333 0.333 0.333]
model A says 90%, is right: 0.913
model B says 90%, is right: 0.69
```

Say: "The scores 2.0, 1.0, 0.1 become 0.659, 0.242, 0.099: the biggest score gets the biggest share, and they add to 1. Equal scores give equal thirds, 'I do not know'. The subtraction of the maximum inside softmax is a safety trick that keeps `exp` from overflowing without changing the answer. The last four lines are a calibration check: both models claim 90% confidence on 1,000 cases, but model A is right 91.3% of the time and model B only 69.0%. Model B is overconfident, and in practice you would find that by checking its stated probabilities against what actually happened."

**Key point**

**A model's probability is only useful if it is calibrated: when it says 90%, it should be right about 90% of the time.**

**Room check** `(30 sec)`

> **Ask:** "A model outputs probabilities 0.5, 0.3, 0.2 for three classes. Do they make sense as confidence, and why?"
>
> **Answer:** Yes, they are all between 0 and 1 and add up to 1, with the model leaning towards the first class.

**Student try** `(3 min)`

Compute `softmax(np.array([3.0, 0.0, 0.0]))` and print it rounded to 3 decimals.

Success: Prints `[0.909 0.045 0.045]`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Confusing P(A | B) with P(B | A)

**Wrong:**
```python
# "6 of 8 high-rated are online" read as "6 of 8 online restaurants are high-rated"
```

**Right:**
```python
print(6 / 7)   # P(high | Yes), the denominator is the online restaurants
```

**Why it matters:** The condition decides the denominator; swapping them can change the answer from 86% to 75%, or from 9% to 90% as in the medical test.

### Mistake 2: Assuming events are independent

**Wrong:**
```python
p_both = p_yes * p_high   # 0.3889, but the data shows 0.5
```

**Right:**
```python
p_both = ((df["online_order"] == "Yes") & df["high"]).mean()   # 0.5
```

**Why it matters:** Multiplying probabilities is only valid for independent events. Check with the data first.

### Mistake 3: Ignoring the base rate

**Wrong:**
```python
# "The test is 90% accurate, so a positive means I am 90% likely to be sick"
```

**Right:**
```python
print(round(0.9 * 0.01 / (0.9 * 0.01 + 0.09 * 0.99), 4))   # 0.0917
```

**Why it matters:** When the condition is rare, most positives are false alarms. Always combine the test accuracy with how common the condition is.

### Mistake 4: Asking for the probability of one exact continuous value

**Wrong:**
```python
# "What is P(rating == 4.0000) for a normal curve?"
```

**Right:**
```python
print(round(norm_cdf(4.05, 4.0, 0.3) - norm_cdf(3.95, 4.0, 0.3), 4))   # a range
```

**Why it matters:** A single point has zero area. Ask about a range, such as 3.95 to 4.05.

### Mistake 5: Reading a probability as a guarantee

**Wrong:**
```python
# "The model said 95%, so it cannot be wrong"
```

**Right:**
```python
# 95% means about 1 in 20 such predictions will still be wrong
```

**Why it matters:** Probabilities describe long-run shares, not certainty for a single case.

**Live room check:**

> **Ask:** "A test is 99% accurate and a condition affects 1 in 10,000 people. You test positive. Is the chance you have it closer to 99% or to 1%?"
>
> **Answer:** Much closer to 1%. In 10,000 people about 1 is sick, but roughly 100 healthy people test positive too, so a positive is mostly a false alarm.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Reason about uncertainty with basic and conditional probability | A probability is a share between 0 and 1; P(A \| B) is the share of A inside the group where B is true; Bayes' rule flips the condition and needs the base rate. |
| Read discrete and continuous distributions in real datasets | Discrete: outcomes and probabilities that sum to 1, read with `value_counts(normalize=True)`. Continuous: probability is area, and shape (symmetric or skewed) comes first. |
| Recognise common distributions and where they appear in practice | Uniform, binomial, Poisson, and normal each match a situation; a log can turn a skewed variable into a bell. |
| Connect probability to how models express confidence | Softmax turns scores into probabilities that sum to 1; trust them only when they are calibrated. |

Quick fire (2 min, cold-call): "What must probabilities of all outcomes add up to? What does the word 'given' do to the denominator? Which distribution fits orders per hour? What does a calibrated 90% mean?"

**Path forward:**
Sampling and Estimation — You can now describe how likely things are when the whole picture is known. Next we deal with the usual real situation, where we see only a sample, and ask why samples can mislead, how uncertain our estimates are, and how to report numbers honestly.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Always do the counting version by hand first (8 out of 12) before the formula, so the formula feels like a shortcut.
- The medical-test example surprises most students. Let them guess first, then show the 10,000-person table.
- Do not let "linked" turn into "causes". Say it every time the crosstab appears.
- Outputs were generated with NumPy 2.x and Pandas 3.x using the seeds shown; other versions may differ in the simulated numbers.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install numpy pandas`
- [ ] Setup cell with `df` pasted at the top of the notebook
- [ ] `norm_cdf` defined in Segment 4 and kept for later cells
- [ ] `hourly` defined in Segment 3 and kept for Segment 5

### Timing Contingencies

- Running short: Skip the die simulation in Segment 1 and the calibration check in Segment 5.
- Running ahead: Compute `rng.poisson(3.95, 20000)` and compare its shares to the Poisson column, or ask students to compute P(high | Yes) with `groupby`.

### Answer Key

- S1 Student try: `print(round((df["online_order"] == "No").mean(), 4))` prints `0.4167`.
- S2 Student try: `low = df[~df["high"]]; print((low["online_order"] == "Yes").mean())` prints `0.25`.
- S3 Student try: `print(round(sum(pmf_b[4:]), 3))` prints `0.337`.
- S4 Student try: `print(round(1 - norm_cdf(4.3, 4.0, 0.3), 4))` prints `0.1587`.
- S5 Student try: `print(softmax(np.array([3.0, 0.0, 0.0])).round(3))` prints `[0.909 0.045 0.045]`.
- Room checks: S1 0.3333; S2 no (6/7 versus 6/8); S3 sums to 1; S4 about 95%; S5 yes, valid probabilities that add to 1.
- Mistake room check: closer to 1%. About 1 sick person and about 100 false positives per 10,000.

### Glossary

- **Probability:** A number from 0 to 1 measuring how likely an event is.
- **Complement:** The event "A does not happen"; its probability is 1 - P(A).
- **Conditional probability:** The probability of A given that B is true.
- **Independent events:** Events where knowing one does not change the chance of the other.
- **Bayes' rule:** Flips a conditional probability using the base rate.
- **Base rate:** How common something is overall.
- **Distribution:** The spread of probability over all possible outcomes.
- **Discrete / continuous:** Whole-number outcomes versus any value in a range.
- **Expected value:** The probability-weighted average outcome.
- **Normal distribution:** The symmetric bell curve set by a mean and standard deviation.
- **Skew:** Lopsidedness, with a long tail on one side.
- **Softmax:** Turns scores into probabilities that add to 1.
- **Calibration:** Stated confidence matching real long-run accuracy.

### Recap Quiz (10 questions)

1. Out of 20 emails, 5 are spam. What is the probability that a random email is not spam?
2. What is the mean of a column of True and False values?
3. If P(A and B) = 0.2 and P(B) = 0.5, what is P(A | B)?
4. Why is P(high | Yes) usually different from P(Yes | high)?
5. A rare condition has a 1% base rate. Why do accurate tests still give many false alarms?
6. What must the probabilities of a discrete distribution add up to?
7. What is the expected number of online orders among 10 customers who each order online with probability 0.3?
8. About what share of a normal distribution lies within 1 standard deviation of the mean?
9. Which common distribution fits "number of calls per minute"?
10. A model says 80% on 100 predictions and is right 60 times. What is wrong?

**Quiz answers:** 1) 0.75. 2) The share of True values, which is a probability. 3) 0.2 / 0.5 = 0.4. 4) The denominators differ: one counts online restaurants, the other counts high-rated ones. 5) Healthy people vastly outnumber sick ones, so even a small false-positive rate produces more false alarms than true cases. 6) 1. 7) 10 * 0.3 = 3. 8) About 68%. 9) Poisson. 10) It is overconfident: it claims 80% but is right only 60% of the time, so it is not calibrated.
