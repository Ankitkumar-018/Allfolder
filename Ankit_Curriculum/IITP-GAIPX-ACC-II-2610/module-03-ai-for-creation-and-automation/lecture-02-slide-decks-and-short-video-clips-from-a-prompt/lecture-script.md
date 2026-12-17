# <font color='#1d4ed8'>Lecture Script: Slide Decks and Short Video Clips from a Prompt</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Draft the document and outline | Build an AI-drafted business document from a stated brief, covering its content and tone requirements | 25 |
| 2 | Build a clean deck | Construct a slide deck carrying one message per slide | 35 |
| 3 | Test what video tools can do | Describe what current AI video tools can and cannot do for a business | 25 |
| 4 | Check against the brief | Evaluate generated images against a written creative brief | 25 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: Gamma and Runway starter credits are limited. Generate once, then edit by hand.

---

## <font color='blue'>Scenario</font>

A Lenskart-style eyewear chain wants to open a store in Indore. The area manager must pitch it on Friday.

| Brief item | Requirement |
|:--|:--|
| Audience | Regional head, 5 minutes |
| Length | 5 slides |
| Tone | Plain, factual, no hype |
| Must include | Rent Rs 1,80,000 a month, 40 expected visitors a day, decision asked |
| Clip | 5 seconds, a bright store front, no text |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting. All figures are invented.

---

## <font color='blue'>Problem Statement</font>

The manager asks a tool for "a great deck". It returns twelve crowded slides with a market figure nobody can source. The regional head stops at slide two and asks, "What do you want from me?"

> <font color='purple'>**How do we get a short deck and clip that say what we mean?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "How many messages should one slide carry: one, three or five?" Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Topic | Tools | In one line |
|:-:|:--|:--|
| 1 | ChatGPT | Drafts the outline |
| 2 | Gamma or Canva | Turns the outline into slides |
| 3 | Runway | Makes a short clip from a prompt |
| 4 | A checklist | Compares output with the brief |

---

## <font color='blue'>How: Walking Through the Store Pitch</font>

