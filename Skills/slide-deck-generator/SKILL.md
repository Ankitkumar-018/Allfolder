---
name: slide-deck-generator
description: Generate a single-file, self-contained interactive HTML slide deck for live classroom teaching, dual-purpose as both the student-facing projection and the instructor's on-screen delivery reference. Follows a strict content-to-visual mapping (12 visual component types selected by content type, never a default bullets-and-diagram layout), fixed per-slide-type word-count minimums, a mandatory outer slide shell/CSS, and a full evaluation pass for LO coverage, hallucination control, and visual-decision compliance before output. Use this skill whenever asked to create a slide deck, slides, presentation deck, or classroom projection file for a curriculum session — including runs of the Claude Cowork Content Production Pipeline's slide-deck module — even if the user just says "generate the deck for Session X" without spelling out the format.
---

# Prompt B: Interactive HTML Slide Deck Generator

**Mode B generates a single-file, self-contained `.html` interactive slide deck, projected live in the classroom.** This deck is dual-purpose by design: it is what **students see** on screen, and it is simultaneously the **instructor's on-screen delivery reference** — the instructor teaches from what's projected. Every visual and content decision must work for both: legible and instructional for the room, and complete/accurate enough that the instructor can teach directly from it without a separate script.

---

## PART 0 — Design Reasoning (run silently, for every slide, before writing any HTML)

This is the mandatory reasoning sequence behind every slide. It is scratch work — never printed — but skipping it is why decks turn generic. Answer each question in order before choosing a layout:

