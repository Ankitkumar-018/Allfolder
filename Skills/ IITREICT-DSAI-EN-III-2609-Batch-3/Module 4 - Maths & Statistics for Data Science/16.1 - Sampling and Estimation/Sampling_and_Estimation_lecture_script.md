# Instructor Reference: Session 16.1 — Sampling and Estimation

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Mixed (concept + code) | Tools: Python 3, NumPy, Pandas | Prior: Probability and Distributions | Next: Hypothesis Testing, A/B Testing, and Correlation vs Causation | Visual load: Medium

**Goal:** Get students to explain why a sample can mislead, separate parameters from estimates, judge reliability from sample size and variability, and report a number with its uncertainty.

**Student profile:** Can compute means and standard deviations in NumPy and Pandas and has just met probability and distributions, but treats every number computed from a dataset as "the truth".

**Key outcome:** By the end, every student can draw samples from a known population, show that estimates move from sample to sample, build a 95% interval for a mean, and write an honest one-line report such as "34.5 min (95% CI 30.9 to 38.1, n=50)".

| Block | Minutes |
|---|---|
| Segment 1 — Population vs Sample, Parameter vs Estimate | 18 |
| Segment 2 — Why Samples Mislead: Variation and Bias | 18 |
| Break 1 | 5 |
| Segment 3 — Sample Size and Variability: Standard Error | 18 |
| Segment 4 — Confidence Intervals and the Bootstrap | 18 |
| Break 2 | 5 |
| Segment 5 — Communicating Uncertainty Honestly | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** We cheat on purpose. We build a "whole world" of 10,000 delivery times (in minutes) so that we know the true answer and can watch samples miss it. Paste this at the top of the notebook. Every later block starts with its own seed, so outputs match no matter the run order.

```python
import numpy as np
import pandas as pd

# The "whole world": delivery times (minutes) of all 10,000 orders a company ever delivered
pop_rng = np.random.default_rng(2026)
population = pop_rng.gamma(shape=9, scale=4.0, size=10000).round(1)
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — Population vs Sample, Parameter vs Estimate `(18 min)`

> Instructor note: In 15.2 students read distributions and computed means and standard deviations. Name it: those numbers were always computed from some dataset; today we ask how much that dataset can be trusted.

**Hook-in** `(30 sec)`

"Last session you drew distributions of delivery times and read off a mean. Today's question: is that mean the truth, or just the mean of the rows you happened to have?"

**Concept** `(4 min)`

Analogy: A cook tastes one spoon of soup to judge the whole pot. The pot is the population, the spoon is the sample, and the verdict "needs salt" is an estimate. If the spoon came from the top without stirring, the verdict can be wrong even though the cook tasted carefully.

**A population is every unit you care about, a sample is the part of it you actually observe, a parameter is the true number for the population, and an estimate is the number you compute from the sample to guess the parameter.**

Why it matters: Almost every dataset you will ever get is a sample, so every average you report is an estimate, not a fact.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Population: all 10,000 orders<br/>parameter: true mean"] -->|"draw a sample"| B["Sample: 50 orders"]
    B -->|"compute"| C["Estimate: sample mean"]
    C -.->|"guesses"| A
```

> **Say while pointing:** "We go down from the population to a sample, compute an estimate, and the dotted arrow shows the estimate is only ever a guess about the parameter."

**Implementation / Demonstration** `(8 min)`

```python
# Block 1a: parameters
print("N orders:", len(population))
print("Population mean (parameter):", round(population.mean(), 2))
print("Population std (parameter):", round(population.std(), 2))

# Block 1b: one sample gives an estimate
rng = np.random.default_rng(1)
sample = rng.choice(population, size=50, replace=False)
print("Sample mean (estimate):", round(sample.mean(), 2))
print("Gap from truth:", round(sample.mean() - population.mean(), 2))

# Block 1c: five more samples, five different estimates
for i in range(5):
    s = rng.choice(population, size=50, replace=False)
    print("Sample", i + 1, "mean:", round(s.mean(), 2))

# Block 1d: hand-checkable tiny world
tiny = np.array([20, 30, 40, 50, 60, 70])
print("Tiny population mean:", tiny.mean())
from itertools import combinations
means = [np.mean(c) for c in combinations(tiny, 2)]
print("Number of possible samples of 2:", len(means))
print("Smallest and largest sample mean:", min(means), max(means))
print("Average of all sample means:", np.mean(means))
```

