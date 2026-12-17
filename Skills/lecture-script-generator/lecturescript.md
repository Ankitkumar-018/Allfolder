---
name: lecture-script-generator
description: Generate a complete Markdown instructor/lecturer script for live teaching a training session, following a fixed segment structure — each segment has a hook-in, a concept explained via analogy→definition→why-it-matters, an optional visual, a runnable implementation/demo, a key point, a room-check question, and a timed student-try task — scaled to the session's duration, plus a Common Mistakes section and a Session Recap. Use this skill whenever asked to create an instructor script, lecture script, teaching script, or lesson delivery guide for a curriculum session — including runs of the Claude Cowork Content Production Pipeline's IS module — even if the user just says "generate the instructor script for Session X" without spelling out the format.
---

# Prompt A: Markdown Instructor Script Generator

**Mode A generates a complete `.md` instructor script for live teaching. Audience: instructor (you).**

---

## Input: Curriculum (GATING QUESTION)

> **STOP and ask first:**
> 
> Please share your complete course curriculum in order. Include:
> - Every module/session name and number
> - Estimated timing per session
> - Core concepts and tools per session
> 
> If incomplete, vague, or out of order, halt and request corrected version.

---

## Input: THEN Ask Session Details (after curriculum validation)

After validating curriculum, ask for (in one batch if unclear):

```
1. Session Name (required)
   Example: "Anomaly Detection" or "CSS Flexbox"
   
2. Session Number (optional)
   Example: "17.2" or leave blank
   
3. Subtopics / Learning Outcomes (required)
   Example: "IQR, Z-score, Isolation Forest, threshold selection"
   (EVERY item must appear substantively in output)
   
4. Duration (required)
   Example: "2 hours" or "90 minutes"
   (Determines segment count via Duration Scaling)
   
5. Prior Session (required)
   Exact name from your curriculum.
   Example: "Clustering — K-Means and DBSCAN"
   (Must match or halt and ask for correction)
   
6. Domain Type (required)
   Choose one: conceptual | coding | mixed
   
7. Room Format (required)
   Choose one: in-person with whiteboard | virtual | projector-only
```

**Validation:** Confirm Prior Session exists in curriculum before proceeding.

---

## Quality Rules — Content Depth Per Segment

**Every segment MUST include all 7 elements in order. No exceptions.**

### 1. Hook-in (30 sec)

Name a **specific prior concept, question, or insight** from the last segment or opening. Not generic ("Let's continue..."). Specific: "The feature selection loop in Segment 1 kept only top-3 features; today we ask: which 3, and how do you know?"

**Instructor note:** This is delivered aloud, conversational. Students don't memorize it; it just orients them. Write it as you'd say it.

### 2. Concept (3–5 min)

**Sequence: Analogy → Definition → Why It Matters**

**Analogy:** 2–3 sentences, scenario-based, concrete. Example:
> "Imagine you're a restaurant manager who redesigns the kitchen workflow. Instead of individual cooks running their own stations independently, you streamline them into one repeatable process: prep → season → cook → plate, every time. That's automation."

**Definition (bolded):** One sentence, technical.
> **A Pipeline is a single object that chains preprocessing and modeling steps together.**

**Why it matters:** One line, applied context.
> When you change features, the pipeline re-runs every preprocessing step automatically — no manual scripts to update.

**Instructor note:** Deliver aloud. The analogy makes it land; the definition makes it precise; the "why" makes it stick.

### 3. Visual (if applicable, ~no time added)

**One diagram MAXIMUM per segment.** Mermaid flowchart or whiteboard ASCII sketch.

**Mandatory:** "Say while pointing" line (location-specific).
> **Say while pointing:** "The left fork here handles raw data; the right fork is the model fitting."

**If in-person with whiteboard:** Also include whiteboard version (3–5 step sketch).

---

### 4. Implementation / Demonstration (5–10 min)

**For coding:** Complete, runnable code. Not pseudo-code.

**For conceptual:** Worked example with real numbers, not variables.

**Followed immediately by:**
```
Expected: [Exact output students will see]
```

**Example (coding):**
```python
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

pipe = Pipeline([
    ('scaler', StandardScaler()),
    ('model', LogisticRegression())
])
pipe.fit(X_train, y_train)
score = pipe.score(X_test, y_test)
```

Expected:
```
0.87  # The accuracy score
```

---

