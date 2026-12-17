---
name: assignment-verification
description: "Verify a training session's assignment against its learning objectives (LOs), transcript, and lecture notes. Use this whenever the user asks to verify, QA, or check an assignment, run an \"LO check\"/\"LO verification\", check whether assignment questions are covered by/solvable from a session, or review a batch/session's assignment questions and answer keys for errors — even if they just name a batch code and session date without spelling out the steps. Always run this before assuming an assignment is ready to ship to students."
---

# Assignment Verification

This skill QAs one training session's assignment before (or after) it goes live to students. It checks three things together — the stated learning objectives, what was actually taught (transcript + lecture notes), and what's being tested (the assignment) — because each one only makes sense in light of the other two: an LO that's never taught is a curriculum gap, and an assignment question that's never taught is a defect regardless of whether the LO list technically mentions the topic.

## Step 1 — Gather resources and session metadata

You need three resources for a full verification:

1. **Lecture notes** (or a pre-read / reference doc) — the source of truth for the session's Learning Objectives, usually stated explicitly near the top (e.g. a "What You'll Learn" section).
2. **Transcript** — the raw record of what was actually taught in the live session.
3. **Assignment** — the objective (MCQ) and/or subjective questions students will answer, usually a CSV or similar export with columns like questionType, contentBody, the correct-answer field(s), and an answerExplanation.

**Finding them:** these normally live on the user's computer under an `input` folder, organized by batch (mirroring the same input/output folder pattern used for this user's other curriculum-automation workflows: an `input` folder containing one subfolder per batch). When a folder is connected:

- Look for a subfolder matching the given (or inferred) batch code, then search within it for files that plausibly match each resource type — by filename keyword ("lecture", "notes", "pre-read", "transcript", "assignment") and by content shape (a transcript reads as continuous spoken text; an assignment file has a question/answer-key structure; lecture notes read as structured teaching content) rather than requiring exact filenames.
- If a session date or session number was given, prefer files that match it when a batch folder holds multiple sessions.
- If you can't confidently locate one of the three resources, or find multiple plausible candidates and can't tell which is right, ask the user rather than guessing — verifying against the wrong session's transcript is worse than not verifying at all.

If no folder is connected, or the resources simply aren't there, ask the user to attach the files instead.

**Metadata to have before you start** — Session (name/number), Lecture language, Session date, Batch. Try to infer these from the folder path and file contents first (batch codes and dates are usually embedded in folder/file names or the transcript's own opening). Only ask the user for whichever of the four you genuinely can't determine — don't ask for all four reflexively if the folder structure already told you most of them.

**Also check the session's own name/topic against the lecture notes' actual title and content.** If the session was handed to you as, say, "Loops and Functions" but the lecture notes are titled and structured around something narrower (e.g. only while loops, no functions at all), don't silently go along with either label — flag the mismatch as its own finding before doing anything else. This is the same class of issue as LOs being swapped between sessions: it means someone downstream is working from the wrong assumption about what this session covers.

## Step 2 — Extract the Learning Objectives

Pull the LOs from the lecture notes (or pre-read) — they're normally an explicit list near the start ("What You'll Learn in This Section" or similar). Treat this list as the ground truth for what the session was supposed to teach; don't invent or infer additional LOs from the transcript that aren't stated in the source document.

## Step 3 — Verify LO coverage in the transcript

For each LO, decide whether the transcript actually teaches it, not just whether the topic is mentioned in passing. Note the rough location/evidence in the transcript for each one (a quote, a worked example, a code snippet discussed). Flag any LO that's stated but not actually delivered, and separately note anything the transcript spends real time on that isn't tied to a stated LO — that's a scope/pacing observation worth surfacing even though it isn't strictly a defect.

**Any LO you mark as not covered is a headline finding, not a footnote.** It's not enough for a "No" to sit quietly inside a coverage table — pull every not-covered LO out into its own explicit, unmissable flag (see the output template's "LOs not covered" line). A coordinator skimming the log should see instantly whether anything wasn't taught, without having to read every row of a table to notice a single "No." This matters even when the LO is tested indirectly or gets touched on reactively (e.g. surfacing only because a student asked about it in Q&A) — reactive exposure to a topic is not the same as it being taught, and should still be flagged as not covered with a note explaining how it did come up.

## Step 4 — Check transcript quality

Separately from content coverage, assess whether the transcript itself is usable:

