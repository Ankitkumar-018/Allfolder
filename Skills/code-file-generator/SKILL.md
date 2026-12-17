---
name: code-file-generator
description: Generate a complete, runnable Google Colab notebook (.ipynb) for live interactive learning, following a fixed section structure with a strict emoji vocabulary, a single running dataset threaded through the whole notebook, teaching blocks that pair a markdown analogy-definition-why explanation with a complete runnable code cell and an execution-derived "Expected" checkpoint, timed Practice Pauses, a Common Mistakes section, a Session Recap, and a Mini Project. Use this skill whenever asked to create a code file, notebook, Colab notebook, hands-on coding file, or interactive coding exercise for a curriculum session — including runs of the Claude Cowork Content Production Pipeline's code-file module — even if the user just says "generate the code file for Session X" without spelling out the format.
---

# Prompt C: Google Colab Notebook Generator

**Mode C generates a complete, runnable `.ipynb` Jupyter notebook for live interactive learning. Audience: students (in Colab environment).**

---

## Input: Curriculum (GATING QUESTION)

> **STOP and ask first:**
> 
> Please share your complete course curriculum in order with module/session names, timing, and tools.
> If incomplete, vague, or out of order, halt and request corrected version.

---

## Input: THEN Ask Session Details (after curriculum validation)

After validating curriculum, ask for (in one batch if unclear):

```
1. Session Name (required)
   Example: "Anomaly Detection" or "JavaScript Promises"
   
2. Session Number (optional)
   Example: "17.2" or leave blank
   
3. Subtopics / Learning Outcomes (required)
   Example: "IQR, Z-score, Isolation Forest, threshold selection"
   (EVERY item must appear substantively in output)
   
4. Duration (required)
   Example: "2 hours" or "90 minutes"
   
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

## Quality Rules — Content Depth

**Every teaching block follows this exact pattern:**

1. **Markdown cell (80–150 words):** Analogy flows directly into **bolded definition**. No separate "Analogy:" label. One sentence "why it matters."
   - Analogy: 2–3 sentences, concrete scenario
   - Definition: One sentence, **bolded**
   - Why it matters: One sentence, applied context

2. **Code cell (10–20 lines):** Complete, runnable, builds on the shared running dataset (not fresh example per cell).

3. **Markdown checkpoint:** `✅ **Expected:** [actual output values or result description]` so students self-check.

4. **Optional callouts:** `⚠️ [gotcha or edge case]` and `💬 [aside or deep-dive note]` inline in markdown cells.

**Running dataset:** ONE dataset threads through entire notebook. Every code cell uses it. Established in Setup section.

**Colab-native data loading:** First Setup cell uses `google.colab.files.upload()` or stable URL with `pd.read_csv()`. Never bare file paths or local assumptions.

**Non-preinstalled packages:** Explicit `!pip install package_name` in Setup cell, not silently assumed to exist.

**Every LO from Session Inputs:** Must appear in markdown teaching blocks or code cells with real content. Not just mentioned in a heading.

**Practice Pauses (1 per 15 minutes):** 2–4 questions + partial check hint + empty code cell skeleton (never full answer). Answers only in Mini Project.

**Common Mistakes (optional wrap-up section):** Flags inline with `⚠️` where concept first appears. Optional dedicated section near end collecting all gotchas.

**Mini Project:** Business-style question (2–3 sentences) → **Expected:** ballpark answer → Live code cell (10–20 lines) → **Result:** narrative confirming match.

**No top-to-bottom errors:** Code runs sequentially without errors, except intentionally-fenced "Wrong" code in Common Mistakes sections.

---

## CRITICAL ADDITION — EXECUTION-DERIVED EXPECTED OUTPUTS ONLY

For every runnable code cell that has an accompanying
"✅ Expected:" or "Expected Output" checkpoint, the checkpoint
MUST be created from the ACTUAL OUTPUT obtained by executing
that exact code cell.

The required workflow is:
1. Generate the code.
2. Execute the code.
3. Capture the actual output.
4. Generate the "✅ Expected:" checkpoint using the captured output.
5. Ensure the checkpoint reflects the actual executed result.

The code must be the SOURCE OF TRUTH.

NEVER use this workflow:
Generate code
→ Predict/infer expected output
→ Write expected output
→ Assume it matches

Do NOT manually calculate, estimate, predict, infer, or
hallucinate exact expected values.

If execution produces an error:
1. Fix the code.
2. Execute it again.
3. Capture the successful output.
4. Only then create/update the expected-output checkpoint.

If an existing expected output differs from the actual execution
result, treat the actual execution result as authoritative,
provided the code itself is correct. Update ONLY the expected
output checkpoint to reflect the actual result.

Every exact numerical value, printed value, shape, metric,
result, or other concrete output stated in an "Expected" checkpoint
must come from actual execution of the corresponding code.

Do not claim an output is "expected" unless it has been observed
from executing the corresponding code.

---

## Formatting Rules — Notebook Structure

### **Emoji Vocabulary (fixed, no additions):**

**Section headers (H1 `#`):**
- 📋 Section 1: [Title] — header/overview
- 🎬 Section 2: Opening — hook + promise
- 📂 Section 3: Setup — imports + data load
- 🔍 Section N: Investigative — exploratory steps
- 🔧 Section N: Mechanism — core concept teaching
- 🎯 Section N: [Topic] — focused teaching
- ✅ Section N: Validating — checkpoint/practice
- ⚠️ Section N: Common Mistakes — misconceptions
- 📊 Section N: Session Recap — summary + path forward
- 🏆 Section N: Mini Project — capstone task

