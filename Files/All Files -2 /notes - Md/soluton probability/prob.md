

### 🪙 **Tossing a Biased Coin 3 Times – PMF Explanation**

We are tossing a **biased coin** 3 times, where:

* Probability of **Head (H)** = $\frac{3}{4}$
* Probability of **Tail (T)** = $\frac{1}{4}$

Let $X$ be the **number of tails** obtained in 3 tosses.
So, $X$ can be: 0, 1, 2, or 3.

We want to calculate:

* $P(X = 0)$ → No tails
* $P(X = 1)$ → One tail
* $P(X = 2)$ → Two tails
* $P(X = 3)$ → Three tails

---

### ✅ Step-by-Step Calculation:

#### 1️⃣ **$P(X = 0)$** → All Heads: (H, H, H)

$$
P(H, H, H) = \left(\frac{3}{4}\right)^3 = \frac{27}{64}
$$

---

#### 2️⃣ **$P(X = 1)$** → One Tail, Two Heads

Possible combinations:

* (T, H, H)
* (H, T, H)
* (H, H, T)

Each has probability:

$$
P(T, H, H) = \frac{1}{4} \cdot \frac{3}{4} \cdot \frac{3}{4} = \frac{9}{64}
$$

Since there are 3 such cases:

$$
P(X = 1) = 3 \cdot \frac{9}{64} = \frac{27}{64}
$$

---

#### 3️⃣ **$P(X = 2)$** → Two Tails, One Head

Possible combinations:

* (T, T, H)
* (T, H, T)
* (H, T, T)

Each has probability:

$$
P(T, T, H) = \frac{1}{4} \cdot \frac{1}{4} \cdot \frac{3}{4} = \frac{3}{64}
$$

So total:

$$
P(X = 2) = 3 \cdot \frac{3}{64} = \frac{9}{64}
$$

---

#### 4️⃣ **$P(X = 3)$** → All Tails: (T, T, T)

$$
P(T, T, T) = \left(\frac{1}{4}\right)^3 = \frac{1}{64}
$$

---

### 📊 Final PMF Table:

| X (No. of tails) | Probability P(X = x) |
| ---------------- | -------------------- |
| 0                | $\frac{27}{64}$      |
| 1                | $\frac{27}{64}$      |
| 2                | $\frac{9}{64}$       |
| 3                | $\frac{1}{64}$       |

---

### 🔁 Why do we multiply probabilities?

Because each coin toss is **independent**, we multiply the probability of each outcome (H or T).
Then we multiply by how many different **arrangements** give the same number of tails.

