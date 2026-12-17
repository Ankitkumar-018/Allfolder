# <font color='#1d4ed8'>Lecture Script: AI Images from a Prompt</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Write an image prompt | Write a text-to-image prompt specifying subject, style, composition and lighting | 30 |
| 2 | Spot common failures | Identify common image-generation failure modes such as rendered text, hands and object counts | 25 |
| 3 | Judge against a brief | Evaluate generated images against a written creative brief | 30 |
| 4 | Check what you may sell | Classify commercial uses of generated content by the licence term that governs each | 25 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: keep generation waits short by sharing one result per group. Free image limits are small.

---

## <font color='blue'>Scenario</font>

A Paper Boat-style drinks brand needs a summer poster for a mango drink.

| Brief item | Requirement |
|:--|:--|
| Product | One glass bottle of mango drink |
| Props | Exactly 3 whole mangoes |
| Mood | Indian summer afternoon, warm |
| Space | Empty top third for the headline |
| People | None |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting; the brief is invented. Use Gemini, ChatGPT or Canva on free plans.

---

## <font color='blue'>Problem Statement</font>

A designer types "mango drink poster" and sends the first image to the printer. The label spells the brand wrongly. There are five mangoes and no space for the headline. The print run is wasted.

> <font color='purple'>**How do we ask for an image, and decide whether it is fit to use?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "Which will AI get wrong most often: colour, lettering or sky?" Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Term | Plain meaning |
|:--|:--|
| **Subject** | What the picture is of |
| **Style** | The look, such as photo or flat illustration |
| **Composition** | Where things sit and what space stays empty |
| **Lighting** | Direction, colour and softness of light |
| **Licence term** | The rule that says how you may use an output |

---

## <font color='blue'>How: Walking Through the Summer Poster</font>