Expected:
```
N orders: 10000
Population mean (parameter): 35.88
Population std (parameter): 11.91
Sample mean (estimate): 35.82
Gap from truth: -0.05
Sample 1 mean: 37.38
Sample 2 mean: 35.68
Sample 3 mean: 36.57
Sample 4 mean: 36.26
Sample 5 mean: 37.16
Tiny population mean: 45.0
Number of possible samples of 2: 15
Smallest and largest sample mean: 25.0 65.0
Average of all sample means: 45.0
```

Say: "The parameter is 35.88 minutes and it is fixed. In real life nobody can see it. Our first sample guessed 35.82, which was lucky. The next five guesses are all different, from 35.68 to 37.38, and nothing was wrong with the code: that wobble is called sampling variation. Now the tiny world, which you can check by hand: six orders of 20, 30, 40, 50, 60, 70 minutes, mean 45. There are 15 possible samples of two. The luckiest is 45, but the smallest sample mean is 25 (20 and 30) and the largest is 65 (60 and 70). Yet the average of all 15 sample means is exactly 45. So the sample mean is not wrong on average, it is just off by some amount on any one draw."

**Key point**

**A parameter is fixed and unknown; an estimate is computed from your sample and changes every time you sample.**

**Room check** `(30 sec)`

> **Ask:** "You compute the mean rating of 200 reviews of one restaurant. Is that number a parameter or an estimate, and of what?"
>
> **Answer:** An estimate, of the mean rating the restaurant would get from all customers (the population).

**Student try** `(3 min)`

Draw one sample of 20 delivery times with `np.random.default_rng(6).choice(population, size=20, replace=False)`. Print its mean and how far it is from the population mean.

Success: Prints a mean of `36.42` and a gap of `0.54`. Change the seed to see a different estimate.

---

## SEGMENT 2 — Why Samples Mislead: Variation and Bias `(18 min)`

**Hook-in** `(30 sec)`

"Five samples gave five answers. Two different things can go wrong: the answers can scatter by luck, or they can all lean the same wrong way."

**Concept** `(4 min)`

Analogy: Two archers shoot at a target. One archer's arrows land all around the bullseye, spread out but centred. The other's arrows land in a tight cluster, but in the top-left corner because the sight is bent. The first has random error, the second has bias.

**Sampling variation is the random scatter of estimates around the truth that comes from sampling by chance, and bias is a systematic lean away from the truth caused by how the sample was selected.**

Why it matters: More data shrinks variation but never fixes bias, and this is where uncertainty comes from in every report you will read.

**Implementation / Demonstration** `(8 min)`

```python
rng = np.random.default_rng(7)
means = np.array([rng.choice(population, size=30, replace=False).mean() for _ in range(1000)])
print("Mean of 1000 sample means:", round(means.mean(), 2))
print("Smallest / largest:", round(means.min(), 2), round(means.max(), 2))
print("Std of sample means:", round(means.std(), 2))
print("Share of samples off by more than 3 minutes:", np.mean(np.abs(means - population.mean()) > 3))

# Biased sample: faster orders are more likely to answer the survey
w = 1 / population
p = w / w.sum()
for n in [30, 300, 3000]:
    bm = np.array([rng.choice(population, size=n, replace=False, p=p).mean() for _ in range(50)])
    print("Biased survey, n =", n, "-> average estimate:", round(bm.mean(), 2), "| truth:", round(population.mean(), 2))
```

Expected:
```
Mean of 1000 sample means: 35.79
Smallest / largest: 29.83 43.86
Std of sample means: 2.2
Share of samples off by more than 3 minutes: 0.169
Biased survey, n = 30 -> average estimate: 31.42 | truth: 35.88
Biased survey, n = 300 -> average estimate: 32.15 | truth: 35.88
Biased survey, n = 3000 -> average estimate: 32.63 | truth: 35.88
```

