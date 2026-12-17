# Learning Objectives

How we design curriculum at Masai. **Read this before writing any LOs.**

For how to propose, change or retire an LO, see [CONTRIBUTE.md](CONTRIBUTE.md).

---

## 1 · Why we're doing this

We already write learning objectives — every detailed syllabus has the column. But they're free text, so nothing can be counted, checked or reused. Three questions have no answer today:

- Did we teach what we sold?
- Is anything taught before the thing it depends on?
- Is anything graded that was never taught?

And a fourth: **depth vs breadth is something we currently assert.** With LOs we can show it.

This is not a new concept. It's giving a field we already fill in a shape that can be checked.

---

## 2 · What is a Learning Objective?

**One sentence that names what a learner can do — and how you'd prove it.**

That second half is the whole thing. A topic list with verbs glued on the front is not an LO.

```
VERB + OBJECT + (CONDITION)   ←  the statement
EVIDENCE                      ←  what they hand you, and how you mark it
```

> **PY-011 · Implement branching logic for a stated business rule using if/elif/else**
> *Evidence: a rule given in prose — grade bands, discount tiers. Marked on boundary values and unreachable branches.*

- **Verb** — one, from the list in §5, as the first word
- **Object** — the concrete thing acted on. Not a tool name. *"Apply Pandas"* is a timetable entry
- **Condition** — only when it changes what a correct answer looks like
- **Evidence** — **no evidence, no LO**

≤20 words · present tense · sentence case · no full stop · no criterion ("with 80% accuracy" belongs on the assessment, not here).

---

## 3 · How to write one

**This is the part everyone gets wrong first. Read it twice.**

> **Write the LO at the grain of the smallest thing you would ever teach on its own.**

### The trap

"Atomic" sounds like "as small as possible." **It isn't.**

Everything can be cut smaller. `.append()` splits into typing a dot, then a name, then brackets. Keep cutting and you get keystrokes. So *"can this be broken down further?"* is a useless question — the answer is always yes.

An LO is an atom of **delivery**, not of logic. It's the smallest piece your timetable ever hands out on its own.

### The two questions

Ask one going down, one going up:

| Direction | Question | If… |
|---|---|---|
| **Too broad?** | Do we ever teach only *part* of this? | Yes → **split it** |
| **Too fine?** | Do we ever teach this *without* the thing next to it? | No → **merge them** |

Both questions are about **our timetable**, not about the subject. That's the whole trick.

### Worked example: Python lists

Start too big and cut down, asking the question each time.

> **"Manipulate a Python list"**
> *Do we ever teach only part of this?* Yes — our breadth modules teach `append` and never touch sorting or slicing.
> → **Too broad. Cut it.**

> **"Append an item to a list"**
> *Do we ever teach this alone?* Yes — in a breadth module that is literally all a learner gets.
> → **Right size. Stop here.**

> **"Type `.append()` with the parentheses"**
> *Do we ever teach this alone?* No. It is never its own teaching moment, and no assessment would test it by itself.
> → **Too fine. We cut once too far.**

Now the other direction:

> **"Declare a variable"** + **"Assign a value to it"**
> *Do we ever teach one without the other?* No — in Python they are the same line of code.
> → **Two rows pretending to be two LOs. Merge into one.**

### Sense check

3–6 LOs per 2-hour session. If you can't name the artifact and the marking rule in one breath, it's two LOs. If there's no artifact at all, it's a topic heading.

---

## 4 · Confusions & examples

### "This one is genuinely arguable — one LO or two?"

`INNER JOIN` and `LEFT JOIN`.

Don't argue about SQL. Look at your own timetable and ask: **is there a module where a learner meets INNER and never meets LEFT?**

- Data Analytics teaches both in one session → **one LO**
- A breadth track stops at INNER → **two LOs**

**The same question can have different answers at different organisations, and that is correct.** The rule measures how *we* deliver, not what the subject is.

### "We teach some topics deep and others as FYI. How does that work?"

**Different LOs, not one LO at two depths.** There is no depth dial.

AI Engineering goes deep on MCP. Core AI/ML just needs to know it exists:

| Core AI/ML claims | AI Engineering claims |
|---|---|
| `MCP-001` Describe what MCP provides that a raw API call doesn't · *L2* | ← the same two, **plus:** |
| `MCP-002` Identify when a tool-use problem calls for MCP · *L2* | `MCP-003` Configure an MCP client to connect to a running server · *L3* |
| | `MCP-004` Implement an MCP server exposing a single tool · *L3* |
| | `MCP-005` Debug a failing tool call from server logs · *L4* |

The depth course claims a **superset** — it doesn't skip the awareness LOs, it starts there and climbs. Those first two are the same rows in the bank, claimed by both courses.

**So depth is two derived numbers, not a label:** how many LOs from the area, and the top level reached. Six shallow LOs look like depth if you only count.

