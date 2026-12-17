---
name: pre-read-generator
description: Generate a structured Markdown student pre-read for a training session, following a fixed format — a Mermaid journey map, a "What You'll Learn" section, 4-7 topic-driven Detailed Explanation sections that cover every learning objective, and exactly 5 fixed-category Practice Exercises. Use this skill whenever asked to create a student pre-read, pre-class reading, session primer, or "pre read" document for a curriculum session — including runs of the Claude Cowork Content Production Pipeline's PR module — even if the user just says "generate the pre-read for Session X" without spelling out the format.
---

# Prompt D: Session Pre-Read with Journey Map

**Mode D generates a `.md` pre-read document for students to study before class. Fixed Journey Map structure; flexible, topic-driven Detailed Explanation; fixed 5-category Practice Exercises. Audience: students.**

---

## Input: Curriculum (GATING QUESTION)

> **STOP and ask first:**
>
> Please share your complete course curriculum in order — every module, week, session number, session title, topics covered, and learning objectives.
>
> If the curriculum is incomplete, vague, or out of order, halt and request a corrected version.

---

## Input: THEN Ask Session Details (after curriculum validation)

After validating the curriculum, ask for (in one batch if unclear):

```
1. Session Name (required)
   Example: "Anomaly Detection" or "Python Basics & Decision Making"

2. Session Number (optional — used to locate the session in the curriculum, not shown in the title)
   Example: "2.1" or leave blank

3. Subtopics / Learning Outcomes (required)
   Example: "Variables, Data types, Operators, Input/Output, If-Else, Boolean logic"
   (EVERY item must appear in the Detailed Explanation or Practice Exercises substantively)

4. Prior Session (optional)
   Exact name of the session immediately before this one, from your curriculum.
   If this is the very first session in the curriculum, say "None — first session."
```

**Validation:**
- If Prior Session is given, it must exist in curriculum — halt and ask for correction if not.
- If Session Name/Number doesn't match anything in the curriculum, halt and ask for correction.
- If "None — first session" is claimed but the curriculum shows earlier sessions, halt and ask for correction.

---

## D1: Journey Map — Fixed Mermaid Template