Say: "We took 1000 random samples of 30 orders. Their average is 35.79, almost exactly the truth, so random sampling is fair on average. But single samples ranged from 29.83 to 43.86, and about 17 percent missed by more than 3 minutes. That is sampling variation. Now the survey. Customers who got fast deliveries are more likely to answer, which we model with weights of 1 over the delivery time. The estimate sits around 31 to 32 minutes, and look at the pattern: a sample 100 times bigger, 3000 instead of 30, is still wrong by about 3 minutes. Size did not fix it. Bias is about how you collect, not how much you collect. Real examples are surveys answered only by happy customers, or app data that only includes people who installed the app."

**Key point**

**Random error shrinks as the sample grows, but bias does not, so fix how you sample before you ask for more data.**

**Room check** `(30 sec)`

> **Ask:** "A food app asks for a rating only after a successful delivery. The average rating is 4.6. Which error is this worry about, variation or bias?"
>
> **Answer:** Bias: unhappy customers with failed deliveries are never asked, so even a huge sample leans high.

**Student try** `(3 min)`

Pretend a survey only reaches orders under 30 minutes. Print `population[population < 30].mean()`, the true mean, and how many orders qualify.

Success: Prints about `23.74` against a true mean of `35.88`, with `3425` orders qualifying.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: we saw samples of 30 scatter by about 2.2 minutes. How does that scatter change if we take 10 or 640? There is a clean rule."

---

## SEGMENT 3 — Sample Size and Variability: Standard Error `(18 min)`

**Hook-in** `(30 sec)`

"Before the break the sample means scattered with a spread of 2.2 at n = 30. Let's find what controls that number."

**Concept** `(4 min)`

Analogy: Judging a cricketer from one innings is risky; from fifty innings it is safe. And a batter who scores 40 every time needs fewer innings to judge than one who swings between 0 and 150. More innings and steadier scores both make the verdict trustworthy.

**The standard error is the standard deviation of the sample mean, estimated as s divided by the square root of n, so it shrinks as the sample grows and grows as the data gets more variable.**

Formula 1: `SE = s / sqrt(n)`. Worked by hand: with s = 11.91 and n = 100, SE = 11.91 / 10 = 1.19.

Why it matters: This one formula tells you how much to trust any average, and why four times the data only halves the error.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Spread of the data (s)"] --> C["Standard error = s / sqrt(n)"]
    B["Sample size (n)"] --> C
    C --> D["How much the mean wobbles"]
```

> **Say while pointing:** "Two things feed the formula: spread on top pushes the wobble up, and sample size under the square root pulls it down."

**Implementation / Demonstration** `(8 min)`

```python
rng = np.random.default_rng(11)
print("n    spread of means   s/sqrt(n)")
for n in [10, 40, 160, 640]:
    m = np.array([rng.choice(population, size=n, replace=False).mean() for _ in range(1000)])
    print(f"{n:<4} {m.std():>14.2f} {population.std()/np.sqrt(n):>11.2f}")

# Variability matters too
calm = np.full(10000, 36.0) + np.random.default_rng(3).normal(0, 2, 10000)
wild = np.full(10000, 36.0) + np.random.default_rng(3).normal(0, 20, 10000)
for name, pop in [("calm", calm), ("wild", wild)]:
    m = np.array([rng.choice(pop, size=40, replace=False).mean() for _ in range(1000)])
    print(name, "population std:", round(pop.std(), 1), "| spread of means at n=40:", round(m.std(), 2))

