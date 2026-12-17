# PR #5: final check before the batches go live

**Short version:** The bank in `updatedovergit/lo_bank (3).csv` is clean. It has the same 2,024 rows as the post-PR4 bank, and the only changes are 44 evidence lines in AIBIZ. The problem was the batch sheets. They cited IDs from the old "Raised PR + New LOs" sheet that are not in the bank or now mean something else.

PR #5 lands **46 new rows**. The ID sequence is unchanged from the first version of this review: each area continues from the bank's highest number, and BIZ starts at 037. This version applies the content and rule fixes only. The batches need 76 code edits, plus 3 duplicate codes removed from cells.

Checked against `README.md` (verbs, size, ID rules), `CONTRIBUTE.md` (PR checklist) and `skill_areas.csv` (54 areas).

| | Count |
|---|---|
| Rows in the old PR sheet | 50 |
| Already landed unchanged (`MATHML-061`) | 1 |
| Dropped: duplicate of a bank LO (`MATHML-060`, `STAT-001`) | 2 |
| Merged: `MATHML-063` into `MATHML-062` | 1 |
| **New rows in PR #5** | **46** |
| Batch code edits | 76 |
| Batch cells now correct | 2,181 AIML/DA + 59 TA-II + 134 GenAI |
| Unmapped placeholders (left as flagged, e.g. "Capstone - no LOs given") | 27 |

---

## 1 · Why the old sheet couldn't be used as is

PR #4 gave 16 IDs a new meaning that the old sheet had given to a different LO. Examples: `STAT-046` was "classify a probability claim" in the sheets and is now "explain odds" in the bank; `UNSUP-045` was anomaly-detector evaluation and is now recommender systems. A batch citing them would **silently point at the wrong skill**, which breaks "no old ID ever gets a new meaning". The fix is to re-ID the sheet's rows, not the bank's. The old→new map is `PR5_id_mapping.csv`.

## 2 · Rule fixes applied

| Rule | Row | Fix applied |
|---|---|---|
| Near-duplicate | classify a column as nominal, ordinal or numeric | Dropped. It is `STAT-001`. Sheets now cite `STAT-001`. Its number `STAT-048` is left unused. |
| Tool name as object | `VIZ-033` | "Compare static and interactive charting libraries by layout control, statistical defaults and interactivity" |
| Tool name as object | `FEAT-038` | "Build a preprocessing step that applies separate transforms to numeric and categorical columns" |
| One verb only | `MMODAL-042` | "Train a GAN on an image dataset". The loss-curve reading is already pending as `CV-053`. |
| One verb only | `DLTRAIN-035` | "Apply magnitude pruning to a trained network, reporting the size and accuracy change" |
| No criterion in statement | `BIZ-037` | "Write a requirements document from a stated stakeholder interview". The "retrievable months later" marking rule is out of the statement. |
| One home area | `BIZ-038` | Kept in BIZ, as you asked. It could be `AIBIZ`; see section 3. |
| Grain | `MATHML-062` + `MATHML-063` | Merged into one LO: "Interpret a point on an x-y grid as an x and y coordinate pair". It keeps `MATHML-062`; `063` is left unused. |
| Near-duplicate across PRs | `PROMPT-048` | **Not resolved.** See "Open" below. |

The numbering is as in the first version: `BIZ-037`/`038`, `CV-043`–`046`, `SQL-041`, `MLFOUND-051`, `MLOPS-043`–`048` and `RL-022`.

## 3 · Open: needs a decision from you

- **`PROMPT-048` vs pending `NOCODE-160`.** Both describe a reusable AI-assistant prompt set for a recurring analyst task. I can't see the pending PR that holds `NOCODE-160`, so I left `PROMPT-048` in. Keep one of the two.
- **Reviewer's table and burned IDs.** The reviewer's table said `BIZ-037`/`038`, `CV-043`–`046`, `SQL-041`, `MLFOUND-051` and `MLOPS-043` were issued and retired in PR #4. I checked `PR4_id_mapping.csv` and that is true. You asked me to keep the previous sequence, so I did. If you want those numbers skipped, the table's alternative numbers are `BIZ-100`/`101`, `CV-057`–`060`, `SQL-045`, `MLFOUND-053`, `MLOPS-044`–`049` and `RL-024`.

## 4 · PR checklist on the 46 rows