- Look for signs of ASR (speech-to-text) degradation: repeated filler words, broken sentence fragments, or garbled stretches — this is especially common where a mentor code-switches between English and a regional language, since ASR systems often struggle with that transition.
- Note whether the degradation is scattered evenly or concentrated in specific segments (e.g. conceptual explanations vs. live-coding walkthroughs tend to degrade differently), and note any other distinct transcription artifacts (e.g. a stretch of repeated boilerplate during a break, which is usually hold music or a static screen being mis-transcribed, not real content).
- Where the transcript is garbled but the underlying content can still be cross-checked against the lecture notes' worked examples (same numbers, same code), say so explicitly — that's evidence the *teaching* was fine even if the *transcript* reads poorly, which is an important distinction for whoever reads your report.
- Flag if quality is bad enough that downstream uses of this transcript (generating derivative content, detailed dispute resolution) would need a manual re-listen first.

## Step 5 — Review the assignment, question by question

**Go through every question individually and report on it individually.** Do not club several questions into one summarizing paragraph, even when many questions are all fine, all test the same LO, or all share the same verdict — a coordinator needs to be able to find question 7 and see question 7's own assessment, not infer it from a sentence about "most of the mcmc questions." For each question, work out and report:

1. **Topic/concept alignment** — does this question test something actually taught in this session? Flag any question that's off-topic for this session (this has happened before due to question-bank mixups — e.g. unrelated questions from a different module ending up in the wrong assignment).
2. **Solvability** — could a student who attended this session (and only this session) actually answer this question from what was taught? A question requiring a concept never introduced (e.g. conditionals in a session that only covered variables and arithmetic, or the LOs flagged as not covered in Step 3) is a defect even if the question itself is well-formed.
3. **Answer-key correctness** — independently work out the correct answer yourself (don't just trust the provided key or explanation) and compare. For code-tracing or arithmetic questions, actually trace/compute it. This is where subtle defects hide — e.g. a script whose "expected output" was computed using the wrong variable (that class of bug — using a dollar/total value where an item-count/quantity value was intended — has recurred across sessions for this program, so pay close attention any time a script mixes a currency-like total with a count-like quantity in the same calculation).
4. **Question quality** — typos, ambiguous wording, or options that don't cleanly map to one intended answer.

A correct, well-formed, on-topic question still gets its own line saying so — "confirmed correct, no issues" is a legitimate per-question verdict and is far more useful to a reader than silence or a group summary, because it proves the question was actually checked rather than skipped.

## Step 6 — Present findings, then produce the log

First, show the verification findings in the chat as a readable summary (session name/scope mismatch if any, LO coverage with any not-covered LOs called out explicitly, transcript quality, the full question-by-question assignment findings, and a short overall summary) — don't jump straight to writing a file. Give the user a chance to react or correct something (e.g. "actually that question was already fixed") before you finalize anything.

Once the user has seen the findings (or explicitly says to go ahead), write the full log as a Markdown file and deliver it. Use this structure:

```markdown
# LO & Assignment Verification Log

**Batch:** <batch>
**Academic Session:** <session>
**Session date:** <date>
**Lecture language:** <language>
**Verified on:** <today's date>
**Inputs used:** <filenames of lecture notes / transcript / assignment>

---

## 0. Session name/scope check (only if there's a mismatch to report)

<flag any mismatch between the session's given name/topic and what the lecture notes/transcript actually cover>

---

## 1. Learning Objectives extracted

| # | LO | Covered in transcript? | Tested in assignment? |
|---|----|--------------------------|------------------------|
| LO1 | ... | Yes/No — evidence | Yes/No — which question(s) |

**LOs not covered:** <explicit list of every LO marked "No" above, each with a one-line reason/evidence — or "None — all LOs covered" if there are none>

**Finding:** <plain-language summary of coverage and any gaps>

---

## 2. Transcript quality

<observations from Step 4>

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

<numbered list; for each: which question, what's wrong, why, and the recommended fix — including a corrected expected-output block where relevant. "None found" if genuinely none.>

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

Name the file descriptively, e.g. `LO_Verification_Log_<batch>_<session-date>.md`, and deliver it as a file so the user can save/forward it.

## Why this matters

The end goal isn't the log file — it's catching a bad assignment before students hit it, or catching a curriculum gap before the next cohort repeats it. Treat every check as a real question ("would a student who only attended this session get this right?"), not a box to tick, and don't soften a genuine defect into vague language just because it's uncomfortable to flag — the whole point of this skill is to surface exactly the kind of thing that's easy to miss on a quick read-through. Grouping questions together or letting a "not covered" LO hide in a table cell defeats that purpose just as much as skipping the check entirely — the value of this skill is in exactly the granularity that a quick read-through skips.