# one sample: estimate SE from the sample itself
s = rng.choice(population, size=100, replace=False)
se = s.std(ddof=1) / np.sqrt(len(s))
print("Sample mean:", round(s.mean(), 2), "| estimated SE:", round(se, 2))
```

Expected:
```
n    spread of means   s/sqrt(n)
10             3.81        3.77
40             1.92        1.88
160            0.91        0.94
640            0.46        0.47
calm population std: 2.0 | spread of means at n=40: 0.31
wild population std: 20.1 | spread of means at n=40: 3.19
Sample mean: 36.02 | estimated SE: 1.05
```

Say: "The middle column is what we measured by brute force: take 1000 samples, look at the spread of their means. The right column is the formula. They agree. Look at the jumps: n goes 10, 40, 160, 640, each time four times bigger, and the wobble roughly halves each time: 3.8, 1.9, 0.9, 0.46. That is the square root at work. To halve your error you need four times the data. Then the calm and wild worlds: same size, same centre, but 10 times the spread in the data gives about 10 times the wobble in the mean. The last line is what you do in real life: you have one sample, no population, so you plug the sample's own standard deviation into the formula. `ddof=1` is the usual sample correction. The estimated SE of 1.05 says our mean of 36.02 is probably within a minute or two of the truth."

**Key point**

**Reliability depends on two things: more data lowers the standard error, but only slowly, and noisier data raises it.**

**Room check** `(30 sec)`

> **Ask:** "A team has 100 reviews and wants the margin of error cut in half. How many reviews do they need?"
>
> **Answer:** 400, because error shrinks with the square root of n, so half the error needs four times the data.

**Student try** `(3 min)`

Using the population standard deviation, compute `population.std() / np.sqrt(n)` for n = 25 and n = 100 and round to 2 decimals.

Success: Prints `2.38` for n = 25 and `1.19` for n = 100.

---

## SEGMENT 4 — Confidence Intervals and the Bootstrap `(18 min)`

**Hook-in** `(30 sec)`

"A standard error of 1.05 is useful, but a manager wants a range: 'between what and what is the true average?'"

**Concept** `(4 min)`

Analogy: A weather forecast says "tomorrow's high will be 33, give or take 2". You do not expect exactly 33; you expect something in a band, and the band is narrower on days with more reliable data. A confidence interval is that band for a statistic.

**A 95% confidence interval is a range built from the sample, estimate plus or minus about 1.96 standard errors, from a method that captures the true parameter in about 95 out of 100 repeated samples.**

Formula 2: `CI = mean ± 1.96 × SE`. The bootstrap gets an interval without a formula by resampling your own sample with replacement many times and reading the middle 95% of the resulting estimates.

Why it matters: The interval is the honest way to show "how sure" next to any estimate, and the bootstrap works for medians and other statistics that have no easy formula.

**Implementation / Demonstration** `(8 min)`

```python
rng = np.random.default_rng(21)
sample = rng.choice(population, size=100, replace=False)
mean = sample.mean()
se = sample.std(ddof=1) / np.sqrt(len(sample))
low, high = mean - 1.96 * se, mean + 1.96 * se
print(f"Mean {mean:.2f}, 95% CI ({low:.2f}, {high:.2f}), width {high-low:.2f}")
print("Does the interval contain the true mean?", low <= population.mean() <= high)

# Coverage: repeat 1000 times
hits = 0
for _ in range(1000):
    s = rng.choice(population, size=100, replace=False)
    m, e = s.mean(), s.std(ddof=1) / np.sqrt(100)
    hits += (m - 1.96 * e <= population.mean() <= m + 1.96 * e)
print("Intervals that caught the true mean:", hits, "out of 1000")

# Bootstrap: resample the sample itself
boot = np.array([rng.choice(sample, size=len(sample), replace=True).mean() for _ in range(5000)])
print("Bootstrap 95% interval for the mean:", np.percentile(boot, [2.5, 97.5]).round(2))
boot_med = np.array([np.median(rng.choice(sample, size=len(sample), replace=True)) for _ in range(5000)])
print("Sample median:", round(np.median(sample), 2), "| bootstrap 95% interval:", np.percentile(boot_med, [2.5, 97.5]).round(2))

# Bigger n narrows the interval
for n in [25, 100, 400]:
    s = rng.choice(population, size=n, replace=False)
    e = s.std(ddof=1) / np.sqrt(n)
    print("n =", n, "-> margin of error:", round(1.96 * e, 2))
