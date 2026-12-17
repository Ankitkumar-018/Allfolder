# Instructor Reference: Session 16.2 — Hypothesis Testing, A/B Testing, and Correlation vs Causation

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Mixed (concept + code) | Tools: Python 3, NumPy, Pandas, SciPy | Prior: Sampling and Estimation | Next: The ML Workflow and Problem Framing | Visual load: Medium

**Goal:** Get students to frame a hypothesis test, read a p-value correctly, interpret an A/B test without falling for the common traps, and tell correlation from causation.

**Student profile:** Can draw samples, compute a standard error and a 95% interval, and report an estimate with its uncertainty, but has never decided whether a difference between two groups is real.

**Key outcome:** By the end, every student can state a null and alternative hypothesis, run a test in SciPy, read an A/B result as "lift, interval, p-value", name at least three false conclusions, and write a limitations sentence for an analysis.

| Block | Minutes |
|---|---|
| Segment 1 — Framing a Hypothesis Test: Null, Alternative, p-value | 18 |
| Segment 2 — Comparing Two Groups: the t-test and Errors | 18 |
| Break 1 | 5 |
| Segment 3 — A/B Testing: Reading a Conversion Result | 18 |
| Segment 4 — False Conclusions in A/B Tests | 18 |
| Break 2 | 5 |
| Segment 5 — Correlation vs Causation and Honest Limitations | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Paste this at the top of the notebook. Every later block starts with its own seed so outputs match in any run order.

```python
import numpy as np
import pandas as pd
from scipy import stats
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — Framing a Hypothesis Test: Null, Alternative, p-value `(18 min)`

> Instructor note: Last session students learned that estimates wobble (standard error, intervals). Name it: a hypothesis test asks whether an observed result is bigger than that wobble can explain.

**Hook-in** `(30 sec)`

"In 16.1 we saw that every sample mean wobbles. So when a sample shows 75 percent on-time deliveries, is that a real improvement or just wobble?"

**Concept** `(4 min)`

Analogy: A court starts by assuming the accused is innocent. The prosecution must bring evidence so strong that innocence becomes hard to believe. A hypothesis test works the same way: assume "nothing special is going on", then ask how surprising the data would be in that world.

**A hypothesis test compares a null hypothesis (no effect, just chance) with an alternative hypothesis (a real effect), and the p-value is the probability of seeing a result at least this extreme if the null were true.**

Formula 1 (a rule, not algebra): reject the null if `p < alpha`, where alpha is a threshold chosen before the test, commonly 0.05.

Why it matters: This is the standard way analysts decide whether a difference is worth acting on instead of arguing from a single number.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Assume H0: nothing special"] --> B["Collect data, compute the statistic"]
    B --> C["p-value: how surprising under H0?"]
    C -->|"p small"| D["Reject H0"]
    C -->|"p not small"| E["Do not reject H0"]
```

> **Say while pointing:** "We start from the boring world on the left, measure how surprising our data is there, and the p-value decides which branch we take on the right."

**Implementation / Demonstration** `(8 min)`

```python
# Claim (H0): 50% of orders arrive on time. We sampled 20 orders; 15 were on time.
n, k = 20, 15
print("Observed on-time share:", k / n)

# Exact p-value: chance of 15 or more on-time out of 20 if H0 is true
p_one = stats.binom.sf(k - 1, n, 0.5)
print("P(15 or more | H0):", round(p_one, 4))

# Two-sided: as extreme in either direction (15+ or 5-)
p_two = stats.binomtest(k, n, 0.5).pvalue
print("Two-sided p-value:", round(p_two, 4))

# Same thing by simulation: run the H0 world 100,000 times
rng = np.random.default_rng(1)
sims = rng.binomial(n, 0.5, size=100000)
print("Simulated two-sided p:", np.mean((sims >= 15) | (sims <= 5)).round(4))

alpha = 0.05
print("Reject H0 at alpha 0.05?", p_two < alpha)
```

Expected:
```
Observed on-time share: 0.75
P(15 or more | H0): 0.0207
Two-sided p-value: 0.0414
Simulated two-sided p: 0.0414
Reject H0 at alpha 0.05? True
```