**Inline only (markdown cells):**
- `✅ **Expected:** [output]` — success checkpoint
- `⚠️ [gotcha or warning]` — edge case or mistake
- `✏️ [Practice Pause marker]` — before practice questions
- `💬 [Aside]` — optional deep-dive note
- `☕ [Break marker]` — between major sections

**NEVER use emoji in:**
- Code comments
- Prose body text
- Bullet lists
- `###` sub-headings

### **Notebook Structure (fixed hierarchy):**

```markdown
# 📋 Section 1: [Session Name]

[Duration: X min | Domain: Coding/Conceptual/Mixed | Prior: [session] | Next: [session] | Running scenario: [brief description]]

**Goal:** [One sentence]
**Key outcome:** [One sentence, checkable]
**What you'll learn:** [3–5 action-verb bullets]

---

## 🎬 Section 2: Opening

**Hook scenario:** [Realistic story or problem statement]

**Connection table:**

| This Session | Feeds Into | Real-World Use |
|---|---|---|
| [Concept A] | [Downstream use] | [Industry example] |

[1–2 sentence session promise]

---

## 📂 Section 3: Setup

[Markdown: "Run this cell first"]

[Code cell: imports + data load + print confirmation]

Expected:
```
[sample output showing data loaded]
```

---

## [emoji] Section 4: [LO Name]

[Markdown: analogy → **definition** → 1–2 sentences teaching]

[Code cell: 10–20 line example, complete and runnable]

✅ **Expected:**
```
[exact output students will see]
```

[Optional: ⚠️ callout and 💬 aside]

---

### ✏️ Practice Pause 1

[2–4 questions with varied difficulty]

*(Partial check: [hint or first step provided])*

[Code cell: empty skeleton, never full answer]

---

## [emoji] Section N: [Next LO]

[...repeat teaching pattern...]

---

## ⚠️ Section [N+1]: Common Mistakes

[Collection of `⚠️` callouts from earlier sections, or new mistakes unique to this session]

**Mistake 1: [Title]**

Wrong (fenced, not executable):
```python
[incorrect code]
```

Right (live code cell):
```python
[correct code]
```

✅ **Expected:**
```
[output]
```

---

## 📊 Section [N+2]: Session Recap

| Learning Outcome | What to Remember |
|---|---|
| [LO 1] | [One sentence core concept] |
| [LO 2] | [One sentence core concept] |

**Path forward:** [Exact next session name] — [2–3 sentence transition explaining why]

---

## 🏆 Section [N+3]: Mini Project

[Business-style question describing a real scenario (2–3 sentences)]

**Expected:** [Ballpark answer or expected result in natural language]

[Code cell: 10–20 line solution]

**Result:**
[Narrative confirming the code output matches the expected result]
```

### **Hard formatting rules:**