| Check | Result |
|---|---|
| Verb on the list, first word | ✅ 46 of 46 |
| ≤ 20 words | ✅ |
| Level matches the verb | ✅ |
| Evidence line present | ✅ |
| Area in `skill_areas.csv` | ✅ |
| No ID already in the bank | ✅ |
| No ID retired in PR #4 | ⚠️ 9 of the 46 reuse numbers PR #4 retired (see section 3); kept as you asked |
| Used in at least one batch | ✅ every row (`used_in_batches` column) |

## 5 · Findings per batch (full list in `PR5_batch_findings.csv`)

| Batch | Code edits |
|---|---|
| IITP-AIML-2601 | 21 |
| IITP-AIML-2604 | 14 |
| WE-DA-EN-II-2608 | 12 |
| WE-DA-TE-II-2609 | 6 |
| IITH-AIMLX-EN-II-2607 | 4 |
| IITR-AIML-TE-I-2606 | 4 |
| IITP-AIMLT-2606, IITR-AIML-TA-I-2606, IITP-AIML-TA-II-2607 | 4 each |
| IITP-AIML-KA-I-2609 | 3 |
| WE-DA-TA-II-2608 (corrected) | 0, all 59 cells match the bank |
| IITP-GenAI-TE-I-2608 (added last) | 8, all fixes to existing codes; **0 new LOs needed** |

GenAI fixes: `STORY-012` → `COMM-012` (wrong prefix), `PD-048` → `DBMS-041` (retired), `STORY-015` wording, and five "<-- NEW" markers removed because `PROMPT-033` to `PROMPT-036` are already in the bank.

## 6 · Smaller things

- `README.md` says "1,824 active LOs" and "53 areas". The bank has 1,972 draft rows and 54 areas, so the README is stale.
- Numbering gaps (`NOCODE`, `BIZ`, `ETHICS` and others) come from numbers retired in PR #4. They are expected.
- `TS-037` to `TS-039` appear in `IITP-AIAG-TA-I-2610` (`rl1/`) but are defined nowhere. That batch is not in PR #5.

## 7 · Rules audit (README + CONTRIBUTE) on the 46 rows

Checked by script, then read by eye. `verbs.csv` is not in the folder, so the verb list is the one in README §5.

| Rule | Result |
|---|---|
| Verb on the list, first word, matches the `verb` column | ✅ 46 of 46 |
| Level matches the verb (never typed by hand) | ✅ |
| Rejected verbs (`fit`, `plot`, `create`, `use`, `check`, `choose`, `calculate`) | ✅ none |
| Banned words (`understand`, `know`, `explore`, `handle` and the rest) | ✅ none |
| ≤ 20 words, present tense, sentence case, no full stop | ✅ longest is exactly 20 |
| No criterion in the statement ("with 80% accuracy") | ✅ |
| Evidence names the artifact and has a marking rule ("Marked on…") | ✅ 46 of 46 |
| Level-5 rows name a checkable criterion | ✅ `AGENT-051`, `SQL-041`, `UNSUP-046`, `UNSUP-049` |
| Area exists, prefix matches area | ✅ |
| One verb only | ✅ with a note on `DLTRAIN-035` (see below) |

**Judgement calls (not failures):**
- Named methods in 8 statements: U-Net, Grad-CAM, DPO, BLEU/ROUGE, SHAP, GAN, PPO. They are algorithms or metrics, not software tools like Pandas, so I treated them as allowed. Say if you read the "tool names" rule more strictly.
- `DLTRAIN-035` ends "…, reporting the size and accuracy change". That is a second action hanging off the one verb. It is the wording the reviewer asked for, so I kept it.
- `MLOPS-048` is a level-6 "Design an end-to-end ML system" covering data, training, serving and monitoring. By README §3 ("do we ever teach only part of this?") it may be too broad.

**Numbering:** unchanged from the first version. The only gaps are the two unused numbers `STAT-048` and `MATHML-063`, from the dropped and merged rows.

## Files

- `PR5_new_rows.csv`: the 46 rows, with `used_in_batches` and a `was` column giving the old ID. Drop `was` before merging.
- `PR5_id_mapping.csv`: old → new, with the batches that cite each row
- `PR5_batch_findings.csv`: every batch cell that needed a new code
- `lo_bank_after_PR5.csv`: the current bank plus the 46 rows
- Corrected sheets and change log: `/Users/inno/Desktop/loreview/BATCH_CHANGES_PR5/`