```

Expected:
```
Mean 34.98, 95% CI (32.98, 36.98), width 4.00
Does the interval contain the true mean? True
Intervals that caught the true mean: 949 out of 1000
Bootstrap 95% interval for the mean: [33.01 36.94]
Sample median: 34.85 | bootstrap 95% interval: [32.2 37.6]
n = 25 -> margin of error: 6.17
n = 100 -> margin of error: 2.36
n = 400 -> margin of error: 1.18
```

Say: "One sample of 100 orders gave a mean of 34.98 and an interval from 32.98 to 36.98. The true mean 35.88 is inside. Now the important idea: what does 95 percent mean? Not that this interval has a 95 percent chance, but that the method works about 95 times in 100. We repeated it 1000 times and 949 intervals caught the truth. Some miss, and you never know which. The bootstrap line gives almost the same interval, 33.01 to 36.94, with no formula: we reused the sample as a mini-population. That is why it also works for the median, which has no simple formula: median 34.85 with an interval of 32.2 to 37.6. Last, the margin of error: 6.17, 2.36, 1.18 as n goes 25, 100, 400. Same square root rule."

**Key point**

**A confidence interval is a range of believable values for the parameter, and a wider interval means less certainty, not a mistake.**

**Room check** `(30 sec)`

> **Ask:** "Our interval is 32.98 to 36.98 minutes. Can we say there is a 95% chance the true mean is in this exact interval?"
>
> **Answer:** Not strictly. The 95% describes the method over many repeated samples; this one interval either contains the truth or not. In practice, read it as "plausible range".

**Student try** `(3 min)`

Draw a sample of 36 with `np.random.default_rng(9)`, compute the mean, SE using `ddof=1`, and the 95% interval.

Success: Mean `36.12`, SE `1.9`, interval `32.39` to `39.84`.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: you can now compute uncertainty. The last skill is to put it in the sentence you send to your manager."

---

## SEGMENT 5 — Communicating Uncertainty Honestly `(18 min)`

**Hook-in** `(30 sec)`

"A bare '34.5 minutes' on a slide sounds certain. We just learned it is a guess with a wobble. Let's write the number the way it deserves."

**Concept** `(4 min)`

Analogy: A doctor who says "you have exactly 3 years left" is overclaiming. One who says "typically 2 to 5 years, based on 40 similar patients" is giving you something you can plan with. Honest reporting gives the number, the range, and the basis.

**Honest reporting states the estimate, its interval or margin of error, and the sample size, and does not claim differences that the intervals cannot support.**

Formula 3: for a proportion, `margin = 1.96 × sqrt(p(1-p)/n)`. Worked by hand: 31 of 50 satisfied gives p = 0.62, margin = 1.96 × sqrt(0.62 × 0.38 / 50) = 1.96 × 0.0686 = 0.13.

Why it matters: Decisions, from staffing to pricing, get made from your sentence, so your sentence must carry the right amount of doubt.

**Implementation / Demonstration** `(8 min)`

```python
rng = np.random.default_rng(5)
s = rng.choice(population, size=50, replace=False)
m, e = s.mean(), s.std(ddof=1) / np.sqrt(50)

print("Bare number:       ", round(m, 1))
print("Honest version:    ", f"{m:.1f} min (95% CI {m-1.96*e:.1f} to {m+1.96*e:.1f}, n=50)")

# Proportion: 31 of 50 customers said "satisfied"
k, n = 31, 50
p = k / n
moe = 1.96 * np.sqrt(p * (1 - p) / n)
print(f"Satisfied: {p:.0%} +/- {moe:.0%} (n={n})")

# Small groups are noisy
df = pd.DataFrame({"city": rng.choice(["Pune", "Delhi", "Mumbai", "Goa"], size=200, p=[0.4, 0.3, 0.25, 0.05]),
                   "mins": rng.choice(population, size=200, replace=False)})
g = df.groupby("city")["mins"].agg(["count", "mean", "std"])
g["margin"] = 1.96 * g["std"] / np.sqrt(g["count"])
print(g.round(1).sort_values("count", ascending=False))

# Do two intervals overlap?
a = g.loc["Pune"]; b = g.loc["Goa"]
print("Pune interval:", round(a["mean"]-a["margin"],1), "to", round(a["mean"]+a["margin"],1))
print("Goa interval: ", round(b["mean"]-b["margin"],1), "to", round(b["mean"]+b["margin"],1))
```

Expected:
```
Bare number:        34.5
Honest version:     34.5 min (95% CI 30.9 to 38.1, n=50)
Satisfied: 62% +/- 13% (n=50)
        count  mean   std  margin
