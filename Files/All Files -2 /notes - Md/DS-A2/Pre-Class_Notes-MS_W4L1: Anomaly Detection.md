## 🔍 Pre-Read: Anomaly Detection

Have you ever tried to spot something that just doesn’t belong — like a sudden spike in your electricity bill, or an odd transaction in a bank statement? That’s **anomaly detection** — identifying things that stand out because they’re unusual.

---

### 🎯 Learning Objectives:

By the end of this session, you’ll be able to:

1. Understand **why anomaly detection is important** in real-world problems.
2. Identify and describe **different types of anomalies**.
3. Explore **popular techniques** used to detect anomalies.

---

### 🧠 1. Why Do We Need Anomaly Detection?

In many systems, something unusual can mean something **important**:

* 🏦 In banking: Unusual transactions may signal **fraud**.
* 🏥 In healthcare: Sudden changes in vitals can mean a **medical emergency**.
* 🏭 In industries: Abnormal machine behavior could mean **equipment failure**.
* 📈 In data: Outliers can show **errors** or **new patterns**.

🔎 **Anomaly detection helps catch these early** — saving time, money, and sometimes lives.

---

### 🧩 2. Types of Anomalies

There’s more than one kind of "weird" in data. Let’s look at the major types:

#### a. **Point Anomalies**

* A single data point is very different from the rest.
* 📍 Example: A temperature sensor suddenly reads 100°C when everything else is around 25°C.

#### b. **Contextual Anomalies**

* An observation is unusual **in a specific context** (like time or location).
* 🕒 Example: Spending ₹5,000 on coffee may be fine on vacation, but weird during regular office days.

#### c. **Collective Anomalies**

* A group of data points are unusual **together**, even if each one looks normal on its own.
* 📈 Example: A sudden series of network requests might indicate a **cyber attack**.

---

### 🛠 3. Techniques for Anomaly Detection

Different problems need different approaches. Here are a few commonly used methods:

#### 🔘 a. **Statistical Methods**

* Based on the idea of **normal distribution**.
* Anything that falls too far from the average is marked as an anomaly.
* Good for **simple numeric data**.

#### 🔘 b. **Clustering-Based Methods**

* Group similar data points together.
* Anything that doesn’t belong in a group is likely an anomaly.
* Popular Algorithm: **DBSCAN**

#### 🔘 c. **Distance-Based Methods**

* Measure how far a point is from its neighbors.
* Farther = more likely to be an outlier.
* Example: **k-Nearest Neighbors (k-NN)**

#### 🔘 d. **Machine Learning Approaches**

* Use models to **learn patterns** from data and flag unusual ones:

  * **Isolation Forest**
  * **Autoencoders** (Neural networks)
  * **One-Class SVM** (for high-dimensional data)

#### 🔘 e. **Time-Series Anomaly Detection**

* For data collected over time (like stock prices, sensor logs).
* Use methods like:

  * **Moving average** detection
  * **ARIMA models**
  * **LSTM (Recurrent Neural Networks)**

---

### ✅ Summary

| Topic                  | Description                                    |
| ---------------------- | ---------------------------------------------- |
| **Why Needed**         | Detect fraud, failures, or critical issues     |
| **Types of Anomalies** | Point, Contextual, Collective                  |
| **Techniques**         | Statistical, Clustering, ML-based, Time-series |

---

🧠 **Remember**: Anomalies can be signs of **risk** or **discovery**. Your job is to train models to find the needles in the haystack!