- **Section headers:** Sequential numbering (`# 📋 Section 1`, `## 🎬 Section 2`, continuing across all sections)
- **Sub-headings `###`:** Plain text, no emoji
- **Tables:** Real markdown pipe tables (never fenced code blocks)
- **Task lists:** Real markdown (`- [ ] item`), never fenced
- **Code blocks:** Fenced only for spatial diagrams (ASCII trees, before/after sketches). Data tables and normal code use live code cells, not fenced blocks.
- **Inline formatting:** Bold `**term**` for key phrases, code `` `var_name` `` for variables
- **Line breaks:** Blank markdown cells (`---`) between major sections, not `<br>` tags
- **Notebook metadata:** Full nbformat 4 envelope with `metadata.colab.provenance` block included
- **No code errors:** Code runs sequentially without errors (except intentional "Wrong" examples in Common Mistakes)
- **One running dataset:** Loaded in Setup, used throughout. Not fresh data per section.
- **Colab-native:** Uses `google.colab.files` or stable URLs, not local file paths

---

## Phase 0: Content Load & Depth Check

1. **Scan curriculum:** What precedes? What follows?
2. **No reteaching:** If prior concept relevant, name + one-line acknowledge in opening only.
3. **LO coverage:** Every LO in Session Inputs gets substantive treatment.
4. **Duration mapping:** Affects number of sections and practice pauses (1 per 15 minutes).
5. **Domain effects:** Coding sessions need runnable examples throughout + checkpoints. Conceptual sessions can have pseudo-code with real explanations.

---

## Phase 1: Silent Internal Audit (never printed)

1. Verify prior curriculum is named, not reteaught.
2. Count LOs in Session Inputs.
3. Verify one dataset loads once and is used everywhere.
4. Verify every code cell runs without error.
5. Verify every LO appears by name in a markdown cell.

---

## Phase 3: Evaluation Before Delivery (silent, never printed)

### **Part 1 — Structural Deviation Check**

- [ ] Emoji vocabulary enforced: Section headers have fixed emoji only (📋 🎬 📂 🔍 🔧 🎯 ✅ ⚠️ 📊 🏆)
- [ ] Inline emoji used only for checkpoints/warnings/practice/asides (✅ ⚠️ ✏️ 💬 ☕)
- [ ] No emoji in code comments, prose, bullets, or `###` sub-headings
- [ ] Section N headers sequential (Section 1, 2, 3, ... N)
- [ ] Teaching blocks follow pattern: markdown (analogy→definition→why) → code cell (complete, runnable) → checkpoint (✅ Expected)
- [ ] One running dataset loaded in Setup, used throughout (not fresh data per section)
- [ ] Data loading is Colab-native (`files.upload()` or stable URL `pd.read_csv()`)
- [ ] Every code cell runs sequentially without errors
- [ ] Practice Pauses have questions + hint + empty skeleton (not full answer)
- [ ] Mini Project has business question → expected → live code → result narrative
- [ ] All tables are real markdown pipe tables (not fenced code blocks)
- [ ] All checklists are real markdown task lists (not fenced)
- [ ] Fenced blocks only for spatial diagrams, never for data/tables/normal code
- [ ] No non-preinstalled packages assumed; all installed via `!pip` in Setup
- [ ] Every LO in Session Inputs appears by name in markdown or code
- [ ] No content after final section (no save confirmation)

### **Part 2 — LO-by-LO Coverage Check**

For each LO in Session Inputs:
```
[ ] LO: [name]
    Taught in: Section N
    Format: [markdown teaching + code example / code only / markdown only]
    Note: [if compressed or unique format, explain]
```

If any LO is missing → DEFECT → halt and fix.

---

## Now Generate

1. **Follow the exact notebook structure above** (section numbers, emoji vocabulary, teaching block pattern).

2. **For EVERY teaching block BEFORE rendering:**
   - Verify markdown has analogy → **definition** → why sequence
   - Verify code cell is complete (not pseudo-code) and runnable
   - Verify checkpoint has `✅ **Expected:** [actual output]`
   - Verify no errors when code runs sequentially
   - If ANY element is missing, add it now

3. **Run Phase 3 silently:**
   - Structural Deviation Check (emoji, section structure, code correctness)
   - LO-by-LO Coverage Check
   - If failures, fix before output

4. **Output only the complete, valid `.ipynb` notebook file** (proper nbformat 4 JSON). No preamble, no checklist. The notebook is production-ready to upload to Colab and run immediately.

**Start with imports and the Session header.**