Say: "The null hypothesis H0 says the true on-time rate is 0.5, and the alternative H1 says it is not 0.5. If H0 were true, getting 15 or more on time out of 20 happens only about 2 percent of the time. We care about the other direction too, 5 or fewer, so the two-sided p-value doubles to 0.0414. The simulation shows what a p-value means: play out the boring world 100,000 times and count how often it produces something as extreme as ours. We got 0.0414 again. Since 0.0414 is below 0.05 we reject H0. But note what the p-value is not: it is not the chance that H0 is true, and it does not say how big or important the effect is."

**Key point**

**The p-value answers one question: if nothing were going on, how often would chance alone produce a result this extreme?**

**Room check** `(30 sec)`

> **Ask:** "A test gives p = 0.03. Is that the probability that the null hypothesis is true?"
>
> **Answer:** No. It is the probability of data this extreme if the null is true, not the probability of the null itself.

**Student try** `(3 min)`

Test the same claim (H0: 50% on time) with 12 on-time orders out of 16 using `stats.binomtest(12, 16, 0.5).pvalue`. Decide at alpha 0.05.

Success: Prints about `0.0768`, so you do not reject H0 even though 75% looks the same as before. Small samples give less evidence.

---

## SEGMENT 2 — Comparing Two Groups: the t-test and Errors `(18 min)`

**Hook-in** `(30 sec)`

"Counting on-time orders is one case. More often you compare two averages: delivery time on the old route versus a new route."

**Concept** `(4 min)`

Analogy: Two cooks claim their biryani cooking times differ. You time 60 pots from each. If the pots from each cook vary a lot anyway, a 6-minute gap in the averages may be nothing; if each cook is very consistent, a 6-minute gap is huge. The t-test measures the gap relative to the wobble.

**A two-sample t-test compares two means by dividing their difference by its standard error; a large t value, and so a small p-value, means the gap is hard to explain by chance, while the effect size tells you how big the gap is.**

Why it matters: Comparing two groups is the daily job of analysts, and the p-value alone never tells you whether the gap matters.

**Implementation / Demonstration** `(8 min)`

```python
rng = np.random.default_rng(42)
old_route = rng.normal(38, 10, 60).round(1)
new_route = rng.normal(34, 10, 60).round(1)
print("Old mean:", old_route.mean().round(2), "| New mean:", new_route.mean().round(2))
print("Difference:", (old_route.mean() - new_route.mean()).round(2))

t, p = stats.ttest_ind(old_route, new_route, equal_var=False)
print("t statistic:", round(t, 3), "| p-value:", f"{p:.6f}")

# Permutation test: shuffle the route labels, see how often chance alone matches
both = np.concatenate([old_route, new_route])
obs = old_route.mean() - new_route.mean()
diffs = []
for _ in range(10000):
    rng.shuffle(both)
    diffs.append(both[:60].mean() - both[60:].mean())
diffs = np.array(diffs)
print("Shuffles as extreme as the real gap:", int(np.sum(np.abs(diffs) >= abs(obs))), "out of 10000")

# Effect size
pooled = np.sqrt((old_route.var(ddof=1) + new_route.var(ddof=1)) / 2)
print("Cohen's d:", round(obs / pooled, 2))

# Type I error check: when H0 is true, how often do we wrongly reject?
wrong = 0
for _ in range(2000):
    a = rng.normal(36, 10, 60); b = rng.normal(36, 10, 60)
    wrong += stats.ttest_ind(a, b, equal_var=False).pvalue < 0.05
print("False alarms when no real difference:", wrong, "out of 2000")
```

Expected:
```
Old mean: 38.65 | New mean: 32.14
Difference: 6.52
t statistic: 4.586 | p-value: 0.000011
Shuffles as extreme as the real gap: 0 out of 10000
Cohen's d: 0.84
False alarms when no real difference: 79 out of 2000
```

Say: "The new route is 6.52 minutes faster on average. The null says the routes make no difference, the alternative says they do. The t statistic of 4.586 means the gap is over four standard errors wide, and the p-value is 0.000011, so we reject the null. The permutation test checks this without any formula: shuffle the route labels at random 10,000 times, and not one shuffle produced a gap as large as ours. Cohen's d of 0.84 is the effect size, the gap measured in standard deviations; around 0.2 is small, 0.5 medium, 0.8 large. Now errors. A Type I error is a false alarm: rejecting a true null. With alpha at 0.05 and no real difference, we raised the alarm 79 times in 2000, about 4 percent, close to the 5 percent we promised. A Type II error is the opposite, missing a real effect, and we will see it in Segment 4."

**Key point**

