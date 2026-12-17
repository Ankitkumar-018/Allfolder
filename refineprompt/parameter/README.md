# Human QC Parameters

A human reviewer scores each item **1 to 5 per parameter**, then adds the marks up.

| File | Used for |
|---|---|
| `assignment_qc.md` | Coding / SQL / Python-library assignments (10 parameters, 50 marks) |
| `objective_qc.md` | Objective questions (MCQ) (10 parameters, 50 marks) |
| `notes_qc.md` | Study notes (10 parameters, 50 marks) |

## Common 1-5 scale
| Mark | Meaning |
|---|---|
| 5 | Excellent. No change needed. |
| 4 | Good. Only tiny polish. |
| 3 | Okay. Learner can manage, but it needs a fix. |
| 2 | Weak. Learner will struggle. Rework needed. |
| 1 | Bad or missing. Learner cannot use it. |

Each parameter file gives a short "what a 5 looks like / what a 1 looks like" guide, so two reviewers give the same mark.

## Final verdict (same for all three)
`Percentage = total marks / 50 x 100`

| Result | Rule |
|---|---|
| **APPROVED** | 85% or more (43+), and no CRITICAL parameter below 4 |
| **FIX & RECHECK** | 60% to 84%, or any CRITICAL parameter is 3 |
| **REJECT** | Below 60% (under 30), or any CRITICAL parameter is 1 or 2 |

CRITICAL parameters are marked with **[C]**. A question with a wrong answer, failing test cases or an unclear problem can never be approved, however high the other marks are.

## Reviewer rules
1. Read the item once as a beginner would. Do not use your own expert knowledge to fill gaps.
2. Give a short comment for every parameter scored 3 or below. Say what to fix.
3. Do not score from memory. Run the code, check each option, read every line.
4. Score on what is written, not on what the author meant.
