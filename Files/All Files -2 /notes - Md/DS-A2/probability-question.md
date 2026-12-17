


#### **Q1. \[Poisson Simulation – Insurance Claims]**

An insurance company receives an average of 5 claims per day.
Simulate the number of claims received over a 10-day period using the **Poisson distribution**.
**Tasks:**

* Generate a random sample of claim counts for 10 days using `numpy.random.poisson`.
* Calculate the proportion of days with fewer than 3 claims.
* Comment on how the result aligns with the theoretical probability.

---

#### **Q2. \[Joint PMF – Ball Drawing Simulation]**

Write a Python program to simulate the drawing of 4 balls from a box containing:

* 6 red
* 5 blue
* 3 green balls

**Tasks:**

* Simulate this experiment 10,000 times.
* Estimate the joint probability of getting 2 red and 1 blue ball.
* Compare your result with the exact value using the joint PMF formula:

  $$
  P(X = x, Y = y) = \frac{\binom{6}{x} \binom{5}{y} \binom{3}{4 - (x+y)}}{\binom{14}{4}}
  $$

---

#### **Q3. \[Marginal Distribution – Integration Practice]**

Given the joint PDF:

$$
f(x, y) = 6xy^2 \quad \text{for } 0 < x < 1, 0 < y < 1
$$

**Tasks:**

* Compute the **marginal distributions** $f_X(x)$ and $f_Y(y)$ symbolically.
* Plot the two distributions using matplotlib.
* Interpret the shape and support of each distribution.

---

#### **Q4. \[Covariance Estimation from Data]**

You are given the following sample data of two variables X and Y:

```python
X = [2.1, 2.5, 4.0, 3.6]
Y = [8, 12, 14, 10]
```

**Tasks:**

* Manually compute the **sample means**, **E\[XY]**, **E\[X]**, **E\[Y]**, and **Cov(X, Y)**.
* Use NumPy to confirm the covariance.
* Based on the sign of covariance, describe the relationship between X and Y.

---

#### **Q5. \[Memoryless Property Demonstration]**

Simulate the **exponential distribution** with $\lambda = 0.0001$, representing the failure time (in hours) of a machine component.

**Tasks:**

* Generate 1000 samples of exponential lifetimes.
* Filter out those components that lasted more than 5000 hours.
* Among these, calculate how many lasted at least another 3000 hours.
* Verify whether the observed probability supports the **memoryless property**.