```mermaid
flowchart LR
    A["Topic 1<br>Outline"] --> B["Topic 2<br>Slides"]
    B --> C["Topic 3<br>Clip"]
    C --> D["Topic 4<br>Check"]
    D --> E["Closing<br>Pitch ready"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: From Brief to Outline</font> `25 min`

> <font color='purple'>**What must the tool know before it writes a single slide?**</font>

### <font color='green'>Example: a brief as a prompt</font>

> <font color='purple'>**What content and tone do we require?**</font>

```text
Write a 5-slide outline asking the regional head to approve an
Indore store. Audience has 5 minutes. Plain tone, no hype.
Use only: rent Rs 1,80,000 a month, 40 visitors a day expected.
Mark any missing fact as [NEEDED]. Do not invent figures.
```

#### <font color='#c2410c'>Logic Explanation</font>

- Content: the decision and the two figures.
- Tone: plain and factual.
- The `[NEEDED]` mark shows gaps instead of hiding them.

> <font color='green'>**Result**</font> The outline shows what we know and what we must still find.

### <font color='green'>Extending it: an outline to compare with</font>

> <font color='purple'>**Does each line move the reader towards the decision?**</font>

| Slide | Message |
|:-:|:--|
| 1 | We ask to open one store in Indore |
| 2 | We expect 40 visitors a day |
| 3 | Rent will be Rs 1,80,000 a month |
| 4 | Sales per visitor are still [NEEDED] |
| 5 | Approve a two-week sales study |

> <font color="red">**🎯 Instructor Note**</font> This outline is a teaching example. Ask why slide 5 asks for a study, not a store.

> <font color='green'>**Result**</font> With a missing sales figure, the honest ask is a smaller one.

### <font color='purple'>Quiz 1</font>

**Question:** The tool adds "the market grows 30% a year" without a source. What do you do?

**Options:**
- A) Keep it, since it helps the pitch
- B) Remove it or find a source before using it
- C) Round it to 25%
- D) Put it in a smaller font

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: it may be invented.
- **B)** Correct: unsupported figures do not go to a decision maker.
- **C)** Wrong: a changed number is still unsupported.
- **D)** Wrong: size does not make it true.

---

## <font color='blue'>Topic 2: One Message per Slide</font> `35 min`

> <font color='purple'>**We have the outline. How do we keep each slide readable?**</font>

### <font color='green'>Example: a crowded slide</font>

> <font color='purple'>**What is the one thing this slide says?**</font>

| Before | After |
|:--|:--|
| Title: "Overview" | Title: "Rent will be Rs 1,80,000 a month" |
| Rent, visitors, staff, decor, history | One figure and one line on what it covers |

#### <font color='#c2410c'>Logic Explanation</font>

- The title states the message as a full sentence.
- Anything that does not support that sentence moves or goes.

> <font color='green'>**Result**</font> A reader gets the point from the title alone.

### <font color='green'>Extending it: generate and edit in Gamma</font>

> <font color='purple'>**What do we change after the tool builds it?**</font>

1. Paste the outline into Gamma and ask for 5 slides.
2. Read only the titles, top to bottom.
3. Delete extra text, icons and invented figures.
4. Check that the last slide states the decision.

> <font color="red">**🎯 Instructor Note**</font> Menu names change often. Show the steps on your screen first.

> <font color='#b45309'>**Common mistake**</font> Accepting the tool's added statistics. Compare every number with the brief.

### <font color='purple'>Quiz 2</font>

**Question:** Which title carries one clear message?

**Options:**
- A) "Financials"
- B) "Rent, staff, visitors and decor"
- C) "40 visitors a day are expected"
- D) "Some thoughts"

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: it names a topic, not a message.
- **B)** Wrong: it holds four messages.
- **C)** Correct: one claim in a full sentence.
- **D)** Wrong: it says nothing.

---

## <font color='blue'>Topic 3: What Video Tools Can Do</font> `25 min`

> <font color='purple'>**The deck is ready. Can a clip help, and where will it fail?**</font>

### <font color='green'>Example: a short clip</font>

> <font color='purple'>**What do we ask for?**</font>

```text
5 seconds. A bright eyewear store front on an Indian high street,
evening light, slow camera move forward. No text, no logos.
```

#### <font color='#c2410c'>Logic Explanation</font>

- One scene and one camera move are easier than a story.
- Lettering is left out because moving text often breaks.

> <font color='green'>**Result**</font> A short mood clip is a realistic use.

### <font color='green'>Extending it: good uses and weak uses</font>

> <font color='purple'>**Which requests should we avoid?**</font>

| Often workable | Often weak |
|:--|:--|
| Short mood shot | Exact product details |
| Simple camera move | Readable signs and prices |
| Concept preview | Consistent faces across scenes |
| Background loop | A real store that must look true |

> <font color="red">**🎯 Instructor Note**</font> Capabilities change fast. Test with credits you can spare and note the date.

> <font color='#b45309'>**Common mistake**</font> Showing a generated store as the actual site. Label it "AI concept".

### <font color='purple'>Quiz 3</font>

**Question:** Which is the best job for a 5-second AI clip today?

**Options:**
- A) Proof of how the real Indore store looks
- B) A price list that must be read
- C) A legal product demonstration
- D) A labelled concept shot to set the mood

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: it is not a record of a real place.
- **B)** Wrong: text may be garbled.
- **C)** Wrong: details can be wrong.
- **D)** Correct: it is short, simple and honestly labelled.

---

## <font color='blue'>Topic 4: Checking Against the Brief</font> `25 min`

> <font color='purple'>**Do the deck and the clip meet what was asked?**</font>

### <font color='green'>Example: a check table</font>

> <font color='purple'>**Where does a sample result fail?**</font>

The result below is a **made-up example**.

| Requirement | Result | Verdict |
|:--|:--|:-:|
| 5 slides | 6 slides | Fail |
| Rent figure shown | Rs 1,80,000 | Pass |
| Decision asked | Present on last slide | Pass |
| Clip 5 seconds | 5 seconds | Pass |
| Clip has no text | A garbled shop sign | Fail |

#### <font color='#c2410c'>Logic Explanation</font>

- Score each line: 3 pass and 2 fail.
- Each fail has one action: merge a slide, regenerate the clip.

> <font color='green'>**Result**</font> The pitch is not ready until both fails are fixed.

### <font color='green'>Extending it: check an image on a slide</font>

> <font color='purple'>**Does the slide picture match the brief?**</font>

> <font color="red">**🎯 Instructor Note**</font> Learners score one image from their deck: subject, text, counts and tone. Share in chat.

> <font color='green'>**Result**</font> The same pass or fail method works for slides, images and clips.

### <font color='purple'>Quiz 4</font>

**Question:** A clip looks stylish but shows a fake logo. What is the right action?

**Options:**
- A) Use it, since style matters more
- B) Shorten the deck
- C) Fail it on that line and regenerate
- D) Hide the brief

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: it breaks a stated requirement.
- **B)** Wrong: this does not fix the clip.
- **C)** Correct: the brief decides.
- **D)** Wrong: the check needs the brief.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**1. What do we write first? (Topic 1)**</font>

A brief with content, tone and a mark for missing facts.

> <font color='purple'>**2. How do we build and test? (Topic 2 to Topic 4)**</font>

One message per slide, a short simple clip, then a pass or fail check.

### <font color='green'>Outcome</font>

| | "Make a great deck" | Briefed and checked |
|:--|:-:|:-:|
| Slides | 12 | 5 |
| Unsourced figures | Present | Marked or removed |
| Decision asked | Unclear | A two-week sales study |

> <font color='green'>**Therefore,**</font> let the tool draft, and let the brief decide what stays.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: one message per slide.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| AI-drafted document | State content, tone and gaps |
| One message per slide | Titles are full sentences |
| AI video | Short and simple works; exact detail does not |
| Evaluate against brief | Pass or fail every line |
| **Practical value** | You can prepare a short work pitch in an evening and defend each figure |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
