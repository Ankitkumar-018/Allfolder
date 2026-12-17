# Assignment Format (v3, final structure)

One question = one `.md` file in `question_bank/<type>/` (`sql/`, `python_libraries/` or `coding/`).
Three types: **SQL**, **CODING** (predefined function), **PYTHON_LIB** (predefined function using NumPy / pandas).
Keep the `##` heading names exactly as written; the pipeline reads them.

## Final structure (same order for every question)

| # | Section | CODING / PYTHON_LIB | SQL |
|---|---|---|---|
| 1 | Title (front matter) | required | required |
| 2 | `## Context` | required | required |
| 3 | `## Description` | required | required |
| 4 | `## Key Terms` | required | required |
| 5 | Input | `## Function Signature` + `## Input Description` | `## Tables` |
| 6 | `## Output Description` | required | required |
| 7 | `## Examples` | exactly 2 (Input, Output, Explanation) | exactly 2 |
| 8 | `## Constraints` | only if needed | only if needed |
| 9 | `## Solution` | simple code with a for loop | one query |
| 10 | `## Solution Explanation` | Step 1 set up variables, Step 2 for loop, Step 3 return, then a dry run of 1 Example | steps by clause, then a dry run of 1 Example |

No other sections (no Notes, Task, Libraries). Put any rule in Description, Output Description or Constraints.
Library names go in the front matter (`libraries: [numpy==2.5]`).

## Rules
1. **Context**: 25-80 words, plain words, no code. One simple situation that leads straight into the task. Use familiar
   settings for the Indian subcontinent (school in Pune, chai stall in Kolkata, cricket, trains, kirana shop, rupees, monsoon).
   Every number and term in the question must come from it. The last sentence says what the person wants to find.
2. **Description**: LeetCode style, 20-80 words, no story. Say what is given and what to return. Use the same words as the Context.
3. **Key Terms**: only terms really used in the question text, max 25 words each, with a tiny example when it helps.
   Define every word a beginner may not know (also words from the Context). Write `- None` if nothing needs it.
4. **Input Description / Output Description**: name every parameter in backticks, in order. Sample inputs look like the
   real input: one value per line, no names, no code. A table input is a markdown table in its parameter position.
   SQL: `## Tables` explains the input, and `## Output Description` fixes the exact column names, order and sorting.
5. **Predefined function**: name, parameters and type hints are given. Learners fill in the body. The function returns
   the answer. The Function Signature ends with this exact note:
   `> **Note:** No need to take input. The function works on the given parameters, and its result is printed as the output.`
6. **Examples**: exactly 2. Example 1 is a normal case; Example 2 is an edge case (tie, equal values, minimum size, missing day).
   Every Output must be reproducible from its Input, and the Explanation traces it.
7. **Constraints**: sizes and value ranges, plus any rule that does not fit elsewhere. Skip the section if not needed.
8. **Solution**: simple and readable for a beginner. CODING / PYTHON_LIB use plain variables and a `for` loop.
9. **Solution Explanation** (never shown before solving):
   - `**Step 1: Set up the variables.**` what each variable stores (CODING / PYTHON_LIB).
   - `**Step 2: Run a for loop ...**` what the loop visits, and what happens in each round.
   - `**Step 3: Return the answer.**`
   - `**Dry run with Example 1:**` a small table, one row per loop round, ending with the returned value.
   - SQL: Step 1, 2, 3 ... one per clause (JOIN, WHERE, GROUP BY, ORDER BY), then a dry run with one Example.
10. **Indian English**: British-style spelling (colour, centre, metre, organise), "maths", "marks", "pass mark",
    rupees (₹), kilometres, °C, Indian names and places. Dates in sentences are day-month-year (5 March 2025).
    Stored SQL dates stay `YYYY-MM-DD`; say so in Output Description. Simple, natural English, no slang.
11. **Easy words**: everyday words, sentences under about 25 words, one condition per line.
12. Decide every edge case in the text. Output is exact: type, order, rounding.

---

## TEMPLATE: CODING

````markdown
---
title: <short plain title>
type: CODING
language: Python
difficulty: Easy | Medium | Hard
topics: [arrays]
style: plain
---

## Context
<25-80 words: one simple, familiar situation.>

## Description
<20-80 words: given ..., return ...>

## Key Terms
- **term**: short meaning, with a tiny example.

## Function Signature
```python
def name(param: type) -> type:
    # write your code here
    ...
```
> **Note:** No need to take input. The function works on the given parameters, and its result is printed as the output.

## Input Description
- Line 1: `param`, what it is.

## Output Description
<type and meaning of the returned value>

## Examples
### Example 1
**Input:**
```
<one value per line>
```
**Output:**
```
<value>
```
**Explanation:** <trace>

### Example 2
(edge case, same layout)

## Constraints
- <sizes and ranges, only if needed>

## Solution
```python
def name(param: type) -> type:
    result = ...
    for item in param:
        ...
    return result
```

## Solution Explanation
**Step 1: Set up the variables.** ...

**Step 2: Run a for loop ...** ...

**Step 3: Return the answer.** ...

**Dry run with Example 1:**

| item | ... | result |
|---|---|---|
````

## TEMPLATE: PYTHON_LIB

Same as CODING, with `type: PYTHON_LIB`, `libraries: [numpy==2.5]` in the front matter, and the library import above the
function in the Function Signature. A DataFrame input is a markdown table in its parameter position. Say in the Input
Description that the function receives the list as a NumPy array (or the table as a DataFrame).

## TEMPLATE: SQL

````markdown
---
title: <short plain title>
type: SQL
dialect: SQLite
difficulty: Easy | Medium | Hard
topics: [join]
style: plain
---

