# Prompt F: Assignment Verification Script

**Companion skill:** `assignment-verification`
**Role in pipeline:** QA / verification step, run against a session that already has lecture notes, a transcript, and an assignment — independent of the generation pipeline used by [Prompt A: Instructor Script], [Prompt B: Interactive HTML Slide Deck], and [Prompt E: Mental Map]. This one checks work rather than producing new teaching content.

---

## 1. Purpose

Before a session's assignment goes live to students (or when a defect is suspected after the fact), verify that:

1. Every stated Learning Objective (LO) for the session is actually taught in the transcript.
2. The transcript itself is usable — legible enough to verify against.
3. Every assignment question is on-topic, solvable from what was taught, and has a correct answer key.

The output is a written verification log a coordinator can act on — not a pass/fail stamp, but a specific list of what's fine and what needs fixing, with evidence for each claim.

## 2. Trigger conditions

Run this whenever the user:

- Asks to "verify," "QA," or "check" a session's assignment.
- Asks for an "LO check," "LO verification," or "transcript LO check."
- Asks whether assignment questions are "covered by," "solvable from," or "aligned with" a session.
- Names a batch code and session date and asks for a review, without necessarily spelling out every step.
- Reports a possible defect in an assignment (wrong answer key, off-topic question, untaught concept) and wants it confirmed.

## 3. Required inputs

Three resources, all scoped to **one specific session**:

| Resource | What it is | How to recognize it |
|---|---|---|
| Lecture notes / pre-read | The source of truth for the session's stated LOs | Structured teaching document, usually with an explicit "What You'll Learn" / objectives section near the top |
| Transcript | The raw record of what was actually taught live | Continuous spoken text, often messy/disfluent, sometimes code-switched between English and a regional language |
| Assignment | The objective (MCQ) and/or subjective questions issued to students | Question/answer-key structure — a CSV or similar export with question text, correct-answer field(s), and (usually) an answer explanation |

**Required metadata** (four fields): **Session** (name/number), **Lecture language**, **Session date**, **Batch**.

## 4. Locating inputs

Resources live on the coordinator's computer under an `input` folder, organized by batch — the same folder pattern used by the pre-read / lecture-script / slide-deck / mental-map pipeline (`input/<Batch>/...`). When a folder is connected:

1. Find the subfolder matching the given or inferred batch code.
2. Within it, identify each of the three resource types by filename keyword (lecture/notes/pre-read, transcript, assignment) and by content shape (see table above) — don't require an exact filename match.
3. If a session date or session number is given and the batch folder holds multiple sessions, use it to disambiguate.
4. If a resource can't be confidently located, or more than one candidate matches and it's unclear which is correct, **ask rather than guess** — verifying against the wrong session is worse than not verifying.
5. If no folder is connected, or the files simply aren't there, ask the user to attach them directly.

**Metadata inference:** try to read Session, Lecture language, Session date, and Batch off the folder path and file contents first (batch codes and dates are usually embedded in folder or file names, and the transcript's own opening often states the topic/session). Only ask the user for whichever field genuinely can't be determined this way.

**Name/scope check:** also compare the session's given name/topic against the lecture notes' actual title and content. If a session is handed to you as, say, "Loops and Functions" but the lecture notes are titled and structured around something narrower (e.g. only while loops, no functions at all), flag that mismatch as its own finding up front — it's the same class of issue as LOs being swapped between sessions, and someone downstream is working from a wrong assumption about what this session covers.

## 5. Workflow

### Step A — Extract the Learning Objectives
Pull the LO list from the lecture notes / pre-read. This is the ground truth. Do not invent additional LOs from the transcript that aren't in the source document, and do not soften or reinterpret a stated LO to make it easier to mark "covered."

### Step B — Verify LO coverage
For each LO, determine whether the transcript actually *teaches* it — not merely mentions it. Record the evidence (a quote, a worked example, a code snippet) for each LO marked covered. Flag:
- Any LO stated but not actually delivered.
- Any substantial transcript content that isn't tied to a stated LO (a scope/pacing note, not necessarily a defect).

**Any LO marked not covered is a headline finding, not a footnote.** Don't let a "No" sit quietly inside a coverage table — pull every not-covered LO out into its own explicit, unmissable flag (see the output template's "LOs not covered" line), so a coordinator skimming the log sees it instantly rather than having to read every row of a table. This applies even when the LO is only touched on reactively (e.g. it comes up because a student asked about it in Q&A) — reactive exposure isn't the same as being taught, and should still be flagged as not covered, with a note on how it did come up.

### Step C — Assess transcript quality
Independently of content coverage, judge whether the transcript is *usable*:
- Look for ASR (speech-to-text) degradation — repeated filler, broken fragments, garbled stretches. This is especially common at the boundary where a mentor code-switches between English and a regional language.
- Note whether degradation is scattered or concentrated in particular segments.
- Where the transcript is garbled but the underlying content can be cross-checked against the lecture notes' own worked examples (same numbers, same code), say so explicitly — that separates "the teaching was fine" from "the transcript reads poorly."
- Flag if quality is bad enough that any downstream use of this transcript would need a manual re-listen first.