city                             
Pune       85  36.4  12.1     2.6
Delhi      60  35.3  10.0     2.5
Mumbai     47  34.2   9.7     2.8
Goa         8  39.7   7.1     4.9
Pune interval: 33.8 to 39.0
Goa interval:  34.8 to 44.6
```

Say: "Same number, two sentences. The second one tells the reader how much to lean on it. Look at the 62 percent: with only 50 people the margin is 13 points, so the truth could be anywhere from about 49 to 75 percent. That is why 'satisfaction is 62%' is not a finding, it is a rough guess. The city table shows the second danger: Goa has 8 orders and a mean of 39.7, which looks like the slowest city, but its margin is 4.9 and its interval overlaps Pune's almost completely. Do not announce 'Goa is slower'. Say: 'Goa shows 39.7 but only 8 orders, too few to tell.' Overlapping intervals do not prove two groups are the same, but they warn you not to claim a difference. We test that properly next session. Also worth knowing: round sensibly, report n, and say how the sample was collected."

**Key point**

**Never report a bare number: give the estimate, the range, and the sample size, and say less when n is small.**

**Room check** `(30 sec)`

> **Ask:** "Your dashboard shows 'Goa: 39.7 min' from 8 orders and 'Pune: 36.4 min' from 85 orders. What do you add to the slide?"
>
> **Answer:** The n for each city and a margin or interval, and a note that Goa's estimate is too uncertain to rank.

**Student try** `(3 min)`

Of 40 customers, 18 said they would reorder. Compute the proportion and the margin of error and print `45% +/- 15% (n=40)`.

Success: Output reads `45% +/- 15% (n=40)`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Treating a sample statistic as the true value

**Wrong:**
```python
print("Average delivery time is", sample.mean())
```

**Right:**
```python
print(f"Average delivery time is about {sample.mean():.1f} min (95% CI {low:.1f} to {high:.1f}, n={len(sample)})")
```

**Why it matters:** A bare number hides the wobble, and readers act on it as if it were certain.

### Mistake 2: Thinking a bigger sample fixes a biased sample

**Wrong:**
```python
# "Our survey was skewed, so let's collect 10 times more responses the same way."
```

**Right:**
```python
# Change the collection method (random selection, follow up non-responders), then size matters.
```

**Why it matters:** In Segment 2, n = 3000 was still about 3 minutes off; more of a biased process only gives a more confident wrong answer.

### Mistake 3: Using the population formula on a sample

**Wrong:**
```python
sample.std() / np.sqrt(len(sample))
```

**Right:**
```python
sample.std(ddof=1) / np.sqrt(len(sample))
```

**Why it matters:** `np.std` divides by n by default, which slightly understates the spread for small samples; `ddof=1` is the sample version.

### Mistake 4: Reading "95% confidence" as "95% of the data"

**Wrong:**
```python
# "The interval is 33 to 37, so 95% of orders take between 33 and 37 minutes."
```

**Right:**
```python
# "We are fairly sure the AVERAGE is between 33 and 37; individual orders vary much more."
```

**Why it matters:** The interval is about the mean, not about single orders. The data here had a standard deviation of about 12, so single orders range from about 12 to 60.

### Mistake 5: Ranking small groups on their raw averages

**Wrong:**
```python
df.groupby("city")["mins"].mean().sort_values().head(1)   # "Fastest city!" (based on 8 orders)
```

**Right:**
```python
df.groupby("city")["mins"].agg(["count", "mean"])   # check n before ranking
```

**Why it matters:** Small groups produce extreme averages by chance alone, so the top and bottom of a ranking are often just the smallest groups.

**Live room check:**

> **Ask:** "A poll of 1,000,000 app users says 80% love the new feature. The app is only used by people who opted in to beta tests. Is the poll reliable? Why or why not?"
>
> **Answer:** No. The sampling error is tiny, but the sample is biased towards enthusiasts, so the 80% does not describe all users.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Explain why samples can mislead and how uncertainty arises | Random sampling scatters estimates by chance (sampling variation), and a flawed selection method adds bias that more data cannot fix. |
| Distinguish population from sample, and parameter from estimate | The population and its parameter are fixed and usually unseen; the sample and its estimate are what you have, and the estimate changes every draw. |
| Reason about the reliability of an insight from sample size and variability | `SE = s / sqrt(n)`: more data lowers the error slowly (four times the data halves it), and noisier data raises it. |
| Communicate uncertainty honestly in reported numbers | Report the estimate, a 95% interval or margin, and n; avoid ranking or claiming gaps that the intervals cannot support. |

Quick fire (2 min, cold-call): "Is the mean of your dataset a parameter or an estimate? What happens to the standard error if n goes from 100 to 400? Can a bigger sample cure bias? What three things go into an honest number?"

**Path forward:**
Hypothesis Testing, A/B Testing, and Correlation vs Causation — You can now say how much a single number wobbles. Next session asks the follow-up question: when two groups differ, is the gap real or just wobble? You will frame that as a hypothesis test, read an A/B test, and learn why a pattern in data does not always mean a cause.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- The key move is the known population: students see estimates miss a truth they can inspect. Do not skip Segment 1's repeated samples; the scatter is the lesson.
- Many beginners confuse "standard deviation of the data" with "standard error of the mean". Keep saying "spread of the data" versus "wobble of the mean".
- The 95% interpretation is subtle. Use the 949 out of 1000 coverage run as the evidence, and accept "plausible range" as the working reading.
- Keep formulas on screen only when used: SE, CI, and the proportion margin, one per segment. Hand-check each with a calculator.
- Outputs were generated with Python 3.14, NumPy 2.5, and Pandas 3.1. Seeds are fixed in every block; with other NumPy versions the random streams usually match for `default_rng`, but if a number differs slightly, say so and move on.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install numpy pandas`
- [ ] The `population` array pasted at the top of the notebook (Setup section)
- [ ] A calculator for the hand-checks (tiny world, SE for n = 100, the 62% margin)
- [ ] Segment code blocks prepared in separate cells