**A small p-value says the gap is unlikely to be chance; the effect size says whether it is big enough to care about.**

**Room check** `(30 sec)`

> **Ask:** "We set alpha to 0.05 and run 100 tests where nothing is going on. About how many false alarms do we expect?"
>
> **Answer:** About 5, because alpha is the false alarm rate when the null is true.

**Student try** `(3 min)`

Test whether `a = [30, 35, 40, 38, 42, 36]` and `b = [28, 31, 33, 30, 35, 29]` have different means with `stats.ttest_ind(a, b, equal_var=False)`.

Success: Prints a t statistic of about `2.883` and a p-value of about `0.0196` (means 36.83 and 31.0).

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: the same logic in the setting where you will meet it most, a company testing a new page against the old one. That is an A/B test."

---

## SEGMENT 3 — A/B Testing: Reading a Conversion Result `(18 min)`

**Hook-in** `(30 sec)`

"A product manager walks in: 'the new checkout page converted 14 percent and the old one 12. Ship it?' Your job is to read that result."

**Concept** `(4 min)`

Analogy: Two food stalls open on the same street on the same day, one with the old menu board and one with the new, and customers are assigned to a stall by a coin toss. Because the only planned difference is the board, a difference in sales can be credited to the board.

**An A/B test randomly splits users into a control group (A) and a variant group (B), then compares their outcome, such as the conversion rate, with a hypothesis test and an interval for the lift.**

Formula 2: `z = (pB - pA) / SE`, where SE uses the pooled conversion rate. The lift is `pB - pA` (absolute) or `(pB - pA) / pA` (relative).

Why it matters: Random assignment is what lets an A/B test say "this change caused the lift", which a plain before/after comparison cannot.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    U["All visitors"] -->|"random split"| A["A: old page"]
    U -->|"random split"| B["B: new page"]
    A --> C["Compare conversion rates"]
    B --> C
    C --> D["Lift, interval, p-value"]
```

> **Say while pointing:** "The random split at the left is the important part; after that the two arms differ only by the page, and we compare the rates on the right."

**Implementation / Demonstration** `(8 min)`

```python
# A/B test: old checkout page (A) vs new checkout page (B)
visitors = {"A": 2400, "B": 2400}
buyers = {"A": 288, "B": 336}
pa = buyers["A"] / visitors["A"]; pb = buyers["B"] / visitors["B"]
print("Conversion A:", round(pa, 4), "| B:", round(pb, 4))
print("Absolute lift:", round(pb - pa, 4), "| Relative lift:", f"{(pb - pa) / pa:.0%}")

# Two-proportion z-test
p_pool = (buyers["A"] + buyers["B"]) / (visitors["A"] + visitors["B"])
se = np.sqrt(p_pool * (1 - p_pool) * (1 / visitors["A"] + 1 / visitors["B"]))
z = (pb - pa) / se
p = 2 * stats.norm.sf(abs(z))
print("z:", round(z, 3), "| p-value:", round(p, 4))

# Cross-check with a chi-square test on the 2x2 table
table = [[buyers["A"], visitors["A"] - buyers["A"]], [buyers["B"], visitors["B"] - buyers["B"]]]
chi2, p2, _, _ = stats.chi2_contingency(table, correction=False)
print("Chi-square p-value:", round(p2, 4))

