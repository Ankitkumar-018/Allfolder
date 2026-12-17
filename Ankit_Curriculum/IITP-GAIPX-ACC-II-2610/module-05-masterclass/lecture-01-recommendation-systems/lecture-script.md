# <font color='#1d4ed8'>Lecture Script: Recommendation Systems</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Suggest by the item's features | Compare content-based and collaborative recommendation by the data each needs before it can recommend anything | 25 |
| 2 | Suggest by similar viewers | Compare content-based and collaborative recommendation by the data each needs before it can recommend anything | 25 |
| 3 | Side by side: what data each needs | Compare content-based and collaborative recommendation by the data each needs before it can recommend anything | 30 |
| 4 | The cold start | Explain why a brand-new user or item is hard to recommend to (the cold start) | 30 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> No software is needed. Use the board and chat.

---

## <font color='blue'>Scenario</font>

A JioCinema-style streaming app wants to suggest films. Here are ratings out of 5 from three viewers on four films. A dash means not watched.

| Viewer | Film A (Action) | Film B (Action) | Film C (Comedy) | Film D (Comedy) |
|:--|:-:|:-:|:-:|:-:|
| Asha | 5 | - | 1 | - |
| Binu | 5 | 5 | 1 | 2 |
| Chitra | 1 | 2 | 5 | 5 |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting; the films and ratings are invented.

---

## <font color='blue'>Problem Statement</font>

Asha has not watched Film B. A new viewer has just signed up. A new Film E was added today. The app must suggest something to each.

> <font color='purple'>**What data does each method need, and what happens when there is none?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "Which of the three can the app suggest to with no history at all?" Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Term | Plain meaning |
|:--|:--|
| **Content-based** | Suggest items like ones the person liked |
| **Collaborative** | Suggest what similar people liked |
| **Feature / tag** | A fact about an item, such as genre |
| **Cold start** | No data yet on a new user or item |

---

## <font color='blue'>How: Walking Through the Film Ratings</font>