### "Where do LOs live? Is there a folder structure?"

**No folders.** Every LO carries one or more **area** tags — `PY`, `MCP`, `SQL`. That's the only structure. See `skill_areas.csv` in each domain folder.

Why not folders: a folder gives each LO exactly one home. But "Append an item to a list" belongs under lists *and* mutation, and Python is taught in Data Analytics, Data Science and AI alike. One home means duplicating the same LO under every branch — which is the problem we're solving.

**Domain isn't on the LO at all.** `MCP-001` is used by both AI and Applied AI. Domain is a property of the *course*, not the objective.

---

## 5 · Which verbs can I use?

Only these. The verb sets the level, so you never pick a level yourself.

| Level | Verbs |
|---|---|
| **1 · Remember** | identify · list · state |
| **2 · Understand** | classify · explain · describe · interpret · compare · predict · trace |
| **3 · Apply** | apply · implement · write · compute · build · construct · configure · convert · format · call · catch · query · parse · extract · transform · clean · impute · remove · aggregate · reshape · retrieve · rewrite · train · visualize · deploy · split · encode · join · filter · cluster · chunk · monitor · forecast · sample · present |
| **4 · Analyse** | analyze · debug · diagnose · profile · test · tune |
| **5 · Evaluate** | evaluate · select · justify · validate · recommend · prioritize |
| **6 · Create** | design · develop · refactor |

**Level 5 verbs must name what's being judged against — and it has to be checkable.**

❌ "Select the appropriate evaluation metric" — unmarkable
❌ "Select between a window function and a self-join, justifying by readability" — two people disagree, both are right
✅ "Select between MAE and RMSE, justifying the choice by the cost of large errors"

**Banned.** None of these are observable — there is nothing to mark:

> understand · know · learn · see · grasp · master · appreciate · be familiar with · be aware of · explore · cover · study · discuss · introduce · get exposure to · demonstrate · handle

If you reach for one of these, you're describing the *session*, not the learner.

**Also rejected — an existing verb already covers it.** `fit` → **train** · `plot` → **visualize** · `normalise` → **transform** · `create` → **build** · `calculate` → **compute** · `use` → **apply** · `check` → **validate** · `choose` → **select**

The full mapping is in [`verbs.csv`](verbs.csv). The list is capped near 60 on purpose — it exists so two authors write the same skill the same way.

---

## 6 · How LOs are named

An ID looks like `PY-014` or `MCP-004` — **area code + running number.**

The prefix records where the LO was **born**, not where it lives.

> Like a vehicle number plate. `MH-01` tells you it was registered in Maharashtra. Drive to Karnataka and the plate doesn't change.

Four rules follow:

- **Nothing ever reads the prefix.** Every "which LOs are in Python?" question goes to the area tags. The prefix exists so you can say *"is PY-014 covered in week 6?"* in a meeting instead of *"is LO-00417…"*
- **Never renumber.** `print` is the first thing we teach and it's `PY-031`. That's correct — the ID is a name, not a position. Teaching order lives in the syllabus.
- **Never reuse a number.** Retire `PY-014` and 014 is gone forever.
- **Never delete a row.** Retire it, pointing at whatever replaced it.

### One skill, one row, tagged everywhere it's used

If the same skill turns up in two areas, **don't write it twice.** One skill lives in one home area — that's the `area` column, and it owns the ID prefix. Every other area that uses it goes in `also_areas`, semicolon-separated.

> `PYDS-027` · Retrieve a value from a nested dictionary of records
> `area` = PYDS · `also_areas` = PYFILE;API

One row, three areas. Writing it three times would make all three areas look one LO deeper than they are — and depth is the number this whole bank exists to produce.

---

## Repository layout

```
learning-objectives/
├── README.md              this file — the standard
├── CONTRIBUTE.md          how to add, change and retire LOs
├── verbs.csv              the closed verb list, shared across all domains
├── DATA-AI-ML/
│   ├── skill_areas.csv    53 areas
│   └── lo_bank.csv        1,824 active LOs
├── SOFTWARE-TECH/         to be populated
├── PRODUCT-MANAGEMENT/    to be populated
└── DIGITAL-MARKETING/     to be populated
```

### `lo_bank.csv` columns

| Column | What it holds |
|---|---|
| `id` | `AREA-NNN`. Permanent. Never reused, never renumbered |
| `statement` | The LO sentence |
| `verb` | The leading verb, from `verbs.csv` |
| `level` | 1–6, derived from the verb — never typed by hand |
| `evidence` | The artifact handed over, and the rule you'd mark it with |
| `area` | The home area. One value. Owns the ID prefix |
| `status` | `draft` or `retired` |
| `also_areas` | Other areas using this LO, semicolon-separated |
| `superseded_by` | The replacement's ID, for retired rows only |