### Step D — Review the assignment, question by question
**Go through every question individually and report on it individually.** Do not club several questions into one summarizing paragraph, even when many are all fine, all test the same LO, or share the same verdict — a coordinator needs to find question 7 and see question 7's own assessment, not infer it from a sentence about "most of the mcmc questions." A correct, well-formed, on-topic question still gets its own line saying so — "confirmed correct, no issues" is a legitimate per-question verdict, and it's what proves the question was actually checked rather than skipped.

For every question:
1. **Topic/concept alignment** — is this actually testing something taught in this session? (Question-bank mixups placing unrelated questions into the wrong assignment are a known failure mode.)
2. **Solvability** — could a student who attended only this session answer it from what was taught? A well-formed question testing an untaught concept (e.g. conditionals in a variables-and-arithmetic session) is still a defect.
3. **Answer-key correctness** — work out the correct answer independently (trace the code, compute the arithmetic) rather than trusting the provided key or explanation. This is where subtle defects hide.
   - **Known recurring defect pattern for this program:** a script mixing a currency/total value with an item-count/quantity value in the same calculation — e.g. computing "how many shipping crates" from `order_total` (dollars) instead of `quantity` (items), producing a physically nonsensical answer. Check any question that combines a monetary total and a count in one calculation.
4. **Question quality** — typos, ambiguous wording, options that don't cleanly map to one intended answer.

### Step E — Present, then log
1. Show findings in the chat first: LO coverage, transcript quality, assignment findings, overall summary. Give the coordinator a chance to correct something (e.g. "that question was already fixed") before anything is finalized.
2. Once acknowledged, write the full verification log as a Markdown file (template below) and deliver it.

## 6. Output template

```markdown
# LO & Assignment Verification Log

**Batch:** <batch>
**Academic Session:** <session>
**Session date:** <date>
**Lecture language:** <language>
**Verified on:** <today's date>
**Inputs used:** <filenames>

---

## 0. Session name/scope check (only if there's a mismatch to report)

<flag any mismatch between the session's given name/topic and what the lecture notes/transcript actually cover>

---

## 1. Learning Objectives extracted

| # | LO | Covered in transcript? | Tested in assignment? |
|---|----|--------------------------|------------------------|
| LO1 | ... | Yes/No — evidence | Yes/No — which question(s) |

**LOs not covered:** <explicit list of every LO marked "No" above, each with a one-line reason/evidence — or "None — all LOs covered" if there are none>

**Finding:** <plain-language summary and any gaps>

---

## 2. Transcript quality

<observations from Step C>

---

## 3. Assignment review

### Q1
- **Tests:** <LO/concept>
- **Topic alignment:** <on-topic/off-topic — why>
- **Solvability:** <yes/no — why>
- **Answer key:** <confirmed correct, with your own worked derivation, OR defect found and what's wrong>
- **Notes:** <quality issues, if any, else "none">

### Q2
<same structure — repeat for every single question in the assignment, in order, no grouping>

### Defects found

<numbered list; which question, what's wrong, why, recommended fix — with a corrected expected-output block where relevant. "None found" if genuinely none.>

---

## 4. Summary

| Check | Result |
|---|---|
| Session name matches actual content | |
| All LOs covered in session | |
| Transcript quality | |
| Assignment questions on-topic | |
| Assignment solvable from session content | |
| Answer key errors found | |
| LOs not covered (if any) | |

**Action item:** <what should happen next, and who should act on it>
```

File name: `LO_Verification_Log_<batch>_<session-date>.md`.

## 7. Quality bar

- Every "covered" / "correct" / "on-topic" claim needs evidence, not just a checkmark — quote the transcript, show the trace, cite the question number.
- Don't soften a real defect into vague language because it's uncomfortable to flag. The purpose of this exercise is to catch exactly the kind of thing that survives a quick read-through.
- Treat "would a student who only attended this session get this right?" as the actual test for solvability — not "is this a reasonable question in general."
- Recurring defects across sessions of the same batch (like the order_total/quantity pattern) are worth calling out as systemic, not just re-flagging in isolation each time.

## 8. Known edge cases

- **Multiple sessions in one batch folder:** disambiguate using session date/number before picking files.
- **Missing resource:** ask rather than proceed with two of three inputs — an LO check without a transcript, or an assignment check without a transcript, isn't a real verification.
- **Assignment already corrected:** if the coordinator confirms a flagged defect was already fixed elsewhere, note that in the log rather than re-flagging it as open.
- **LOs not explicitly listed anywhere:** ask which document should be treated as the LO source rather than guessing from the transcript alone.