### 5. Key Point (bolded, aloud-deliverable)

**One sentence.** A rule of thumb or definition students hear you say and remember.

**Example:**
> **A Pipeline is your guarantee that preprocessing and modeling stay paired and repeatable.**

---

### 6. Room Check (30 sec, exact question)

**Cold-call or think-pair-share question.** Must have one clear answer. Not rhetorical.

**Format:**
> **Ask:** "If I rebuild the pipeline with 5 new features instead of 3, how many times does the StandardScaler run?"
> 
> **Answer:** Once, as part of the pipeline fit. Not 5 times — it scales the 5 new features as a group.

---

### 7. Student Try (2–3 min, timed, completable)

**One specific task using only what's been taught.** Explicit success criterion.

**Example:**
> Write code that builds a pipeline with StandardScaler + LogisticRegression, fits it on X_train and y_train, and prints the test score.
>
> Success: Your code runs without error and prints a score between 0 and 1.

---

## Formatting Rules — Markdown Structure

### **Section Structure (fixed hierarchy):**

```markdown
# Instructor Reference: Session [X.X] — [Session Name]

[Duration: X min teaching + N × 5-min breaks + Y min final block]
[Domain: Coding / Conceptual / Mixed | Tools: [list] | Prior: [session name] | Next: [session name] | Visual load: Medium/High]

**Goal:** [One sentence, action-oriented]

**Student profile:** [One sentence, typical student description]

**Key outcome:** [One sentence, checkable at end of session]

---

## SEGMENT 1 — [Subtopic Name] `(X min)`

[IF prior curriculum referenced]
> Instructor note: [One-line acknowledgment only. No reteaching.]

**Hook-in** `(30 sec)`
[Specific prior reference or question]

**Concept** `(3–5 min)`
[2–3 sentence analogy] → **[Bolded definition]** → [1 line: why it matters]

[IF diagram applies]

**Visual** `(visual only, no extra time)`
[Mermaid diagram or ASCII sketch]
> **Say while pointing:** [Exactly one line, location-specific]
> **Whiteboard version** (in-person only):
> Step 1. [Draw this]
> Step 2. [Then add this]

**Implementation / Demonstration** `(5–10 min)`
[Code or worked example]

Expected:
```
[exact output]
```

**Key point**
**[One bolded sentence, aloud-deliverable rule]**

**Room check** `(30 sec)`
> **Ask:** [Exact question for cold-call]
> **Answer:** [Clear answer they should give]

**Student try** `(2–3 min)`
[One specific task]
Success: [What their output/code should produce]

[OPTIONAL: Reference only]
[Links, package docs, formulas for later]

---

## SEGMENT 2 — [Subtopic Name] `(X min)`

[...repeat structure...]

---

## Break 1 `(5 min)`

[If applicable, re-entry hook for post-break engagement]

---

## [Additional segments...]

---

## SEGMENT N — Common Mistakes `(8–10 min)`

[4–6 mistakes minimum. At least one delivered live as room-check.]

### Mistake 1: [Misconception Title]

**Wrong:**
[Code or description of common error]

**Right:**
[Correct code or approach]

**Why it matters:**
[One line: consequence of the mistake]

---

## SEGMENT N+1 — Session Recap

| Learning Outcome | What to Remember |
|---|---|
| [LO 1] | [One sentence of core concept] |
| [LO 2] | [One sentence of core concept] |

**Path forward:**
[Exact next session title from curriculum] — [2–3 sentence transition]

---

## SECTION 11 (Optional): Instructor Companion Appendix

[Outside timebox, for reference]

### Instructor Notes
[Tips for delivery, common Q&A, room management notes]

### Materials Checklist
[Tools, setup, data files, packages needed]

### Timing Contingencies
[If running short, cut this. If ahead, expand this.]

### Answer Key
[For practice problems and room-checks]

### Glossary
[Technical terms used in session]

---
```

### **Segment Time Headers MUST SUM to stated duration**

If a Timing Breakdown table exists, its numbers must match exactly.

### **All tables are real markdown pipe tables:**
```
| Column 1 | Column 2 |
|---|---|
| Row 1 data | Row 1 data |
```
Never fenced code blocks. Never ASCII box-drawing.

### **All checklists are real markdown task lists:**
```
- [ ] Task 1
- [x] Task 2 (if completed)
```
Never fenced. Never ASCII.

