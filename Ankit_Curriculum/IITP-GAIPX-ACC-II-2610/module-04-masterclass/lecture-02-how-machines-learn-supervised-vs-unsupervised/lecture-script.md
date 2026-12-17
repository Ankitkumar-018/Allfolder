# <font color='#1d4ed8'>Lecture Script: How Machines Learn: Supervised vs Unsupervised</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Find features and target | Identify the features and the target in a described dataset | 30 |
| 2 | Learn with answers | Classify a described problem as supervised, unsupervised or reinforcement learning | 25 |
| 3 | Learn without answers, or by trial | Classify a described problem as supervised, unsupervised or reinforcement learning | 25 |
| 4 | Test on unseen data | Explain why model performance must be reported on data held out from training | 30 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> No software is needed. Use the board and chat.

---

## <font color='blue'>Scenario</font>

An Ola-style cab company wants to know which bookings will be cancelled.

| booking | distance_km | wait_min | hour | past_cancels | cancelled |
|:-:|:-:|:-:|:-:|:-:|:-:|
| B1 | 3 | 12 | 9 | 2 | Yes |
| B2 | 8 | 4 | 14 | 0 | No |
| B3 | 2 | 15 | 18 | 1 | Yes |
| B4 | 12 | 5 | 22 | 0 | No |
| B5 | 5 | 11 | 18 | 0 | Yes |
| B6 | 7 | 6 | 11 | 1 | No |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting; all rows are invented.

---

## <font color='blue'>Problem Statement</font>

A team boasts that its model is right 100% of the time. It was tested on the same bookings it learned from. On the next day it does badly.

> <font color='purple'>**What does a machine learn from, and how do we know it really learned?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "A student who memorises the answer key scores full marks. Has the student learned? Yes / No." Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Term | Plain meaning |
|:--|:--|
| **Feature** | An input used to make a guess |
| **Target (label)** | The answer we want to predict |
| **Model** | A rule learned from examples |
| **Training data** | Examples used to learn |
| **Test data** | Examples kept aside to check |

---

## <font color='blue'>How: Walking Through the Bookings</font>