### Timing Contingencies

- Running short: Skip the "calm vs wild" comparison in Segment 3 and the bootstrap median in Segment 4.
- Running ahead: Show `rng.choice(population, size=50)` with `replace=True` versus `False`, or plot a histogram of the 1000 sample means to see the bell shape.

### Answer Key

Student tries
- S1: `s = np.random.default_rng(6).choice(population, size=20, replace=False)`; mean `36.42`, gap `0.54`.
- S2: `population[population < 30].mean()` gives `23.74`; `(population < 30).sum()` gives `3425`.
- S3: `population.std() / np.sqrt(25)` gives `2.38`; with 100 gives `1.19`.
- S4: with `default_rng(9)` and n = 36: mean `36.12`, SE `1.9`, interval `32.39` to `39.84`.
- S5: `p = 18/40`; margin `1.96 * np.sqrt(p*(1-p)/40)`; print `f"{p:.0%} +/- {moe:.0%} (n=40)"` gives `45% +/- 15% (n=40)`.

Room checks
- S1: an estimate of the restaurant's true mean rating. S2: bias. S3: 400 reviews. S4: not strictly; the 95% describes the method, read as a plausible range. S5: add n and margins, and flag Goa as too uncertain.
- Mistakes room check: not reliable; large but biased sample.

### Recap Quiz (10 questions, 5 min, for homework or a warm-up next time)

1. In "the average salary of all employees in a company is 52,000", is 52,000 a parameter or an estimate? (Parameter, if it covers every employee.)
2. In "we surveyed 200 employees and the average salary was 51,200", what is 51,200? (An estimate.)
3. Five samples of the same size give five different means. Is the code wrong? (No, this is sampling variation.)
4. Which error does a larger sample reduce: random variation or bias? (Random variation only.)
5. Give one example of a biased sampling method. (For example, surveying only people who answer a phone call during work hours.)
6. If s = 20 and n = 100, what is the standard error? (20 / 10 = 2.)
7. By what factor must n grow to cut the standard error to one third? (9 times.)
8. A 95% CI for the mean is 40 to 48. What is the point estimate, and what is the margin of error? (44 and 4.)
9. True or false: 95% of individual orders fall inside the 95% confidence interval for the mean. (False; it is about the mean only.)
10. A sample of 10 shows a "60% satisfied" result. Name one thing you add when reporting it. (The sample size and a margin of error, about 30 points here.)

### Glossary

- **Population:** All the units you care about.
- **Sample:** The part of the population you observe.
- **Parameter:** A true number describing the population.
- **Estimate:** A number computed from a sample to guess a parameter.
- **Sampling variation:** Random scatter of estimates from sample to sample.
- **Bias:** A systematic lean in estimates caused by how the sample was chosen.
- **Standard error:** The standard deviation of an estimate, such as the sample mean; `s / sqrt(n)`.
- **Confidence interval:** A range from a method that captures the parameter in a stated share of repeated samples.
- **Margin of error:** Half the width of the interval.
- **Bootstrap:** Resampling your own sample with replacement to see how the estimate wobbles.