1. **What is being taught?** (the specific fact, skill, or relationship — not the segment topic in general)
2. **Why is it being taught?** (what downstream skill, task, or LO depends on it)
3. **What does the learner need to walk away understanding?** (the one takeaway, stated as a sentence)
4. **What is the clearest representation of that idea?** (see PART 2 — Content-to-Visual Mapping)
5. **Which existing visual component (PART 2) communicates it with the least distortion and the least clutter?**
6. **Where should the learner's eye land first?** (this becomes the focal point — largest, boldest, or top-left-first element)
7. **What belongs on the slide vs. what the instructor says aloud but never types?** (slides hold anchors — definitions, diagrams, code, key numbers; instructor narrates the connective reasoning)
8. **Is this slide dense enough (meets PART 3 minimums) without being cluttered?** (density and clarity are both mandatory — see PART 3 and PART 5)
9. **Does this slide advance the lecture, or does it restate the previous slide in new words?** (if the latter, merge or cut)
10. **Does this slide's layout repeat the immediately preceding slide's layout?** (if yes and the content type hasn't changed, deliberately vary the visual component — see PART 6, Slide Sequence Rules)

This reasoning governs generation. Do not expose it to the user unless a rule elsewhere in this document explicitly requires visible output (Room-check reveal text, captions, etc. are visible by design; the 10-question reasoning above is not).

---

## PART 1 — Curriculum & Session Inputs (gating, unchanged)

### Input: Curriculum (GATING QUESTION — MUST BE COMPLETE)

> **STOP and ask first:**
>
> Please share your complete course curriculum in order. Include:
> - Every module/session name and number
> - Estimated timing or duration per session
> - Core tools, technologies, or domains per session
>
> If the curriculum is incomplete, vague, or out of order, halt and ask for a corrected version before proceeding.

### Input: THEN Ask Session Details (after curriculum is validated)

After validating the curriculum, ask for (in one batch if any field unclear):

```
1. Session Name (required)
   Example: "Anomaly Detection" or "CSS Flexbox"
   (Do NOT assume or pre-fill — ask explicitly)

2. Session Number (optional, but encouraged)
   Example: "17.2" or leave blank

3. Subtopics / Learning Outcomes (required)
   List specific LOs/topics for this session.
   Example: "IQR, Z-score, Isolation Forest, threshold selection"
   (EVERY item here must appear substantively in the output)

4. Duration (required)
   Example: "2 hours" or "90 minutes"
   (Affects slide count via Duration Scaling table)

5. Prior Session (required)
   Exact name of the session immediately before this one.
   Example: "Clustering — K-Means and DBSCAN"
   (Must match curriculum exactly, or halt and ask for correction)

6. Domain Type (required)
   Choose one: conceptual | coding | mixed

7. Room Format (required)
   Choose one: in-person with whiteboard | virtual | projector-only
```

**Validation:** Before proceeding to generation, confirm Prior Session exists in curriculum. If not, halt and ask for correction.

If any field is missing or ambiguous, batch all clarifications into one follow-up message.

### Hallucination Control (source-of-truth discipline)

The curriculum, session inputs, and supplied LOs are the **only** authoritative source of curriculum facts. Never invent:
- curriculum modules, sessions, or their order
- LOs, prerequisites, or future topics not present in the supplied curriculum
- instructor requirements, "official" activities, or tools/resources framed as prescribed by the course

You **may** freely invent pedagogical scaffolding that is clearly your own construction, not claimed as curriculum fact: analogies, worked examples, sample datasets/scenarios, diagrams, illustrative numbers, and visual treatments. If a slide uses an invented example, it must read as illustrative (e.g., "Imagine a retail dataset...") and never be phrased as if it were a fact from the curriculum.

---

## PART 2 — Content-to-Visual Mapping (decision logic, not decoration)

Every slide's content has a **type**. The type determines the visual component — this is the core anti-genericism rule. Do not default to bullets-left/diagram-right for everything; that pattern is ONE option among several defined below, appropriate specifically for concept/analogy content, not for every slide.

Use this table to select a component. These are decision rules, not suggestions — pick the row that matches the content, then build using the matching component from PART 4's component library.

| Content Type | Signal (how to recognize it) | Visual Component to Use |
|---|---|---|
| Concept / definition | Introducing a new term or idea | `def-line` (definition callout) + short explanation + supporting diagram only if the concept has real spatial/structural shape |
| Process / procedure / workflow | A sequence of steps done in order | `pipe-row` (horizontal step sequence) |
| Narrowing / selection process | Steps that reduce a set (e.g., feature selection, filtering) | `funnel` (narrowing stages) |
| Comparison (2–3 named options) | Weighing Option A vs. B (vs. C) | `compare-cols` (side-by-side columns with vs-badge) |
| Before vs. after (same subject, two states) | A transformation of one thing | `before-after` (two boxes, arrow between) |
| Relationship / hierarchy / classification | Parent-child, taxonomy, "type of" structure | `branch-root` (tree: root → branches → leaves) |
| Cause and effect | One event/action triggers another | `pipe-row` with annotated arrow labels naming the causal link (not just "then") |
| Timeline | Events across time | `timeline-row` (see PART 4) — horizontal sequence with date/stage labels beneath nodes |
| Quantitative relationship | A number, ratio, or trend matters | `stat-bar` (proportional bar/box) + one annotated number, or `mini-table` if 3+ values compared |
| Decision-making | "If X, do A; if Y, do B" | `branch-root` styled as a decision tree (diamond-shaped root optional via CSS clip-path) |
| Technical workflow / architecture | Systems/components interacting | `pipe-row` with component-style nodes, or `branch-root` if hierarchical |
| Code concept | A specific code pattern or API | `code-section` (code-block + breakdown bullets) — never diagram code that reads fine as code |
| Example / case study | A scenario the class reasons through | scenario line (`def-line` or plain paragraph) → evidence (`bullets`) → interpretation (`callout-card`) |
| Reflection / checkpoint | Room-check or think-pair-share moment | `reveal-box` (click-to-reveal question) |
| Common mistake | Wrong vs. right pattern | `mistake-grid` / `mistake-card` (existing pattern, unchanged) |

**Rule:** If content doesn't clearly match a row (e.g., pure narrative context, session framing), it's acceptable to use plain text + `bullets` without a diagram — but only when no row applies. Never force a diagram onto content with no structural shape (this restates and sharpens the existing "no diagram without a visual reason" rule).

**Rule:** A single slide may combine at most one primary visual component with supporting bullets/callouts. Do not stack two structural diagrams on one slide — split into two slides instead if both are needed.

---

## PART 3 — Content Quality Rules — Density & Depth (unchanged, preserved in full)

**Every slide MUST hit these minimum word counts (visible text, no HTML tags):**

| Slide Type | Minimum Words | Required Elements |
|---|---|---|
| Title Slide | 100 | Session title + promise (1–2 sentences) + metadata table |
| Concept/Analogy Slides | 140 | 2–3 main bullets with 1–2 sub-bullets each + 1 callout card |
| Visual/Diagram Slides | 80 | Diagram (40–50% of space) + 2–3 callout bullets + 1 caption |
| Implementation/Code Slides | 150 | Code block (5–8 lines) + 4–5 breakdown bullets |
| Room-check/Key-point Slides | 100 | Bolded key point (2 sentences) + 2–3 bullets + click-to-reveal question |
| Method/Comparison Slides | 120 | Mini-table + 2–3 decision bullets + optional quadrant diagram |
| Common Mistakes Slides | 120 | 2–3 misconception/correction pairs (40–60 words each) |
| Recap Slide | 80+ | Table: Topic \| What to Remember (50+ words per row) |
| Path Forward Slide | 80 | Next session title + 2–3 sentence connector |

**Before rendering ANY slide:** Count visible words. If below minimum, add sub-bullets with examples, additional callout cards, or contextual details. Never render a slide that reads empty or under-filled.

**Density and clarity are both mandatory — they are not in tension when the right visual component is chosen.** A slide using `pipe-row`, `branch-root`, or `compare-cols` reaches its word minimum through labeled nodes, step descriptions, and a caption/callout, not by cramming unrelated paragraphs around a diagram just to hit a count. If you cannot reach the minimum honestly with the chosen component, that is a signal the slide is covering too little — merge it with an adjacent slide's content rather than padding with filler.

**Nested bullet structure (mandatory wherever bullets are the primary content):**
Every bullet list used as primary content must use 2–3 levels. Flat single-level lists are insufficient.
```html
<ul class="bullets">
  <li><b>Main point:</b> 2–3 sentence explanation
    <ul>
      <li>Sub-detail A — why/example/implication</li>
      <li>Sub-detail B — another angle or edge case</li>
    </ul>
  </li>
  <li><b>Main point 2:</b> Another aspect...</li>
</ul>
```
(This applies to slides where bullets ARE the chosen component per PART 2. On slides where the chosen component is a diagram — `pipe-row`, `branch-root`, `funnel`, etc. — the diagram's own node/step labels carry the density, and the accompanying callout/caption bullets may be single-level since they are secondary, not primary, content.)

**Callout cards (`.callout-card`):** Used 2–3 per slide for emphasis, definitions, critical stats, or warnings. Each card: 1–2 lines max. Examples:
- `<b>Key insight:</b> The one thing students must remember from this slide`
- `<b>Watch out:</b> Common mistake when applying this concept`
- `<b>Real-world example:</b> How this pattern shows up in [industry/domain]`

**Every Learning Outcome in Session Inputs** must appear on slides with substantive content (teaching, code, or practiced task). Compression to reduced depth is OK; omission is a defect.

**Slide count target:** Roughly 2–4 slides per teaching segment (via Duration Scaling table). Total: ~1.5× segment count.

---

## PART 4 — Visual Component Library (formatting rules — HTML/CSS, exact, no deviations)

Every slide is built from the same outer shell. The **inner content region** is where PART 2's decision table applies — select the matching component below and slot it into the shell.

### Outer Slide Shell (mandatory for every slide)

```html
<section class="slide track-1">
  <!-- Background blobs (required, both blobs per slide) -->
  <div class="blob blob-a"></div>
  <div class="blob blob-b"></div>

  <!-- Content wrapper — centers and constrains width -->
  <div class="slide-content-wrapper">

    <div class="eyebrow">Segment Category or Theme</div>
    <h2 class="headline">Slide Title or Concept Name</h2>

    <!-- INNER CONTENT REGION — select component from PART 2/4 -->
    <div class="slide-content">
      <!-- component goes here -->
    </div>

  </div>
</section>
```

```css
.slide {
  position: absolute; inset: 0;
  display: flex; flex-direction: column;
  justify-content: center;      /* vertical center */
  align-items: center;          /* horizontal center */
  padding: 48px 72px;           /* symmetric padding, no top bias */
  overflow-y: auto;
}
.slide.active { display: flex; }

.slide-content-wrapper {
  display: flex; flex-direction: column;
  justify-content: center; align-items: center;
  width: 100%; max-width: 1280px; margin: 0 auto;
}
```

**Hard rule: no excess whitespace above/below content.** The centering above is what guarantees this — do not override `.slide`'s `justify-content`/`align-items`, and do not add top-heavy margin/padding inside `.slide-content-wrapper` that pushes content down from center.

---

### Component A — Two-Column Bullets + Diagram (`.slide-content` default grid)

Use ONLY when PART 2 selects "Concept / definition" or "Example / case study" content with a supporting (non-mandatory) illustration. This is not the default for every slide — it is one option among the components below.

```css
.slide-content {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 32px;                    /* exact — breathing room for dense content */
  width: 100%;
  align-items: start;
}
.col { display: flex; flex-direction: column; gap: 12px; }
```

```html
<div class="slide-content">
  <div class="col">
    <ul class="bullets">
      <li><b>Main point:</b> 2–3 sentence explanation
        <ul>
          <li>Supporting detail or example</li>
          <li>Another detail reinforcing the idea</li>
        </ul>
      </li>
    </ul>
    <div class="callout-card"><b>Key insight:</b> One critical sentence from this slide</div>
  </div>
  <div class="col">
    <div class="diagram-wrap"><!-- diagram, code, or visual --></div>
    <p class="caption">What they're looking at and why it matters (1–2 sentences)</p>
  </div>
</div>
```

Left column 40% weight, right column 60%. Left = text-heavy (bullets, callouts, definitions). Right = visual-heavy (diagram, code, image). This asymmetry (`1fr 1.2fr`) is required, not cosmetic — it signals the visual carries real weight.

---

### Component B — Pipe Row (process / procedure / workflow / cause-effect / technical workflow)

```css
.diagram-wrap { display:flex; flex-direction:column; align-items:center; gap:10px; color:var(--track); }
.pipe-row { display:flex; align-items:center; justify-content:center; gap:4px; flex-wrap:nowrap; }
.pipe-node { background:var(--surface); border:1.5px solid var(--track); border-radius:10px; padding:14px 16px; text-align:center; min-width:118px; box-shadow:0 8px 24px rgba(20,20,30,.06); color:var(--text); }
.pipe-node .t { font-weight:700; font-size:.85rem; }
.pipe-node .s { font-size:.72rem; color:var(--text-dim); margin-top:2px; }
svg.conn { flex-shrink:0; }
```

```html
<div class="diagram-wrap">
  <div class="pipe-row">
    <div class="pipe-node"><div class="t">Step Name</div><div class="s">one-line role</div></div>
    <svg class="conn" width="36" height="16" viewBox="0 0 36 16"><path d="M0 8H30M30 8L22 2M30 8L22 14" stroke="var(--track)" stroke-width="2" fill="none"/></svg>
    <div class="pipe-node"><div class="t">Step Name</div><div class="s">one-line role</div></div>
    <!-- repeat node/connector pairs; 3–5 nodes is the usual range -->
  </div>
</div>
<p class="caption">One sentence naming what flows through the pipeline and why order matters.</p>
```

For cause-and-effect content, label the connector's role in the accompanying caption or a small label beneath the SVG arrow (e.g., "triggers," "produces") — do not leave the arrow unlabeled when the relationship is causal rather than purely sequential.

---

### Component C — Funnel (narrowing / selection process)

```css
.funnel { display:flex; flex-direction:column; align-items:center; gap:0; }
.funnel-stage { background:var(--surface); border:1.5px solid var(--track); color:var(--text); text-align:center; padding:10px 20px; font-size:.85rem; font-weight:600; box-shadow:0 8px 24px rgba(20,20,30,.06); margin:4px 0; }
.funnel-stage.s1 { width:340px; border-radius:8px; }
.funnel-stage.s2 { width:250px; clip-path:polygon(6% 0,94% 0,88% 100%,12% 100%); background:var(--surface-2); }
.funnel-stage.s3 { width:170px; border-radius:8px; background:var(--track); color:#fff; border-color:var(--track); }
```

```html
<div class="diagram-wrap">
  <div class="funnel">
    <div class="funnel-stage s1">All candidates (N)</div>
    <div class="funnel-stage s2">After filter</div>
    <div class="funnel-stage s3">Final selection</div>
  </div>
</div>
```

---

### Component D — Branch Root (hierarchy / classification / decision tree)

```css
.branch-root { display:flex; flex-direction:column; align-items:center; }
.branch-root .rnode { background:var(--surface); border:1.5px solid var(--track); border-radius:8px; padding:10px 16px; font-weight:600; font-size:.85rem; box-shadow:0 8px 24px rgba(20,20,30,.06); }
.branch-row { display:flex; align-items:flex-start; justify-content:center; gap:28px; margin-top:2px; }
.branch-col { display:flex; flex-direction:column; align-items:center; gap:0; }
.branch-col .cnode { background:var(--surface); border:1.5px solid var(--border); border-radius:8px; padding:8px 12px; font-size:.78rem; text-align:center; max-width:150px; box-shadow:0 8px 24px rgba(20,20,30,.06); }
.branch-col .leaf { background:var(--surface-2); border:1.5px solid var(--track); border-radius:8px; padding:8px 12px; font-size:.78rem; text-align:center; max-width:150px; font-weight:600; margin-top:6px; }
```

```html
<div class="diagram-wrap">
  <div class="branch-root">
    <div class="rnode">Root concept / question</div>
    <div class="branch-row">
      <div class="branch-col"><div class="cnode">Branch condition A</div><div class="leaf">Outcome A</div></div>
      <div class="branch-col"><div class="cnode">Branch condition B</div><div class="leaf">Outcome B</div></div>
    </div>
  </div>
</div>
```

**Hard rule (unchanged, restated for clarity):** `.branch-row` uses `align-items: flex-start`, never `center` — short branches sit directly under their parent even when a sibling's sub-tree is taller.

---

### Component E — Compare Columns (2–3 named option comparison)

```css
.compare-cols { display:flex; align-items:flex-start; justify-content:center; gap:18px; }
.compare-box { flex:1; max-width:260px; }
.compare-box h4 { font-size:.85rem; font-weight:700; margin-bottom:8px; text-align:center; color:var(--text-dim); }
.compare-box .step { background:var(--surface); border:1px solid var(--border-soft); border-radius:6px; padding:7px 10px; font-size:.78rem; margin:5px 0; box-shadow:0 4px 12px rgba(20,20,30,.05); }
.compare-box.win .step { border-color:var(--track); box-shadow:0 8px 24px rgba(20,20,30,.08); }
.vs-badge { align-self:center; margin-top:60px; width:34px; height:34px; border-radius:50%; background:var(--surface-2); border:1px solid var(--border); display:flex; align-items:center; justify-content:center; font-size:.7rem; font-weight:700; color:var(--text-faint); }
```

```html
<div class="diagram-wrap">
  <div class="compare-cols">
    <div class="compare-box"><h4>Option A</h4><div class="step">Trait 1</div><div class="step">Trait 2</div></div>
    <div class="vs-badge">VS</div>
    <div class="compare-box win"><h4>Option B</h4><div class="step">Trait 1</div><div class="step">Trait 2</div></div>
  </div>
</div>
```

---

### Component F — Before/After

```css
.before-after { display:flex; gap:12px; margin-top:12px; }
.ba-box { flex:1; background:var(--surface-2); border-radius:8px; padding:10px 12px; font-size:.85rem; }
.ba-box .lbl { color:var(--text-faint); font-weight:600; font-size:.75rem; text-transform:uppercase; letter-spacing:.04em; }
.ba-box .val { font-family:'JetBrains Mono',monospace; font-weight:600; margin-top:2px; }
```

```html
<div class="before-after">
  <div class="ba-box"><div class="lbl">Before</div><div class="val">[state or value]</div></div>
  <div class="ba-box"><div class="lbl">After</div><div class="val">[state or value]</div></div>
</div>
```

---

### Component G — Timeline Row (timeline content — new, extends the existing pipe pattern)

Same visual grammar as Component B (pipe-row), specialized for chronological content: each node carries a date/stage label above the node and the event name inside it.

```css
.timeline-row { display:flex; align-items:flex-start; justify-content:center; gap:4px; flex-wrap:nowrap; }
.timeline-node { display:flex; flex-direction:column; align-items:center; gap:4px; min-width:118px; }
.timeline-node .date { font-size:.72rem; font-weight:700; color:var(--track); text-transform:uppercase; letter-spacing:.04em; }
.timeline-node .event { background:var(--surface); border:1.5px solid var(--track); border-radius:10px; padding:12px 14px; text-align:center; font-size:.82rem; box-shadow:0 8px 24px rgba(20,20,30,.06); }
```

```html
<div class="diagram-wrap">
  <div class="timeline-row">
    <div class="timeline-node"><span class="date">Stage / Date</span><div class="event">What happened</div></div>
    <svg class="conn" width="36" height="16" viewBox="0 0 36 16"><path d="M0 8H30M30 8L22 2M30 8L22 14" stroke="var(--track)" stroke-width="2" fill="none"/></svg>
    <div class="timeline-node"><span class="date">Stage / Date</span><div class="event">What happened</div></div>
  </div>
</div>
```

---

### Component H — Stat Bar (quantitative relationship, single metric or small set)

```css
.stat-bar-wrap { display:flex; flex-direction:column; gap:10px; width:100%; max-width:420px; }
.stat-bar-row { display:flex; align-items:center; gap:10px; }
.stat-bar-label { font-size:.8rem; font-weight:600; min-width:110px; color:var(--text-dim); }
.stat-bar-track { flex:1; background:var(--surface-2); border-radius:6px; height:18px; overflow:hidden; }
.stat-bar-fill { height:100%; background:var(--track); border-radius:6px 0 0 6px; }
.stat-bar-value { font-family:'JetBrains Mono',monospace; font-weight:700; font-size:.8rem; min-width:48px; text-align:right; }
```

```html
<div class="stat-bar-wrap">
  <div class="stat-bar-row">
    <div class="stat-bar-label">Metric name</div>
    <div class="stat-bar-track"><div class="stat-bar-fill" style="width:72%"></div></div>
    <div class="stat-bar-value">0.72</div>
  </div>
</div>
```

Use `mini-table` instead when comparing 3+ values with more than one attribute each (a bar chart of one metric across many rows is fine as `stat-bar`; a multi-attribute comparison is a table).

---

### Component I — Mini Table (taxonomy, method comparison, multi-attribute quantitative data)

```css
table.mini-table { font-size:.9rem; border-collapse:collapse; width:100%; margin:12px 0; box-shadow:0 8px 24px rgba(20,20,30,.06); border-radius:8px; overflow:hidden; }
table.mini-table th { background:var(--surface-2); padding:9px 12px; text-align:left; font-weight:600; font-size:.85rem; }
table.mini-table td { padding:9px 12px; border-bottom:1px solid var(--border-soft); background:var(--surface); }
table.mini-table tr:last-child td { border-bottom:none; }
```

Real markdown-equivalent table rendered as this styled component — never a fenced code block imitation.

---

### Component J — Code Section (code concept)

```css
.code-section { display:grid; grid-template-columns:1fr 1fr; gap:20px; align-items:start; }
.code-block { background:#181820; color:#E9E9F2; border-radius:10px; padding:16px 18px; font-size:.86rem; line-height:1.6; box-shadow:0 8px 24px rgba(20,20,30,.10); overflow-x:auto; }
.code-block .c-kw { color:#7C5CFC; } .code-block .c-fn { color:#0E9F92; } .code-block .c-str { color:#D97706; } .code-block .c-cm { color:#7d7d90; }
.breakdown { font-size:.94rem; line-height:1.6; }
.breakdown li { margin:7px 0; padding-left:16px; position:relative; }
.breakdown li::before { content:"›"; color:var(--track); position:absolute; left:0; font-weight:700; }
```

Code on the left (or top, if the code is short and wide), breakdown bullets on the right (or below). Never diagram code that already reads clearly as code — this is the code-concept row's rule from PART 2.

---

### Component K — Mistake Grid (common mistakes; unchanged)

```css
.mistake-grid { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
.mistake-card { background:var(--surface); border:1px solid var(--border-soft); border-radius:10px; padding:14px 16px; box-shadow:0 8px 24px rgba(20,20,30,.06); transition:transform .2s ease; }
.mistake-card:hover { transform:translateY(-3px); }
.mistake-card .wrong { color:var(--bad); font-size:.85rem; font-weight:600; margin-bottom:4px; }
.mistake-card .right { color:var(--good); font-size:.92rem; font-weight:500; line-height:1.45; }
```

---

### Component L — Reveal Box (reflection / checkpoint / room-check; unchanged)

```css
.reveal-box { margin-top:14px; }
.reveal-btn { background:var(--track); color:#fff; border:none; padding:9px 18px; border-radius:6px; font-weight:600; font-size:.85rem; cursor:pointer; box-shadow:0 8px 24px rgba(20,20,30,.10); transition:transform .15s ease; }
.reveal-btn:hover { transform:translateY(-2px); }
.reveal-answer { display:none; margin-top:12px; background:var(--surface-2); border-left:4px solid var(--track); padding:12px 16px; border-radius:6px; font-size:.92rem; line-height:1.55; }
.reveal-answer.shown { display:block; }
```

---

### Shared building-block styles (nested bullets, callout, definition line — unchanged, apply across all components)

```css
ul.bullets > li { margin:8px 0; line-height:1.55; padding-left:18px; position:relative; }
ul.bullets > li b { font-weight:700; }
ul.bullets ul { margin:4px 0 4px 0; padding-left:0; }
ul.bullets ul li { font-size:.95em; color:var(--text-dim); margin:4px 0; padding-left:16px; }

.callout-card { background:var(--surface-2); border-left:4px solid var(--track); padding:10px 16px; margin:12px 0; border-radius:4px; font-size:.92rem; color:var(--text-dim); font-weight:600; line-height:1.5; }

.def-line { background:var(--surface-2); border-left:4px solid var(--track); padding:14px 18px; border-radius:6px; margin:14px 0; line-height:1.6; font-size:1.02rem; }
```

**SVG connector rule (unchanged, hard requirement):** All connectors (Component B, G, and any custom flow) are built from SVG with `stroke="var(--track)"`, never CSS border-triangle tricks. Horizontal and vertical connectors are each natively-authored SVGs with their own correct `viewBox` — never one rotated into the other via `transform: rotate()`.

**Depth requirements (unchanged, apply to every slide regardless of component):**
1. Textured page background (faint grid/dot pattern)
2. Per-slide blurred color blobs, track-tinted, `filter: blur(120–160px); opacity: .08–.15`
3. Real elevation on cards: `box-shadow` + hover lift (`transform: translateY(-3px)` with transition)

---

## PART 5 — Visual Quality Principles (applies across all components)

While assembling any component from PART 4, hold to these:

- **Focal point:** one element per slide should be visually dominant (largest, boldest, first in reading order) — usually the headline or the primary diagram node/root.
- **Whitespace is structural, not empty:** the 32px column gap, 12px card padding, and centering rules exist to separate groups, not to be filled with more content. Do not shrink these values to cram in extra material — if content doesn't fit, split the slide.
- **Alignment:** all nodes in a diagram share a baseline or center-line; columns align at their tops (`align-items:start`) unless the component specifies otherwise (branch-row: `flex-start`).
- **Grouping/proximity:** related items (a bullet and its sub-bullets, a diagram node and its label) sit visibly closer to each other than to unrelated elements.
- **Contrast:** track color is reserved for accents (borders, badges, headline word, active diagram elements) — never as a large solid background fill on the light theme.
- **Consistency:** the same content type always maps to the same component (PART 2) across the whole deck. Do not represent one "process" slide as `pipe-row` and a later, structurally identical process as bullets — pick the mapping once per content type and hold it for the whole deck.
- **Progressive disclosure:** room-check/reflection content stays hidden behind `reveal-box` until clicked; do not pre-reveal answers.
- **No decorative-only elements:** every diagram, card, and connector must trace back to a PART 2 content-type decision. If you can delete a visual element and lose no instructional meaning, delete it.

---

## PART 6 — Slide Sequence Rules (deck-level, not just slide-level)

Design decisions are made not only per-slide but across the sequence of slides in a segment:

- **No unnecessary layout repetition:** if two consecutive slides use the same component (e.g., two `pipe-row` slides back to back) for content that is NOT structurally identical, deliberately vary the component per PART 2, or justify the repetition (e.g., the second slide is a continuation of the same pipeline, in which case repetition is correct and expected).
- **Progressive diagram building:** when a multi-step concept spans multiple slides (e.g., building a pipeline one stage at a time), keep the same component (e.g., `pipe-row`) across those slides and visually accumulate nodes (slide 1 shows step 1; slide 2 shows steps 1–2; slide 3 shows steps 1–3) rather than redrawing an unrelated diagram each time. This is the one case where repetition IS the correct visual choice — it builds continuity.
- **Consistent terminology and visual conventions:** once a color, icon, or shape is assigned meaning (e.g., green = "correct/after" state in `before-after` and `mistake-grid`), keep that meaning for the rest of the deck.
- **Visual transitions at section boundaries:** the first slide of a new segment should look distinct from the last slide of the previous segment (new track color via `.track-N`, new eyebrow label) even if both happen to use the same component — the track color change is the signal of a section boundary.
- **Variation must serve comprehension, not novelty:** only change components between similar content types if PART 2's mapping calls for a different component — never vary layout arbitrarily "for visual interest."

---

## PART 7 — Slide Generation Rules by Type (content requirements, unchanged in substance; component selection now explicit per PART 2)

### Concept/Analogy Slides

**Minimum 140 words visible text. Component: A (two-column bullets + diagram) per PART 2, unless the concept has no structural shape — then plain bullets + callout, no forced diagram.**

Left column (100+ words): 2–3 main bullets, each with 1–2 sub-bullets. Each main bullet 15–30 words; each sub-bullet 8–15 words. 1 callout card after bullets (15–25 words).
Right column: diagram or analogy illustration (Component per PART 2's row match) + 1 caption line (10–15 words).

Example:
```html
<li><b>Pipeline automation:</b> A reproducible workflow that eliminates manual copy-paste by wrapping preprocessing and modeling into one repeatable object
  <ul>
    <li>Every train-test split, scaling, and fit stays identical across iterations</li>
    <li>Only the feature set changes — everything else is automated</li>
  </ul>
</li>
```

### Visual/Diagram Slides

**Minimum 80 words visible text. Component: chosen per PART 2's row match to the content type (process→B, narrowing→C, hierarchy→D, comparison→E, before/after→F, timeline→G, quantitative→H).**

Left column (2–3 callout bullets + caption, 60+ words) pointing to specific diagram elements. Right column (50% of slide): the diagram itself.

Example:
```html
<ul class="bullets">
  <li><b>Red boxes:</b> Raw data at rest</li>
  <li><b>Green boxes:</b> Processed/aggregated data ready for modeling</li>
  <li><b>Yellow arrows:</b> Transformation steps (sort, filter, scale)</li>
</ul>
<p class="caption">Data flows left-to-right through the pipeline, with each step adding structure.</p>
```

### Implementation/Code Slides

**Minimum 150 words visible text. Component: J (code-section).**

Code block (5–8 lines, complete, syntax-highlighted) + 4–5 breakdown bullets explaining each line or group. Right column (optional): expected output or result diagram.

```html
<ul class="bullets">
  <li><b>Line 1:</b> Import the Scikit-learn Pipeline class</li>
  <li><b>Lines 2–4:</b> Instantiate the preprocessing step (StandardScaler) and model step (LogisticRegression) as steps in the pipeline</li>
  <li><b>Line 5:</b> Fit the entire pipeline on training data (X_train, y_train)</li>
  <li><b>Line 6:</b> Generate predictions on test data and score against y_test</li>
</ul>
```

### Room-check/Key-point Slides

**Minimum 100 words visible text. Component: L (reveal-box) plus a bolded key-point line.**

Bolded key point (2 sentences, 30–40 words) + 2–3 supporting bullets (10–15 words each) + click-to-reveal question (must be a clear cold-call candidate, not rhetorical).

```html
<p><b>A pipeline object bundles preprocessing and modeling into one fit-predict workflow. Once built, the pipeline is reusable — swap features, refit, rescore — without rewriting any preprocessing steps.</b></p>
<ul class="bullets">
  <li>Every preprocessing step is part of the pipeline, not a separate script</li>
  <li>New data automatically flows through all steps in the correct order</li>
  <li>Model performance is never accidental — the same sequence every time</li>
</ul>
<div class="reveal-box">
  <button class="reveal-btn">Show room-check question</button>
  <div class="reveal-answer">
    <p class="q-scenario"><b>Ask:</b> If you built a pipeline with 5 preprocessing steps and a model, then changed one feature and refit, how many times did you run those 5 preprocessing steps? Why?</p>
  </div>
</div>
```

### Method/Comparison Slides

**Minimum 120 words. Component: I (mini-table) + 2–3 decision bullets, optionally paired with Component D styled as a decision tree/quadrant.**

### Common Mistakes Slides

**Minimum 120 words. Component: K (mistake-grid), 2–3 misconception/correction pairs (40–60 words each).**

### Recap Slide

**Minimum 80+ words. Component: I (mini-table, `recap-table` variant) — Topic | What to Remember, 50+ words per row. References the opening hook/promise.**

### Path Forward Slide

**Minimum 80 words. Plain layout: next session title (large) + 2–3 sentence connecting statement. No forced diagram — this is a narrative-transition slide, not structural content.**

---

## PART 8 — Phase 0: Content Load & Depth Check

1. **Scan curriculum:** What sessions precede this one? What will follow?
2. **No reteaching:** If prior content is relevant, name it + one-line acknowledgment only.
3. **LO breadth:** Every LO in Session Inputs gets substantive treatment. Compression OK; omission flagged.
4. **Duration mapping:** Duration Scaling table determines segment count and break placement. Pacing must fit.
5. **Domain effects:** Coding sessions need 3 building-program slides + practice-pause checkpoints. Conceptual sessions need 10-question recap quiz.
6. **Content-type inventory (new):** Before building slides, list each segment's teaching points and tag each with a PART 2 content type. This tag list is what prevents defaulting to one repeated layout — build it before writing any HTML.

---

## PART 9 — Phase 1: Silent Internal Audit (never printed)

1. Verify prior curriculum is NOT reteaught in substance (only named once).
2. Count Learning Outcomes in Session Inputs.
3. Check slide count against target range (2–4 per segment, ~1.5× segment count total).
4. Verify every LO appears by name on at least one slide.
5. Verify no curriculum fact was invented (cross-check every named module/session/LO against the supplied curriculum).

---

## PART 10 — Phase 3: Evaluation Before Delivery (silent, never printed)

### Part 1 — Structural Deviation Check

**Formatting Compliance:**
- [ ] Slide container uses exact CSS template: `.slide { justify-content:center; align-items:center; padding:48px 72px; }`
- [ ] `.slide-content-wrapper` exists with `max-width:1280px; margin:0 auto;`
- [ ] No excess whitespace above/below content; all content sits dead-center on viewport
- [ ] Background includes textured grid + per-slide blurred color blobs
- [ ] Title slide uses centered-hero CSS (all four properties: display, flex-direction, align-items, justify-content)
- [ ] Progress bar at top (track-colored, 4px)
- [ ] HUD at bottom (segment name + slide count)
- [ ] Click-to-reveal interactivity on room-check slides
- [ ] SVG connectors used for all arrows/flows (never CSS border-triangle, never rotated to fake orientation)
- [ ] Any branch/decision diagram uses `align-items:flex-start` on its branch row

**Visual Decision Compliance (new):**
- [ ] Every slide's component was selected per PART 2's content-type mapping — spot-check: does the diagram type actually match the content type it represents?
- [ ] No two structural diagrams stacked on one slide
- [ ] No slide uses Component A (bullets+diagram) as a default when a more specific component (B–L) was the better fit for that content type
- [ ] Consecutive slides do not repeat the same component for non-identical content without justification (PART 6)
- [ ] Progressive-build sequences (same component across multiple slides) are used where a multi-step concept spans slides
- [ ] Color/shape conventions are consistent across the deck once established (PART 6)
- [ ] Every diagram traces to a specific PART 2 decision — no decorative-only visual elements

**Content Compliance:**
- [ ] Content density verified per slide (see PART 3 table)
- [ ] HTML structure correct: each slide wraps in `.slide-content-wrapper` → `.slide-content`
- [ ] Code blocks: complete, not pseudo-code, with expected output stated
- [ ] Every diagram has 1 caption line
- [ ] No diagram without structural reason
- [ ] Tables: real markdown-equivalent pipe tables (Component I), never fenced code blocks

**Hallucination Compliance (new):**
- [ ] Every named module, session, LO, prerequisite, or "official" activity/tool traces to the supplied curriculum or session inputs — none invented
- [ ] Illustrative examples/analogies/scenarios are clearly framed as illustrative, not asserted as curriculum fact

**LO Coverage:**
- [ ] Every Subtopic/LO from Session Inputs appears by name on at least one slide
- [ ] Each LO has substantive content (teaching, code example, or practiced task), not just mention

**Quality Compliance:**
- [ ] Slide count aligns with Duration Scaling table (2–4 per segment, ~1.5× segment count)
- [ ] Opening hook bridges prior session to today's topic
- [ ] Recap slide references opening promise + key takeaways
- [ ] Path Forward names exact next session title from curriculum (or "Final session")
- [ ] No content after final slide (no self-check, no summary)

**Instructional Compliance (new):**
- [ ] Every slide's purpose (from PART 0's reasoning) is traceable to an LO or session goal
- [ ] The sequence of slides within a segment follows a learning progression (concept → visual/mechanism → implementation/practice → landing), not an arbitrary order
- [ ] Visuals reinforce the verbal explanation the instructor would give, not compete with it (nothing on the slide contradicts or distracts from the likely instructor narration)

**If ANY check fails: STOP, fix the defect, then output only the corrected deck.**

### Part 2 — LO-by-LO Coverage Check

For each LO in Session Inputs:
```
[ ] LO: [name]
    Appears on: Slide N (title/content)
    Format: [full teaching / compressed / merged into another LO]
    Note: [if compressed, why & what's covered]
```

If any LO is missing or only mentioned without content → DEFECT → halt and fix before output.

---

## PART 11 — Slide-to-Content Mapping (unchanged)

| Source | Slides | Approach |
|---|---|---|
| Opening & Framing | 1–2 | Hook + promise (Slide 1). Bridge + why-it-matters (Slide 2). Two-column if room. |
| Each core segment | 3–4 | Concept → Visual (if applicable) → Implementation → Landing/Key-point. 140–180 words each. Component chosen per PART 2 for each. |
| Method/Concept Comparison | 1 | Mini-table (left 50%) + decision-tree or quadrant (right 50%). Balanced two-column. |
| Common Mistakes | 1–2 | 3–4 misconception/correction pairs per slide. Mini-cards. 120+ words per slide. |
| Session Recap | 1 | Table (Topic \| Key Takeaway) or bold nested bullet list. References opening promise. |
| Path Forward | 1 | Next session title + 2–3 sentence connecting statement (~80 words). |

---

## PART 12 — Duration Scaling & Slide Count (unchanged)

| Duration | Segments | Breaks | Total Slides (target) | Notes |
|---|---|---|---|---|
| 45 min | 2 | 0 | 6–8 | No break. Fast pacing. Opening + 2× teaching + recap + path forward. |
| 60 min | 2–3 | 1 (at 30 min) | 8–11 | One 5-min break mid-session. Each segment ~25–30 min. |
| 90 min | 3–4 | 2 (at 30, 60 min) | 10–15 | Two 5-min breaks. Each segment ~20–22 min. |
| 120 min | 4–5 | 2 (at 40, 80 min) | 14–20 | Two 5-min breaks. Each segment ~23–24 min. |
| 180 min | 5–6 | 3 (at 50, 100, 140 min) | 18–26 | Three 5-min breaks. Each segment ~26–28 min. |

---

## PART 13 — Now Generate

**Follow these steps in order:**

1. **Build the content-type inventory** (PART 8, step 6): list every teaching point across all segments and tag each with its PART 2 content type.
2. **For each tagged item, run PART 0's 10-question design reasoning silently** and select its component from PART 2/4.
3. **Build each slide using the matching component's exact HTML/CSS** from PART 4, inside the mandatory outer shell. No invented components outside PART 4's library; no deviations from the CSS given.
4. **For EVERY content slide BEFORE finalizing it:**
   - Count visible text word count (no HTML tags); verify it meets the PART 3 minimum for that slide type
   - Verify nested bullets are 2–3 levels deep wherever bullets are primary content
   - Verify callout cards are present and substantive
   - Verify the chosen component matches PART 2's content-type mapping
   - Verify it does not needlessly repeat the immediately preceding slide's component (PART 6)
   - If ANY requirement is missing, fix it now before moving to the next slide
5. **Run Phase 3 silently** (PART 10, both parts). If any check fails, fix the defect and re-check before output.
6. **Output only the complete, valid `.html` file.** No preamble, no checklist, no summary. The file is production-ready to open and present immediately.

**Start with the Title Slide.**
