
## 📘 Pre-Read: Basic Optimization Techniques

---

### 1️⃣ Optimization Problem Formulation

Optimization is about **maximizing or minimizing** a function under given constraints.
General form:

$$
\text{Minimize/Maximize } f(x) \quad \text{subject to constraints on } x
$$

* **Objective Function:** What we want to optimize (e.g., minimize cost or maximize profit).
* **Variables:** The inputs we can change (e.g., weights in machine learning).
* **Constraints:** Conditions that must be satisfied.

---

### 2️⃣ Convex Functions

* A function is **convex** if a line segment between any two points on the graph lies **above or on the curve**.
* Convex functions have **only one global minimum**, making them easier to optimize.

Why it matters:

* Many optimization algorithms work best when the function is convex.

---

### 3️⃣ Single Variable Optimization Techniques

These techniques are used when the function depends on just **one variable**.

* **Bracketing Methods** – Narrow down the interval where minimum lies (e.g., Bisection).
* **Newton-Raphson Method** – Uses derivatives to move toward optimal value.

Goal: Find the point where the **first derivative is zero** (i.e., slope = 0).

---

### 4️⃣ Revisiting Gradient and Hessian

* **Gradient** is a vector of first derivatives – tells the direction of steepest ascent.
* **Hessian Matrix** contains second derivatives – helps understand curvature:

  * Positive definite Hessian = local minimum
  * Negative definite = local maximum
  * Mixed = saddle point

---

### 5️⃣ Multi-variable Optimization

When the objective function depends on **multiple variables**.

* **Gradient Descent:** Iteratively moves in the direction of the negative gradient.
* **Steepest Descent:** Chooses the direction with the steepest decrease.
* **Newton's Method:** Uses the Hessian to take smarter steps and reach optimum faster.

---

### 6️⃣ Constrained Optimization Problem – KKT Conditions

When the optimization is subject to **constraints**, we use:

* **Karush-Kuhn-Tucker (KKT) Conditions**: Provide necessary conditions for a solution to be optimal.
* These are an extension of Lagrange multipliers.

⚠️ This topic includes **statement only**, meaning no deep proof or derivation.

---

### 7️⃣ Constrained Optimization with Equality Constraints

* Deals specifically with problems where constraints are in the form:

  $$
  g(x) = 0
  $$
* Use of **Lagrangian Function**:

  $$
  L(x, \lambda) = f(x) + \lambda g(x)
  $$
* Solutions occur when the gradients of `f` and `g` are aligned.

---

### 💡 Why Learn Optimization?

Optimization is central in:

* Machine Learning (e.g., model training)
* Operations Research
* Economics and Engineering
* Resource Allocation