```mermaid
flowchart LR
    A["Topic 1<br>Features, target"] --> B["Topic 2<br>With answers"]
    B --> C["Topic 3<br>Other ways"]
    C --> D["Topic 4<br>Held-out test"]
    D --> E["Closing<br>Trust or not"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Features and Labels</font> `30 min`

> <font color='purple'>**Which column do we want, and which help us guess it?**</font>

### <font color='green'>Example: the cab table</font>

> <font color='purple'>**What is the target?**</font>

| Column | Role |
|:--|:--|
| booking | Identifier, not a feature |
| distance_km, wait_min, hour, past_cancels | Features |
| cancelled | Target |

> <font color='green'>**Result**</font> Four features predict one target.

### <font color='green'>Extending it: a leaking column</font>

> <font color='purple'>**What if there were a column "cancel_reason"?**</font>

> <font color="red">**🎯 Instructor Note**</font> It exists only after a cancellation, so it gives away the answer. Leave it out.

> <font color='green'>**Result**</font> A feature must be known at the time of guessing.

### <font color='purple'>Quiz 1</font>

**Question:** In a dataset of flat size, location and price, you want to guess price. What is the target?

**Options:**
- A) Size
- B) Price
- C) Location
- D) The row number

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: it is a feature.
- **B)** Correct: it is what we predict.
- **C)** Wrong: it is a feature.
- **D)** Wrong: an identifier.

---

## <font color='blue'>Topic 2: Supervised Learning</font> `25 min`

> <font color='purple'>**We have past answers. What can the machine do with them?**</font>

### <font color='green'>Example: find a rule</font>

> <font color='purple'>**What separates the Yes rows?**</font>

Try the rule **wait_min above 8 means cancel**.

| Booking | wait_min | Rule says | Actual |
|:-:|:-:|:-:|:-:|
| B1 | 12 | Yes | Yes |
| B2 | 4 | No | No |
| B3 | 15 | Yes | Yes |
| B4 | 5 | No | No |
| B5 | 11 | Yes | Yes |
| B6 | 6 | No | No |

> <font color='green'>**Result**</font> The rule matches all 6 rows. Learning with known answers is **supervised**.

### <font color='green'>Extending it: two kinds of target</font>

> <font color='purple'>**What if we predict the fare?**</font>

| Target | Kind |
|:--|:--|
| Cancelled yes or no | Classification |
| Fare in rupees | Regression |

> <font color='green'>**Result**</font> Both are supervised because past answers exist.

### <font color='purple'>Quiz 2</font>

**Question:** Emails marked "spam" or "not spam" train a filter. What type is this?

**Options:**
- A) Unsupervised
- B) Reinforcement
- C) Supervised
- D) Not learning

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: labels are given.
- **B)** Wrong: no rewards from actions.
- **C)** Correct: it learns from labelled examples.
- **D)** Wrong: a rule is learned from data.

---

## <font color='blue'>Topic 3: Unsupervised and Reinforcement</font> `25 min`

> <font color='purple'>**What if there is no answer column?**</font>

### <font color='green'>Example: group the riders</font>

> <font color='purple'>**Which riders look alike?**</font>

| Rider | Rides a month | Average km |
|:-:|:-:|:-:|
| R1 | 40 | 3 |
| R2 | 4 | 25 |
| R3 | 36 | 4 |
| R4 | 3 | 30 |

#### <font color='#c2410c'>Logic Explanation</font>

- R1 and R3 ride often over short distances.
- R2 and R4 ride rarely over long distances.
- Nobody gave the group names; a person names them afterwards.

> <font color='green'>**Result**</font> Finding groups without answers is **unsupervised**.

### <font color='green'>Extending it: learning by reward</font>

> <font color='purple'>**A system chooses where idle drivers wait and is rewarded for quick pickups. What is this?**</font>

> <font color="red">**🎯 Instructor Note**</font> Reinforcement learning: it acts, receives a reward and adjusts.

| Type | Learns from |
|:--|:--|
| Supervised | Examples with answers |
| Unsupervised | Patterns in inputs only |
| Reinforcement | Rewards from its own actions |

### <font color='purple'>Quiz 3</font>

**Question:** Shoppers are grouped by buying habits with no group names given. What type is this?

**Options:**
- A) Supervised
- B) Reinforcement
- C) A held-out test
- D) Unsupervised

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: no labels exist.
- **B)** Wrong: no rewards.
- **C)** Wrong: that is a way to evaluate.
- **D)** Correct: it finds structure on its own.

---

## <font color='blue'>Topic 4: Why Data Is Held Back</font> `30 min`

> <font color='purple'>**The wait rule scored 6 out of 6. Should we trust it?**</font>

### <font color='green'>Example: new bookings</font>

> <font color='purple'>**How does it do on rows it never saw?**</font>

| Booking | wait_min | Rule says | Actual |
|:-:|:-:|:-:|:-:|
| N1 | 10 | Yes | No |
| N2 | 3 | No | No |
| N3 | 14 | Yes | Yes |
| N4 | 6 | No | Yes |
| N5 | 9 | Yes | Yes |

$$\boxed{\text{accuracy on new rows} = \frac{3}{5} = 60\%}$$

> <font color='green'>**Result**</font> 100% on seen rows became 60% on unseen rows.

### <font color='green'>Extending it: the memoriser</font>

> <font color='purple'>**What if a model stores every booking and its answer?**</font>

> <font color="red">**🎯 Instructor Note**</font> It scores 100% on training rows and has nothing useful for a new one.

#### <font color='#c2410c'>Logic Explanation</font>

- Training score shows how well it fits what it saw.
- Test score estimates how it will do on new cases.
- The test rows must not be used to adjust the rule, or they stop being unseen.

> <font color='#b45309'>**Common mistake**</font> Reporting the training score as performance.

### <font color='purple'>Quiz 4</font>

**Question:** Why report accuracy on held-out data?

**Options:**
- A) It estimates behaviour on new cases
- B) It is always higher
- C) It trains the model faster
- D) It removes the need for data

**Correct Answer:** A

**Explanation:**
- **A)** Correct: the model has not seen those rows.
- **B)** Wrong: it is often lower.
- **C)** Wrong: it is not used to train.
- **D)** Wrong: it needs data.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**1. What does a machine learn from? (Topic 1 to Topic 3)**</font>

Labelled examples, unlabelled patterns or rewards.

> <font color='purple'>**2. How do we know it learned? (Topic 4)**</font>

By testing on rows it has not seen.

### <font color='green'>Outcome</font>

| | Seen rows | New rows |
|:--|:-:|:-:|
| Wait rule accuracy | 100% | 60% |

> <font color='green'>**Therefore,**</font> ask what the target is, how it learned and on which data it was scored.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: memorising is not learning.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Features and target | Inputs known beforehand; the answer to predict |
| Three types | Answers, patterns or rewards |
| Held-out data | Performance means unseen cases |
| **Practical value** | You can question any "99% accurate" claim at work |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