# 95% interval for the lift (unpooled standard error)
se_diff = np.sqrt(pa * (1 - pa) / visitors["A"] + pb * (1 - pb) / visitors["B"])
print("95% CI for lift:", round(pb - pa - 1.96 * se_diff, 4), "to", round(pb - pa + 1.96 * se_diff, 4))
```

Expected:
```
Conversion A: 0.12 | B: 0.14
Absolute lift: 0.02 | Relative lift: 17%
z: 2.06 | p-value: 0.0394
Chi-square p-value: 0.0394
95% CI for lift: 0.001 to 0.039
```

Say: "Read an A/B result in three parts: the lift, the interval, the p-value. The lift is 2 percentage points absolute, which sounds smaller than the 17 percent relative lift on a slide, so always say which one you mean. H0 says the pages convert equally. The z of 2.06 gives p = 0.0394, under 0.05, so we reject H0, and the chi-square test agrees to four decimals, which is a good cross-check. Now the interval, the part people skip: the 95 percent range for the true lift is 0.1 to 3.9 percentage points. Statistically the page works, but the interval starts near zero. It might be a tiny win or a good one. That is the honest message to the product manager: probably better, size uncertain."

**Key point**

**Read an A/B result as lift, interval, and p-value together, and always say whether the lift is absolute or relative.**

**Room check** `(30 sec)`

> **Ask:** "The 95% interval for the lift is 0.001 to 0.039. What does that tell the product manager about the size of the win?"
>
> **Answer:** The effect is probably positive but could be as small as 0.1 points or as large as about 4 points, so the size is uncertain.

**Student try** `(3 min)`

Version A had 200 buyers out of 1000 and version B had 230 out of 1000. Compute the pooled z-test p-value as in the demo.

Success: z is about `1.633` and p is about `0.1025`, so the 3-point lift is not statistically significant at 0.05.

---

## SEGMENT 4 — False Conclusions in A/B Tests `(18 min)`

**Hook-in** `(30 sec)`

"We rejected H0 at 0.0394. It is close to the line. What goes wrong when teams run many tests, peek early, or read too much into a p-value?"

**Concept** `(4 min)`

Analogy: Flip a coin ten times and call it lucky if you get seven heads. Do this for twenty coins and one of them will almost surely look lucky. If you only report the lucky coin, you have manufactured a result.

**A false conclusion in testing comes from using p-values outside their rules: running many tests, stopping when you like the answer, reading "not significant" as "no effect", or treating "significant" as "important".**

Formula 3: chance of at least one false alarm in m independent tests at alpha 0.05 is `1 - 0.95^m`. A simple fix is the Bonferroni threshold, `alpha / m`.

Why it matters: These four traps account for most of the "winning" experiments that vanish when rolled out.

**Implementation / Demonstration** `(8 min)`

```python
rng = np.random.default_rng(3)

# Trap 1: many tests, no real effect (20 A/A tests)
pvals = []
for _ in range(20):
    a = rng.normal(0, 1, 100); b = rng.normal(0, 1, 100)
    pvals.append(stats.ttest_ind(a, b).pvalue)
pvals = np.array(pvals)
print("Tests with p < 0.05 out of 20 (no real effect):", (pvals < 0.05).sum())
print("Chance of at least one false alarm in 20 tests:", round(1 - 0.95 ** 20, 2))
print("Bonferroni threshold:", 0.05 / 20)

# Trap 2: peeking. Check every 50 users and stop at the first p < 0.05
stopped = 0
for _ in range(500):
    a = rng.normal(0, 1, 1000); b = rng.normal(0, 1, 1000)
    for n in range(50, 1001, 50):
        if stats.ttest_ind(a[:n], b[:n]).pvalue < 0.05:
            stopped += 1
            break
print("Peeking: false wins out of 500 experiments:", stopped)

# Trap 3: not significant is not 'no effect' (small sample, real effect)
a = rng.normal(36, 10, 12); b = rng.normal(32, 10, 12)
print("Small test p-value:", round(stats.ttest_ind(a, b).pvalue, 3), "| true gap is 4 minutes")