```mermaid
flowchart LR
    A["Topic 1<br>Content-based"] --> B["Topic 2<br>Collaborative"]
    B --> C["Topic 3<br>Compare"]
    C --> D["Topic 4<br>Cold start"]
    D --> E["Closing<br>Choose"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Content-Based</font> `25 min`

> <font color='purple'>**What would you suggest to Asha from the films' own features?**</font>

### <font color='green'>Example: match the tags</font>

> <font color='purple'>**Which unwatched film looks like the ones she liked?**</font>

| Step | Result |
|:--|:--|
| Asha liked | Film A (Action, 5) |
| Asha disliked | Film C (Comedy, 1) |
| Unwatched films | B (Action), D (Comedy) |
| Suggest | Film B, since it shares the Action tag |

> <font color='green'>**Result**</font> Only Asha's own ratings and the films' tags were used.

### <font color='purple'>Quiz 1</font>

**Question:** Content-based suggestion needs which data?

**Options:**
- A) Other viewers' ratings only
- B) The viewer's own history and tags on each film
- C) The viewer's phone number
- D) Nothing

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: that is the other method.
- **B)** Correct: liked items plus their features.
- **C)** Wrong: unrelated.
- **D)** Wrong: it needs some data.

---

## <font color='blue'>Topic 2: Collaborative</font> `25 min`

> <font color='purple'>**Who is most like Asha, and what did they like?**</font>

### <font color='green'>Example: find a similar viewer</font>

> <font color='purple'>**Whose ratings match hers?**</font>

| Compare with Asha | On films both rated (A, C) |
|:--|:--|
| Binu | 5 and 1: same as Asha |
| Chitra | 1 and 5: opposite |

> <font color='green'>**Result**</font> Binu is similar. Binu gave Film B a 5, so suggest Film B.

### <font color='green'>Extending it: no tags needed</font>

> <font color='purple'>**Did we use the genre?**</font>

> <font color="red">**🎯 Instructor Note**</font> No. The method used only who rated what, never the film's contents.

> <font color='green'>**Result**</font> It works even when films have no tags, if enough people have rated.

### <font color='purple'>Quiz 2</font>

**Question:** Why is Binu a good guide for Asha?

**Options:**
- A) Binu has the same name length
- B) Their ratings agree on films both watched
- C) Binu watches more films
- D) Binu is a new user

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: irrelevant.
- **B)** Correct: agreement signals similar taste.
- **C)** Wrong: volume is not similarity.
- **D)** Wrong: a new user has no ratings.

---

## <font color='blue'>Topic 3: What Data Each Needs</font> `30 min`

> <font color='purple'>**Which method works with which data?**</font>

### <font color='green'>Example: side by side</font>

> <font color='purple'>**What must exist before each can recommend anything?**</font>

| | Content-based | Collaborative |
|:--|:--|:--|
| Needs tags on every item | Yes | No |
| Needs the person's own history | Yes | Yes |
| Needs many other users' ratings | No | Yes |

> <font color='green'>**Result**</font> Content-based needs item facts; collaborative needs a crowd.

### <font color='green'>Extending it: choose for a small app</font>

> <font color='purple'>**An app has 3 users and well-tagged films. Which method?**</font>

> <font color="red">**🎯 Instructor Note**</font> Content-based: three users are too few for a crowd.

> <font color='green'>**Result**</font> Pick the method whose data you actually have.

### <font color='purple'>Quiz 3</font>

**Question:** A catalogue has no tags but millions of ratings. Which method fits?

**Options:**
- A) Content-based
- B) Collaborative
- C) Neither
- D) Random

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: it needs tags.
- **B)** Correct: it uses ratings from the crowd.
- **C)** Wrong: one method fits.
- **D)** Wrong: random ignores data.

---

## <font color='blue'>Topic 4: The Cold Start</font> `30 min`

> <font color='purple'>**What can we suggest to a viewer or film with no data?**</font>

### <font color='green'>Example: three cold cases</font>

> <font color='purple'>**Which method fails for each?**</font>

| Case | Content-based | Collaborative |
|:--|:--|:--|
| New viewer, no history | Fails: nothing liked yet | Fails: no ratings to compare |
| New Film E, no ratings | Works if tagged | Fails: nobody rated it |
| New viewer and new film | Fails | Fails |

> <font color='green'>**Result**</font> No history means nothing to learn from; this is the cold start.

### <font color='green'>Extending it: ways around it</font>

> <font color='purple'>**What can the app do for a new viewer?**</font>

| Idea | How it helps |
|:--|:--|
| Ask for favourite genres at sign-up | Gives a first signal |
| Show what is popular | Needs no personal data |
| Tag new films on day one | Lets content-based suggest them |

> <font color="red">**🎯 Instructor Note**</font> Popular lists are a start, not a personal suggestion.

> <font color='green'>**Result**</font> Cold start is eased by asking, using popularity or tagging early.

### <font color='purple'>Quiz 4</font>

**Question:** Why is a brand-new user hard to suggest to?

**Options:**
- A) The user has no ratings or history to learn from
- B) New users dislike films
- C) The app has too many films
- D) Ratings are always wrong

**Correct Answer:** A

**Explanation:**
- **A)** Correct: there is no data to learn from.
- **B)** Wrong: taste is unknown, not negative.
- **C)** Wrong: the catalogue size is not the cause.
- **D)** Wrong: not true.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**1. How do the two methods differ? (Topic 1 to Topic 3)**</font>

Content-based uses item features and the person's history. Collaborative uses ratings from similar people.

> <font color='purple'>**2. Why is a start hard? (Topic 4)**</font>

New viewers and new films have no data yet.

### <font color='green'>Outcome</font>

| | Content-based | Collaborative |
|:--|:-:|:-:|
| Needs | Tags + own history | Many users' ratings |
| New film with tags | Works | Fails |
| New viewer | Fails | Fails |

> <font color='green'>**Therefore,**</font> A recommender is only as good as the data it already has.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: none personally. Only a popular list can be shown with no history.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Compare methods | Item facts versus a crowd of ratings |
| Cold start | No data on a new user or item |
| **Practical value** | You can tell why an app's suggestions are weak and what data would fix it |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