```mermaid
flowchart LR
    A["Topic 1<br>Write the prompt"] --> B["Topic 2<br>Spot failures"]
    B --> C["Topic 3<br>Score the brief"]
    C --> D["Topic 4<br>Check the licence"]
    D --> E["Closing<br>Print or not"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Writing the Prompt</font> `30 min`

> <font color='purple'>**What does the tool need to know to match the brief?**</font>

### <font color='green'>Example: the short prompt</font>

> <font color='purple'>**What is left open here?**</font>

```text
mango drink poster
```

#### <font color='#c2410c'>Logic Explanation</font>

- The tool picks the style, the number of mangoes, the layout and the light.
- Each run can pick differently, so you cannot repeat a good result.

> <font color='green'>**Result**</font> A short prompt hands every decision to the tool.

### <font color='green'>Extending it: name the four parts</font>

> <font color='purple'>**How does each part change the picture?**</font>

```text
Subject: one glass bottle of mango drink with 3 whole mangoes.
Style: realistic product photograph.
Composition: bottle slightly right, top third plain and empty.
Lighting: low warm afternoon sun from the left, soft shadows.
No people. No lettering anywhere.
```

> <font color="red">**🎯 Instructor Note**</font> Ask learners to run both prompts. Compare in chat which brief items each image meets.

| Part | If you leave it out |
|:--|:--|
| Subject | Extra props or the wrong product |
| Style | Photo one time, cartoon the next |
| Composition | No room for the headline |
| Lighting | Flat or studio light that loses the summer mood |

> <font color='green'>**Result**</font> Four named parts turn a wish into a checkable request.

> <font color='#b45309'>**Common mistake**</font> Rewriting the whole prompt after one miss. Change one part and compare.

### <font color='purple'>Quiz 1</font>

**Question:** Which line sets composition?

**Options:**
- A) "realistic product photograph"
- B) "soft morning light"
- C) "top third left empty, bottle on the right"
- D) "a bottle of mango drink"

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: this is style.
- **B)** Wrong: this is lighting.
- **C)** Correct: it places objects and space.
- **D)** Wrong: this is the subject.

---

## <font color='blue'>Topic 2: Common Failures</font> `25 min`

> <font color='purple'>**The picture looks fine at a glance. Where do we look closely?**</font>

### <font color='green'>Example: a failure checklist</font>

> <font color='purple'>**Which details break most often?**</font>

| Failure | What to check | A fix to try |
|:--|:--|:--|
| Rendered text | Spelling on label and sign | Ask for no lettering, add text in Canva |
| Hands | Finger count and grip | Remove hands unless needed |
| Object counts | Count each item | State the number, then count again |
| Reflections and shadows | Do they match the light? | Name one light source |

#### <font color='#c2410c'>Logic Explanation</font>

- Image models draw what looks likely. They do not count or proofread as a person does.
- Newer tools fail less often, yet a check is still needed.

> <font color='green'>**Result**</font> Zoom in on lettering, hands and counts before anything else.

### <font color='green'>Extending it: force the failures</font>

> <font color='purple'>**What happens when we ask for the hard things?**</font>

```text
A hand holding a mango drink bottle, 7 mangoes on a table,
a sign that reads "SUMMER REFRESH FESTIVAL 2027".
```

**Predict before running: What will happen?**

> <font color="red">**🎯 Instructor Note**</font> Results vary by tool. Let groups count mangoes and fingers and read the sign letter by letter.

> <font color='green'>**Result**</font> Each extra demand is one more thing you must verify.

### <font color='purple'>Quiz 2</font>

**Question:** The label reads "Mnago". What is the safest fix?

**Options:**
- A) Print it, since readers will understand
- B) Add "spell correctly" and print without looking
- C) Make the image smaller to hide it
- D) Generate with a blank label and add the text in a design tool

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: a misspelt product name harms the brand.
- **B)** Wrong: the instruction does not guarantee spelling.
- **C)** Wrong: the error remains.
- **D)** Correct: typed text is under your control.

---

## <font color='blue'>Topic 3: Scoring Against a Brief</font> `30 min`

> <font color='purple'>**We have three candidate images. Which one passes?**</font>

### <font color='green'>Example: a pass or fail table</font>

> <font color='purple'>**Does each image meet each requirement?**</font>

These three results are **made-up examples** for scoring practice.

| Requirement | Image A | Image B | Image C |
|:--|:-:|:-:|:-:|
| One bottle | Pass | Pass | Fail |
| Exactly 3 mangoes | Fail (5) | Pass | Pass |
| Warm afternoon | Pass | Pass | Pass |
| Empty top third | Fail | Pass | Pass |
| No people | Pass | Pass | Pass |
| **Passed out of 5** | 3 | 5 | 4 |

#### <font color='#c2410c'>Logic Explanation</font>

- Judge each line on its own before saying which you like.
- A must-have that fails rejects the image, whatever the total.

> <font color='green'>**Result**</font> Image B passes all five. A prettier A would still fail.

### <font color='green'>Extending it: turn a fail into a change</font>

> <font color='purple'>**Image A has five mangoes. What do we change?**</font>

```text
Keep the same style and light. Show exactly 3 whole mangoes,
all to the left of the bottle. Keep the top third plain.
```

> <font color="red">**🎯 Instructor Note**</font> Ask learners to score their own two images with the same table and share the scores.

> <font color='green'>**Result**</font> The failed line tells you which sentence to edit.

### <font color='purple'>Quiz 3</font>

**Question:** An image looks excellent but has no space for the headline. What is the verdict?

**Options:**
- A) Pass, because quality matters most
- B) Fail on that requirement, then revise
- C) Pass if the manager likes it
- D) Fail the whole tool

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: the brief asks for the space.
- **B)** Correct: score the requirement and change the composition line.
- **C)** Wrong: liking is not the test.
- **D)** Wrong: one result does not judge a tool.

---

## <font color='blue'>Topic 4: Who May Use the Image</font> `25 min`

> <font color='purple'>**Image B passes. May we print it on a poster?**</font>

### <font color='green'>Example: reading licence terms</font>

> <font color='purple'>**Which term governs each use?**</font>

The terms below are **invented samples**. Read the real terms of your tool and plan.

| Sample term | What it says |
|:--|:--|
| T1 Output use | You may use outputs commercially on any plan |
| T2 Plan limit | Free-plan outputs are for personal use only |
| T3 Third-party items | Stock items inside a design keep their own licence |
| T4 Likeness and marks | You must not copy real people or other brands' logos |

| Use | Governing term |
|:--|:--|
| Sell posters of an image made on a free plan | T1 or T2, whichever your tool has |
| Print a design that includes a stock photo | T3 |
| Show a film star holding the bottle | T4 |

#### <font color='#c2410c'>Logic Explanation</font>

- The same use can be allowed by one tool and refused by another.
- Free and paid plans can have different terms.
- Permission to use is not the same as owning copyright, which depends on law.

> <font color='green'>**Result**</font> Find the clause first, then decide.

### <font color='green'>Extending it: check your tool</font>

> <font color='purple'>**What does your tool's current term say?**</font>

> <font color="red">**🎯 Instructor Note**</font> Give 5 minutes. Learners open the terms page and post one sentence they found, with the date.

> <font color='#b45309'>**Common mistake**</font> Trusting a blog summary. Terms change, so read the official page.

### <font color='purple'>Quiz 4</font>

**Question:** Your design uses a stock photo from a design tool. Which term do you check?

**Options:**
- A) The licence for that stock item
- B) Only the image model's output term
- C) No term, because you made the design
- D) The printer's price list

**Correct Answer:** A

**Explanation:**
- **A)** Correct: included items carry their own licence.
- **B)** Wrong: it does not cover the stock photo.
- **C)** Wrong: arranging items does not remove their terms.
- **D)** Wrong: price is not permission.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**1. How do we ask? (Topic 1)**</font>

Name subject, style, composition and lighting.

> <font color='purple'>**2. How do we check? (Topic 2 and Topic 3)**</font>

Zoom in on text, hands and counts, then score every line of the brief.

> <font color='purple'>**3. May we print? (Topic 4)**</font>

Only after the tool's current term allows that use.

### <font color='green'>Outcome</font>

| | First image, no checks | Checked image |
|:--|:-:|:-:|
| Brief met | Unknown | 5 of 5 |
| Lettering | Misspelt | Added by hand |
| Licence | Not read | Clause noted |

> <font color='green'>**Therefore,**</font> an image is fit to print only when it passes the brief and the licence check.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: lettering is a frequent failure, so check it first.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Image prompt | Four named parts make a request checkable |
| Failure modes | Verify text, hands and counts |
| Evaluate against brief | Pass or fail each line |
| Commercial use | The licence clause decides |
| **Practical value** | You can make a usable visual for a work post without a costly reprint |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