# Trap 4: huge sample, tiny effect
a = rng.normal(36.0, 10, 200000); b = rng.normal(36.2, 10, 200000)
print("Huge test p-value:", f"{stats.ttest_ind(a, b).pvalue:.1e}", "| gap in minutes:", round(b.mean() - a.mean(), 2))
```

Expected:
```
Tests with p < 0.05 out of 20 (no real effect): 2
Chance of at least one false alarm in 20 tests: 0.64
Bonferroni threshold: 0.0025
Peeking: false wins out of 500 experiments: 138
Small test p-value: 0.253 | true gap is 4 minutes
Huge test p-value: 1.6e-09 | gap in minutes: 0.19
```

Say: "Trap 1, many tests: we ran 20 tests where nothing was going on and 2 came out 'significant'. With 20 tests the chance of at least one false alarm is 64 percent. If you test twenty button colours and report the winner, you probably report noise. Bonferroni divides alpha by the number of tests, here 0.0025. Trap 2, peeking: we looked every 50 users and stopped as soon as p dropped under 0.05. With no real effect, 138 of 500 experiments, 28 percent, declared a false win instead of 5 percent. Decide the sample size first and look once. Trap 3: a 4-minute real gap, but only 12 orders per group, gives p = 0.253. Not significant here means 'not enough data', not 'no effect'; that is a Type II error, a missed real effect. Trap 4: with 200,000 users per group, a gap of 0.19 minutes, about 11 seconds, is hugely significant at p = 1.6e-09, but nobody will care. Always ask for the effect size next to the p-value."

**Key point**

**A p-value is only trustworthy when you plan the test first, run it once, and read it next to the effect size.**

**Room check** `(30 sec)`

> **Ask:** "A team tests 10 landing-page ideas and one gives p = 0.04. The chance that at least one of 10 gives p < 0.05 by luck is about 40 percent. Do you ship the winner?"
>
> **Answer:** Not on that evidence alone. Adjust for 10 tests (threshold 0.005) or confirm the winner with a fresh test.

**Student try** `(3 min)`

Compute the chance of at least one false alarm in 10 independent tests at alpha 0.05 with `1 - 0.95 ** 10`, and the Bonferroni threshold.

Success: Prints about `0.4` and a threshold of `0.005`.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: even a perfect A/B test only covers what you changed. Most data we see was not randomised, and that is where correlation fools people."

---

## SEGMENT 5 — Correlation vs Causation and Honest Limitations `(18 min)`

**Hook-in** `(30 sec)`

"A news headline says people who buy umbrellas order more food. Does selling umbrellas make people order food? Let's check what the data can and cannot say."

**Concept** `(4 min)`

Analogy: Ice cream sales and drowning deaths rise together every summer. Ice cream does not cause drowning; hot weather drives both. The hidden third thing is the confounder.

**Correlation measures how two variables move together, a causal claim says that changing one would change the other, and a confounder is a third variable that drives both and creates a correlation without causation.**

Why it matters: Models and dashboards find correlations all the time, and acting on a non-causal one wastes money or causes harm; randomised experiments are the cleanest fix.

**Implementation / Demonstration** `(8 min)`

```python
rng = np.random.default_rng(8)
days = 120
rain = rng.binomial(1, 0.4, days)                 # 1 = rainy day
umbrellas = 20 + 30 * rain + rng.normal(0, 5, days)    # umbrella sales depend on rain
orders = 100 + 60 * rain + rng.normal(0, 15, days)     # food orders depend on rain
df = pd.DataFrame({"rain": rain, "umbrellas": umbrellas.round(0), "orders": orders.round(0)})

print("Correlation umbrellas vs orders:", round(df["umbrellas"].corr(df["orders"]), 2))
print(df.groupby("rain")[["umbrellas", "orders"]].mean().round(1))
for r in [0, 1]:
    sub = df[df["rain"] == r]
    print("Within rain =", r, "-> correlation:", round(sub["umbrellas"].corr(sub["orders"]), 2))

# Same strength of correlation, very different meaning
x = np.arange(1, 11)
y = x ** 2
print("Pearson on a curve:", round(np.corrcoef(x, y)[0, 1], 2))
z = np.array([-3, -2, -1, 0, 1, 2, 3]); w = z ** 2
print("Pearson on a perfect U:", round(np.corrcoef(z, w)[0, 1], 2))

# Randomisation breaks confounding: coin flip decides who gets a discount
n = 4000
loyal = rng.binomial(1, 0.5, n)
coupon = rng.binomial(1, 0.5, n)                  # random assignment
spend = 300 + 100 * loyal + 20 * coupon + rng.normal(0, 40, n)
d = pd.DataFrame({"loyal": loyal, "coupon": coupon, "spend": spend})
print(d.groupby("coupon")["spend"].mean().round(1))
print("Loyal share in each group:", d.groupby("coupon")["loyal"].mean().round(2).tolist())
```

Expected:
```
Correlation umbrellas vs orders: 0.86
      umbrellas  orders