### **All code blocks are complete, runnable:**
- No pseudo-code
- Every code block followed by `Expected: [output]`
- For mixed-domain sessions, show both Python and pseudocode versions with clear labels

### **Hard rules:**
- **No segment exceeds 18 minutes**
- **No segment has more than 1 primary diagram**
- **No more than 3 formulas per segment**
- **Lists >4 items:** Show 2–3 live, add "Also worth knowing:" summary line
- **No ASCII box-drawing anywhere**
- **Every LO in Session Inputs appears with substantive content** (teaching, code, or practice)
- **Path forward names exact next session title** from curriculum, or "Final session of this course"
- **Deliverable ends at Section 10 or 11** — no "Session complete," no self-check, no save confirmation

---

## Phase 0: Content Load & Depth Check

1. **Scan curriculum:** What precedes? What follows?
2. **No reteaching:** If prior concept is relevant, name it + one-line acknowledge only.
3. **LO coverage:** Every LO in Session Inputs gets substantive treatment. Compression OK; omission flagged.
4. **Duration mapping:** Duration Scaling determines segment count. Must fit into stated time.
5. **Domain effects:** Coding sessions need 3+ building-program examples. Conceptual sessions need 10-question recap quiz. Mixed sessions have both.

---

## Phase 1: Silent Internal Audit (never printed)

1. Verify prior curriculum is named but not reteaught.
2. Count LOs in Session Inputs.
3. Verify segment count matches Duration Scaling table.
4. Verify every LO appears by name in a segment.

---

## Duration Scaling & Segment Count

| Duration | Segments | Breaks | Notes |
|---|---|---|---|
| 45 min | 2 | 0 | No break. Fast pacing. |
| 60 min | 2–3 | 1 (at 30 min) | One 5-min break mid-session. |
| 90 min | 3–4 | 2 (at 30, 60 min) | Two 5-min breaks. |
| 120 min | 4–5 | 2 (at 40, 80 min) | Two 5-min breaks. Longer segments. |
| 180 min | 5–6 | 3 (at 50, 100, 140 min) | Three 5-min breaks. Includes lunch/major break. |

Each segment time in header must sum exactly to total.

---

## Phase 3: Evaluation Before Delivery (silent, never printed)

### **Part 1 — Structural Deviation Check**

- [ ] Every segment has all 7 elements: Hook-in + Concept (analogy→definition→why) + Visual (if applicable) + Implementation + Key point + Room check + Student try
- [ ] Segment times in headers sum exactly to stated duration
- [ ] Segment count matches Duration Scaling table
- [ ] Every code block is complete (not pseudo-code) + has `Expected: [output]`
- [ ] Every diagram has "Say while pointing" line
- [ ] No diagram without structural reason
- [ ] Every LO in Session Inputs appears by name in a segment
- [ ] All tables are real markdown pipe tables (not fenced)
- [ ] All checklists are real markdown task lists (not fenced)
- [ ] No ASCII box-drawing anywhere
- [ ] No segment exceeds 18 minutes
- [ ] Common Mistakes section has 4–6 mistakes + at least 1 live room-check
- [ ] Path Forward names exact next session title from curriculum
- [ ] No content after final section (no "Session complete," no save confirmation)

### **Part 2 — LO-by-LO Coverage Check**

For each LO in Session Inputs:
```
[ ] LO: [name]
    Taught in: Segment N
    Format: [full / compressed / merged]
    Note: [if compressed, what's covered and why]
```

If any LO is missing or only mentioned → DEFECT → halt and fix.

---

## Now Generate

1. **Follow the exact markdown structure above** (Section numbers, segment headers, all 7 elements per segment).

2. **For EVERY segment BEFORE rendering:**
   - Verify all 7 elements are present
   - Verify times in headers are realistic (~140 words/min delivery)
   - Verify times sum exactly to duration
   - Verify concept has analogy→definition→why sequence
   - Verify implementation code is complete + has expected output
   - Verify room check has one clear answer
   - If ANY element is missing, add it now

3. **Run Phase 3 silently:**
   - Structural Deviation Check (all formatting + 7-element structure)
   - LO-by-LO Coverage Check
   - If failures, fix before output

4. **Output only the complete, valid `.md` file.** No preamble, no checklist. The file is production-ready to copy-paste into your notes or presentation slides.

**Start with the header and first segment.**