## Context
<25-80 words>

## Description
<20-80 words: given the `table` table, find ... Return ...>

## Key Terms
- **term**: short meaning.

## Tables
### table_name
| Column | Type | Meaning |
|---|---|---|
| id | INTEGER | unique row number |

## Output Description
- Columns, in order: `a`, `b`
- Sorting: ... with a tie-breaker such as `id`.
- Rules for NULL, equal values, missing rows, date format.

## Examples
### Example 1
**Input:**
`table_name` table:
| id | ... |
|---|---|

**Output:**
| a | b |
|---|---|

**Explanation:** <trace>

### Example 2
(edge case, same layout)

## Solution
```sql
SELECT ...;
```

## Solution Explanation
**Step 1: ...** **Step 2: ...** **Step 3: ...**

**Dry run with Example 1:** <small table>
````

---

## OBJECTIVE QUESTION (type: MCQ), folder `question_bank/objective/`

Structure: Title, Context, Description, Key Terms (optional), Option 1, Option 2, Option 3, Option 4, Correct Answer, Options Explanation.

Rules:
1. **Context**: 25-80 words, one simple Indian-subcontinent situation, the same as for the other types.
2. **Description**: the question itself, 10-80 words, plain, ending with one clear question ("Which code ...?", "What is the output?").
3. **Options**: exactly 4, each under its own `## Option N` heading. One option is correct. The other three are wrong in a way a beginner could really think of (off-by-one, wrong order, wrong function). No jokes, no "all of the above", no "none of the above". Keep the options about the same length, and put the correct answer in a different position each time.
4. **Correct Answer**: one line, for example `Option 3`.
5. **Options Explanation**: one bullet for each option, in order. Start the right one with `Correct.` and every other one with `Wrong.`, then say why in one or two easy sentences, using the numbers from the question. Do not just say "this is wrong".
6. Indian English, easy words, short sentences, same as every other type.

````markdown
---
title: <short plain title>
type: MCQ
difficulty: Easy | Medium | Hard
topics: [python]
style: plain
---

## Context
<25-80 words>

## Description
<the question>

## Key Terms
- **term**: short meaning.

## Option 1
<text or `code`>

## Option 2
...

## Option 3
...

## Option 4
...

## Correct Answer
Option 3

## Options Explanation
- **Option 1: Wrong.** <why>
- **Option 2: Wrong.** <why>
- **Option 3: Correct.** <why>
- **Option 4: Wrong.** <why>
````

---

## SUBJECTIVE QUESTION (type: SUBJECTIVE), folder `question_bank/subjective/`

The learner writes code and a short written answer. Structure: Title, Context, Description, Key Terms, Sample Input and Output, Starter Code, Answer Explanation, Submission Requirements.

Rules:
1. **Context** and **Description**: same rules as the other types. The Description says exactly what to find, and what to write in words (for example "2 short sentences").
2. **Key Terms**: only terms used in the question text (the Submission Requirements count too).
3. **Sample Input and Output**: one `**Input:**` block and one `**Output:**` block, in the real form. A line below says what each output line means.
4. **Starter Code**: a runnable ```python block with the data already set up and the gaps marked with `...` and a comment for each task. It prints the results, so the output can be compared.
5. **Answer Explanation**: the complete working answer in one ```python block (the pipeline runs it and compares its output with the Sample Output), then `Step 1`, `Step 2` ... in easy words with the numbers, then a sample written answer, and the common mistakes.
6. **Submission Requirements**: a list that says what to submit (code, printed output, written answer), which names to keep, and the rules (allowed libraries, no loops, do not change the data).
7. Indian English, easy words and short sentences, as in every other type.

````markdown
---
title: <short plain title>
type: SUBJECTIVE
difficulty: Easy | Medium | Hard
topics: [numpy]
style: plain
---

## Context
## Description
## Key Terms
## Sample Input and Output
**Input:**
```
<data>
```
**Output:**
```
<printed result>
```
## Starter Code
```python
# data set up, tasks marked with ...
```
## Answer Explanation
```python
# complete working answer
```
**Step 1: ...**
## Submission Requirements
- Submit ...
````

---

## ASSIGNMENT QUESTION (type: ASSIGNMENT), folder `question_bank/assignment/`

A guided task where the learner follows sub-tasks and produces one answer (a prompt, a short text, a plan or similar). Structure: Title, Context, Description, Task (with sub-tasks), Output, Starter Code, Solution, Solution Explanation.

Rules:
1. **Context**: 25-80 words, the situation in simple words. Define any special word the learner needs (for example "LLM, an AI tool that writes text").
2. **Description**: 20-150 words. Say what to produce. If the task depends on facts, list them as bullets and say "use only these facts".
3. **Task**: divided into sub-tasks, written `**Sub-task 1: <short name>.**`, `**Sub-task 2: ...**` in order. One job for each sub-task, in easy words. A sub-task may be marked `(Bonus, optional)`.
4. **Output**: what the final answer looks like and where to put it. Show the shape with a short example for a different situation, in a code block.
5. **Starter Code**: the structure the learner fills in, in a code block. Mark every gap with `TODO:`. Fixed lines are kept as they are.
6. **Solution**: the same structure with every TODO filled in. It keeps all fixed Starter Code lines, and has no TODO left.
7. **Solution Explanation**: one paragraph for every sub-task (`Sub-task 1`, `Sub-task 2` ...) saying why the answer is written that way, then `Common mistakes` and, if useful, `Other ways to answer`.
8. Indian English, easy words and short sentences, as in every other type.