rain                   
0          20.0    99.2
1          50.1   157.9
Within rain = 0 -> correlation: 0.14
Within rain = 1 -> correlation: 0.21
Pearson on a curve: 0.97
Pearson on a perfect U: 0.0
coupon
0    348.9
1    371.7
Name: spend, dtype: float64
Loyal share in each group: [0.49, 0.52]
```

Say: "Umbrella sales and food orders have a correlation of 0.86, very strong. But we built the data: rain drives both. On dry days average umbrellas are 20 and orders 99; on rainy days 50 and 158. Once we compare only days with the same weather, the correlation falls to 0.14 and 0.21, close to nothing. The confounder, rain, made the link. Selling more umbrellas would not bring in orders. Next, correlation also has blind spots. Pearson, the usual correlation, measures straight-line links: a clear curve gets 0.97, and a perfect U shape, where y is fully determined by x, scores 0.0. Always plot the data. Last, the fix. When a coin flip decides who gets a coupon, loyal customers are spread evenly in both groups, 49 percent and 52 percent, so the only systematic difference is the coupon, and the 22.8 rupee gap in average spend, 371.7 against 348.9, can be credited to it. That is why the A/B test earns the word causal. Now your limitations: whenever you present an analysis, say how the data was collected, the sample size, what you could not control, and which claim you are not making. For example: 'Orders and umbrella sales move together, but both follow the weather; this data cannot show that either causes the other.'"

**Key point**

**Correlation can tell you where to look, but only a controlled experiment or a careful argument about confounders can support a causal claim, and every report should state its limits.**

**Room check** `(30 sec)`

> **Ask:** "Cities with more hospitals have more deaths. Does building a hospital cause deaths? Name the likely confounder."
>
> **Answer:** No. Population size (bigger cities have both more hospitals and more deaths).

**Student try** `(3 min)`

Using the `df` from the demo, print the correlation of `rain` with `orders` and of `rain` with `umbrellas`, and write one sentence saying what that suggests about the umbrella-orders link.

Success: Prints `0.89` and `0.94`; the sentence says rain is a shared driver (confounder) of both.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Saying "the p-value is the probability the null is true"

**Wrong:**
```python
# "p = 0.04, so there is a 4% chance that the new page does nothing."
```

**Right:**
```python
# "If the new page did nothing, we would see a gap this large only about 4% of the time."
```

**Why it matters:** The wrong wording flips the conditional probability from 15.2 and exaggerates how sure you are.

### Mistake 2: Treating "not significant" as "no difference"

**Wrong:**
```python
# p = 0.253 with 12 orders per group -> "the route makes no difference."
```

**Right:**
```python
# p = 0.253 with 12 orders per group -> "too little data to tell; collect more."
```

**Why it matters:** In Segment 4 the true gap was 4 minutes and the test still missed it.

### Mistake 3: Peeking and stopping early

**Wrong:**
```python
for n in range(50, 1001, 50):
    if stats.ttest_ind(a[:n], b[:n]).pvalue < 0.05:
        break   # "We have a winner!"
```

**Right:**
```python
# Fix the sample size in advance, then test once at the end.
stats.ttest_ind(a, b)
```

**Why it matters:** Repeated looks turned a 5% false alarm rate into 28% in our run.

### Mistake 4: Confusing statistical and practical significance

**Wrong:**
```python
# "p = 1.6e-09, so the change is a big deal."
```

**Right:**
```python
# "p = 1.6e-09 but the gap is 0.19 minutes (about 11 seconds); worth it only if cheap."
```

**Why it matters:** With enough users, trivial effects look significant, so always report the effect size.

### Mistake 5: Reading a correlation as a cause

**Wrong:**
```python
# corr(umbrellas, orders) = 0.86 -> "Sell more umbrellas to get more orders."
```

**Right:**
```python
# Check a confounder (rain) first, or run a randomised test.
df.groupby("rain")[["umbrellas", "orders"]].corr()
```

**Why it matters:** Acting on a confounded link wastes money, and models trained on such links break when conditions change.

**Live room check:**

> **Ask:** "An A/B test ends with p = 0.06. The PM says 'close enough, ship it, the page is better'. What do you reply?"
>
> **Answer:** Report the lift and its interval and say the evidence is not conclusive at the planned threshold; the decision is a business call, but we should not call it proven, and we must not rerun the test until it passes.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Frame a hypothesis test: null, alternative, and what a p-value means | State H0 (no effect) and H1 before the test; the p-value is how often chance alone gives a result this extreme, not the chance H0 is true. |
| Read an A/B test result and avoid the common false conclusions | Read lift, interval, and p-value together; beware of many tests, peeking, "not significant means no effect", and tiny effects at huge n. |
| Distinguish correlation from causation with real examples | A confounder like rain can create a strong correlation; only randomisation or careful control supports a causal claim. |
| Communicate the limitations of an analysis responsibly | State how data was collected, the sample size, the effect size with its interval, and the claims you are not making. |

Quick fire (2 min, cold-call): "What does alpha control? What is a Type II error? What three numbers do you read in an A/B result? Name a confounder for ice cream sales and drowning."

**Path forward:**
The ML Workflow and Problem Framing — You can now judge whether a pattern in data is real and whether it is causal. Next you start Module 5: turning a business question into a machine learning problem with a clear target, choosing success metrics first, and splitting data into training, validation, and test sets so that evaluation is not fooled by leakage, the modelling cousin of the false conclusions you met today.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Keep one story throughout: "assume nothing is going on, then measure surprise". Return to it in each segment.
- The p-value is misread constantly. Make students say the sentence "if nothing were going on, we would see this only X% of the time" out loud.
- The simulations (shuffles, repeated A/A tests, peeking) are the best teaching tools here; run them live rather than only reading the output.
- Keep at most one formula on screen per segment: the alpha rule, the z statistic, and the multiple-tests formula.
- Outputs were generated with Python 3.14, NumPy 2.5, SciPy 1.18, and Pandas 3.1. All blocks use fixed seeds. `statsmodels` is not needed; the z-test is written out by hand and cross-checked with `chi2_contingency`.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install numpy pandas scipy`
- [ ] The imports from the Setup section pasted at the top of the notebook
- [ ] A calculator for the multiple-test formula
- [ ] Segment code blocks prepared in separate cells (Segment 4 runs 500 experiments and takes a few seconds)