Use EXACTLY this structure. No changes to subgraph names, node roles, classDef names/colors, arrow style, or the init/linkStyle directives.

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>[Prior Session Name]</b><br/><i>&#40;[Tag 1], [Tag 2]&#41;</i><br/>[One sentence: what was covered / the mental takeaway from that session]"])
  end
  CS{{Current Session<br/><b>[Session Name]</b><br/><i>[One descriptive tagline of this session's purpose]</i><br/>[Topic 1] &middot; [Topic 2] &middot; [Topic 3] &middot; [Topic 4]}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>[Short mini-title]</b><br/>[1-2 sentences: how today feeds the rest of the curriculum]"])
    RV(["Real-Life Value<br/><b>[Short mini-title]</b><br/>[1-2 sentences: a concrete, world-grounded reason]"])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>[Next Session Name]</b><br/><i>&#40;[Tag 1], [Tag 2]&#41;</i><br/>[One sentence: what it builds toward]"])
    F2(["Upcoming Session<br/><b>[Session After Next Name]</b><br/><i>&#40;[Tag 1], [Tag 2]&#41;</i><br/>[One sentence: what it builds toward]"])
    F3(["Upcoming Module<br/><b>[Next Module Name]</b><br/><i>&#40;[Tag 1], [Tag 2]&#41;</i><br/>[One sentence: what it covers]"])
  end
  P1 ==>|&nbsp;[1-3 word label]&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;[1-3 word label]&nbsp;| F1
  F1 ==>|&nbsp;[1-3 word label]&nbsp;| F2
  F2 ==>|&nbsp;[1-3 word label]&nbsp;| F3
  classDef previous fill:#eef4ff,stroke:#4f7ccf,color:#111827,stroke-width:2px;
  classDef current fill:#fff4d6,stroke:#d9a321,color:#111827,stroke-width:3px;
  classDef value fill:#eaf8ef,stroke:#3f9f63,color:#111827,stroke-width:2px;
  classDef future fill:#f4ecff,stroke:#8a61d1,color:#111827,stroke-width:2px;
  class P1 previous;
  class CS current;
  class CV,RV value;
  class F1,F2,F3 future;
  linkStyle default stroke-width:3px
```

### Node content rules

- **P1 (Previous Session):** the single session immediately before this one, by name. Tag list = 2 short technology/concept tags from that session. One sentence = what it covered or the mental takeaway, not a bullet list.
- **CS (Current Session):** hexagon shape (`{{ }}`), no emoji. Bold title = Session Name. Italic line = one descriptive tagline of the session's purpose (not a "Mental Shift →" reframe — a plain, specific sentence). Final line = 3-4 topic tags separated by `&middot;`, drawn from the session's subtopics.
- **CV / RV:** each gets a short bold mini-title plus 1-2 full sentences — more than a single bare sentence, but still tight.
- **F1, F2 (Upcoming Sessions):** the next two individual sessions after this one, in curriculum order, regardless of module boundary. Same tag+sentence format as P1.
- **F3 (Upcoming Module):** the next full module beyond wherever F1/F2 land — NOT an exhaustive list of every remaining module. This previews one step further out, not the whole rest of the course.

### Special case — first session in the curriculum (no Prior Session)

If this is the very first session in the curriculum, replace P1 with:

```
P1(["Program Entry Point<br/><b>Day One &mdash; No Prior Coursework</b><br/><i>&#40;Curiosity, Motivation&#41;</i><br/>Beginning the journey from zero to [course goal, one phrase]"])
```

And the `P1 ==>|label| CS` edge label becomes `&nbsp;Begin&nbsp;` instead of a transition-capability label.

### Special case — fewer than 2 upcoming sessions remain, or no module remains

- If only one individual session remains before the curriculum ends (or before the final module/capstone), show it as F1 and use F2 for the next module or capstone; omit F3.
- If this session is in the final module with no module beyond it, F3 becomes the course's Capstone/Final Project node (if the curriculum defines one) instead of "Upcoming Module." If neither an upcoming session nor an upcoming module exists at all, show only the nodes that are real — never invent a placeholder module or session to fill a slot.

### Hard rules (non-negotiable)

- Subgraph names (`Foundation`, `Value`, `Future`) and node roles (`P1`, `CS`, `CV`, `RV`, `F1`, `F2`, `F3`) are fixed.
- The 4 `classDef` lines (colors, strokes, text color, stroke-width) never change.
- Arrows are always `==>` with `&nbsp;`-padded labels — never plain `-->`.
- No emoji anywhere in the Mermaid node text or subgraph titles.
- No bullet-point highlight lists inside nodes — the lean tagline + tags + one-sentence format is fixed.
- F1/F2/F3 are never invented and never skipped when real sessions/modules exist to fill them.

---

## D2: What You'll Learn

**Fixed intro line:** `In this pre-read, you'll discover:`

Followed by **3–6 bullets**, each previewing one topic or insight from the session — framed as what the reader will discover, not necessarily starting with an imperative verb. Scoped only to this session's subtopics/LOs, not a broader module summary.

Example style: *"The real difference between AI, Machine Learning, and Generative AI — three terms that get used interchangeably but actually mean different things"* — a hook-flavored preview line, not a terse action-verb bullet.

---

## Detailed Explanation — Topic-Driven, Free-Form Sections

Replace the old fixed sub-structure entirely. Instead:

1. **Section header:** `## Detailed Explanation`
2. **One `###` subsection per major topic cluster** from the session's Subtopics/LOs. Group closely related subtopics into one section rather than one section per individual word in the list (e.g., "Hardware vs Software" is one section, not two). Typical range: **4–7 sections** depending on topic count — let the actual subtopic list drive this, don't force a fixed number.
3. **Each section title is specific and descriptive** of its actual content (e.g., "AI vs. ML vs. GenAI — three nested ideas, not three separate things"), never a generic label like "Concept" or "Overview."
4. **No fixed internal template per section.** Each section teaches its topic using whichever mix of these fits best:
   - Prose explanation with **bolded term definitions** inline (`**Term** is the process of...`)
   - Plain fenced diagram blocks (no language tag needed) for hierarchies, nested-concept breakdowns, before/after or wrong-way/right-way comparisons, numbered workflows, or timelines — this is the primary illustrative device; markdown pipe tables are not required here
   - Analogies woven naturally into prose (`A useful analogy: hardware is like a musical instrument...`) — not required to be set apart in a blockquote, and not required to hit a fixed count
   - Concrete worked examples where useful
5. **At least one callout per section**, formatted as `> **[Short Label]:** [insight]`. The label is written fresh per section to fit what's actually being emphasized — it is NOT fixed to "Watch out." Use whatever label fits: a key mental model, a common misconception, a forward-looking connection, a habit worth building, etc.
6. **The final section typically synthesizes** the topics into one coherent workflow or "bringing it together" moment, connecting back to what's ahead in the course — this mirrors the closing section pattern, though it isn't a rigid separate template, just the natural place a synthesis lands.

### Coverage rule (unchanged in spirit, restated for this structure)

Every subtopic/LO from Session Inputs must get a genuine explicit teaching moment somewhere in Detailed Explanation or Practice Exercises — directly explained, defined, or the explicit subject of an example — not merely used incidentally as background detail while teaching something else. If a listed subtopic is broad, cover its stated breadth, or explicitly note a narrowed scope in one line rather than silently dropping part of it.

---

## Practice Exercises (Exactly 5, Fixed Order, Fixed Categories)

Same 5 categories as before — only the heading format and internal flexibility change:

1. **Pattern Recognition** — classify or identify which pattern/category applies to a given scenario
2. **Spot The Error** — given a broken example, identify what's wrong and why
3. **Real-Life Application** — apply the concept to a real-world scenario
4. **Concept Detective** — explain a surprising or non-obvious result
5. **Planning Ahead** — build a checklist, decision tree, or make a reasoned choice between options

**Heading format (bold lead-in, not an H3 heading):**

```markdown
**1. Pattern Recognition — [Specific, scenario-flavored subtitle]**

[Scenario or question. May include multiple labeled sub-items (A, B, C) if the exercise
naturally involves classifying or comparing several small items rather than one single case.]

---

**2. Spot The Error — [Specific subtitle]**

[Content]

---
```

All 5 mandatory, in this fixed order, separated by `---`. The subtitle after the em dash is written fresh per exercise to fit its actual content — not a fixed phrase.

---

## Formatting Rules — Document Structure

```markdown
# [Session Name]

[Mermaid Journey Map from D1]

---

## What You'll Learn

In this pre-read, you'll discover:

- [Discovery bullet 1]
- [Discovery bullet 2]
- [Discovery bullet 3]
- [Optional: bullet 4-6]

---

## Detailed Explanation

### [Specific topic section title 1]

[Free-form content per the rules above]

---

### [Specific topic section title 2]

[...]

---

[... 4-7 sections total ...]

---

## Practice Exercises

**1. Pattern Recognition — [subtitle]**

[...]

---

**2. Spot The Error — [subtitle]**

[...]

---

**3. Real-Life Application — [subtitle]**

[...]

---

**4. Concept Detective — [subtitle]**

[...]

---

**5. Planning Ahead — [subtitle]**

[...]
```

### Hard formatting rules

- **Title:** `# [Session Name]` only — no "Pre-Read:" prefix, no session number, no colon-separated label.
- **D1:** Fixed Mermaid template exactly as specified above (layout, subgraph names, node roles, classDef colors, arrow style, special cases).
- **D2:** Fixed intro phrase, 3–6 discovery-style bullets.
- **Detailed Explanation:** 4–7 free-form topic sections, each with ≥1 flexible-label callout; fenced diagram blocks preferred over markdown tables for illustrative/comparative content.
- **Practice Exercises:** Exactly 5, fixed order, fixed categories, bold lead-in heading with em dash, multi-part sub-items allowed.
- **Every subtopic/LO in Session Inputs:** must appear with substantive, non-incidental content somewhere in Detailed Explanation or Practice Exercises.
- **No content after the final Practice Exercise:** no summary, no save confirmation inside the file.

---

## Output File Handling

After the complete pre-read content is generated and passes Phase 3:

- **If a file-creation tool is available in the current environment:** save the pre-read to the working directory as a `.md` file.
  - **Filename convention:** `[Session_Name]_preread.md`
    - Spaces → underscores
    - Strip colons, dashes, slashes, emoji, and other special characters
    - Example: Session Name "Python Basics & Decision Making" → `Python_Basics_Decision_Making_preread.md`
  - Confirm the save in a short, separate chat message after the file is written. Never write a save confirmation inside the file itself.
- **If no file-creation tool is available:** output the complete `.md` content directly in the response exactly as specified, with no file-save claim and no save-related commentary.

---

## Phase 0: Content Load & Depth Check

1. Scan the curriculum: locate this session, identify the Prior Session (or confirm "first session"), identify the next 2 sessions and the next module.
2. If Prior Session is not the very first session, confirm it's named accurately — no reteaching its content, just a lean reference.
3. Group the session's subtopics/LOs into 4-7 topic clusters for the Detailed Explanation sections.
4. Verify every subtopic/LO is assigned to at least one cluster or a Practice Exercise — nothing left uncovered.

---

## Phase 1: Silent Internal Audit (never printed)

1. Verify Prior Session exists in curriculum (or the first-session special case correctly applies).
2. Verify F1/F2 are the two real next sessions in curriculum order, and F3 is the real next module (or the correct fallback per the special-case rules).
3. Count subtopics/LOs in Session Inputs; confirm each is covered substantively, not incidentally.
4. Verify Detailed Explanation has 4-7 sections, each with at least one `> **Label:**` callout.
5. Verify all 5 Practice Exercise categories are present, in fixed order.

---

## Phase 3: Evaluation Before Delivery (silent, never printed)

### Part 1 — Structural Deviation Check

- [ ] Title is `# [Session Name]` only — no prefix, no number
- [ ] D1 uses the fixed Mermaid template exactly: `flowchart TB`, init directive, subgraph names (`Foundation`, `Value`, `Future`), node roles (`P1`, `CS`, `CV`, `RV`, `F1`, `F2`, `F3`), 4 classDef lines unchanged, `==>` arrows with `&nbsp;`-padded labels, `linkStyle default stroke-width:3px`
- [ ] P1 correctly reflects Prior Session, or correctly applies the "Day One" special case if this is the first session
- [ ] F1/F2 are the real next 2 sessions in curriculum order; F3 is the real next module (or correct fallback) — never invented, never skipped when real ones exist
- [ ] No node uses a bullet-point highlight list — lean tagline + tags + one sentence only
- [ ] No emoji anywhere in the Mermaid diagram
- [ ] D2 uses the fixed intro phrase and has 3-6 discovery-style bullets scoped to this session only
- [ ] Detailed Explanation has 4-7 topic-driven sections with specific, descriptive titles (not generic labels)
- [ ] Every Detailed Explanation section has at least one `> **Label:**` callout with a purpose-fit label (not forced to "Watch out")
- [ ] Fenced diagram blocks are used for illustrative/comparative content rather than mandatory pipe tables
- [ ] Practice Exercises: exactly 5, fixed order, fixed categories, bold lead-in with em dash, `---` separators
- [ ] Every subtopic/LO in Session Inputs appears with substantive, non-incidental content
- [ ] No content after the final Practice Exercise

### Part 2 — LO-by-LO Coverage Check

For each subtopic/LO in Session Inputs:
```
[ ] LO: [name]
    Appears in: Detailed Explanation section [title] OR Practice Exercise [1-5]
    Format: [full teaching / compressed / practice-focused]
```

If any LO is missing or only mentioned incidentally → DEFECT → halt and fix.

---

## Now Generate

1. **Locate the session in the curriculum**, determine Prior Session (or first-session case), the next 2 sessions, and the next module — before writing anything.

2. **Group subtopics/LOs into 4-7 topic clusters** for the Detailed Explanation sections.

3. **Build D1 using the exact fixed Mermaid template**, applying the correct special case if this is the first session or if fewer than 2 upcoming sessions/no upcoming module remain.

4. **For D2:** use the fixed intro phrase; write 3-6 discovery-style bullets.

5. **For each Detailed Explanation section BEFORE finalizing it:**
   - Verify it has a specific, descriptive title
   - Verify it has at least one `> **Label:**` callout
   - Verify its subtopic(s) are taught substantively, not incidentally
   - If any requirement is missing, fix it now

6. **For Practice Exercises:** verify all 5 fixed categories are present, in order, with bold lead-in headings.

7. **Run Phase 3 silently** (both parts). If any check fails, fix the defect before output.

8. **Output the complete, valid `.md` pre-read, then follow Output File Handling above.** No preamble, no checklist. The file is production-ready for students to read before class.

**Start with the header and Journey Map.**