### Timing Contingencies

- Running short: Skip the permutation test in Segment 2 and the Pearson blind-spot examples in Segment 5.
- Running ahead: Show `stats.ttest_ind` with `equal_var=True`, compute a sample size needed for a given lift (power) at a whiteboard level, or plot the 100,000 simulated coin results.

### Answer Key

Student tries
- S1: `stats.binomtest(12, 16, 0.5).pvalue` gives `0.0768`; not rejected at 0.05.
- S2: `stats.ttest_ind(a, b, equal_var=False)` gives t `2.883` and p `0.0196`.
- S3: pooled rate 430/2000 = 0.215; SE = sqrt(0.215 × 0.785 × 2/1000); z `1.633`, p `0.1025`.
- S4: `1 - 0.95 ** 10` is `0.4`; Bonferroni `0.05 / 10 = 0.005`.
- S5: `df["rain"].corr(df["orders"])` is `0.89`; `df["rain"].corr(df["umbrellas"])` is `0.94`.

Room checks
- S1: no; probability of the data given H0. S2: about 5. S3: probably positive, 0.1 to about 4 points, size uncertain. S4: do not ship on that alone; adjust or confirm. S5: population size.
- Mistakes room check: p = 0.06 is not conclusive; report lift and interval, do not rerun until it passes.

### Recap Quiz (10 questions, 5 min, for homework or a warm-up next time)

1. Write H0 and H1 for "does the new route change the mean delivery time?" (H0: the means are equal; H1: they differ.)
2. If p = 0.01 and alpha = 0.05, what is the decision? (Reject H0.)
3. What does alpha represent when H0 is true? (The false alarm rate, Type I error probability.)
4. What is a Type II error? (Missing a real effect.)
5. Control converts 10%, variant 12%. What are the absolute and relative lifts? (2 points; 20%.)
6. Why does random assignment matter in an A/B test? (It balances other factors across groups, so a difference can be credited to the change.)
7. You test 5 ideas, each at alpha 0.05. What is the chance of at least one false alarm? (1 - 0.95^5, about 0.23.)
8. A test with 12 users per group gives p = 0.25. Can you say there is no effect? (No, the test may be underpowered.)
9. Name a confounder in "shoe size and reading ability in children". (Age.)
10. Give one sentence of limitation you could add to an A/B test report. (For example: "The test ran for two weeks in one city, so results may not hold in other seasons or regions.")

### Glossary

- **Null hypothesis (H0):** The claim that nothing special is going on; any gap is chance.
- **Alternative hypothesis (H1):** The claim that there is a real effect.
- **p-value:** Probability of a result at least this extreme if H0 were true.
- **Alpha:** The pre-chosen cut-off for p, also the false alarm rate when H0 is true.
- **Type I error:** Rejecting a true H0 (false alarm).
- **Type II error:** Failing to reject a false H0 (missed effect).
- **Effect size:** How big a difference is, such as Cohen's d or the lift.
- **A/B test:** A randomised comparison of a control and a variant.
- **Lift:** The change in a rate between variant and control, absolute or relative.
- **Confounder:** A hidden variable that drives both variables and creates a spurious correlation.
- **Correlation:** A measure of how two variables move together; it does not show cause.
