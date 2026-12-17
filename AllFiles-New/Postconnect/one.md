# SOP

This SOP defines the standardized structure for every course, module, topic, learning objective (LOs), and content assets across the curriculum. It ensures consistency, clarity, and smooth collaboration between content teams.

---

# **1. Tree Structure vs Folder Structure**

1.1 Tree Structure (Creator Dashboard View – Not Folder Hierarchy)

The following **4-level tree structure is mandatory** and will appear **only on the creator dashboard**.

This structure does **not** change the file/folder structure.

**Course → Module → Topic → LO → 7 Content Files**

- Maximum depth = **4 levels** before the 7 content files
- The structure must be frozen before content creation begins
- Topics sit **between module and LO**, but **are NOT folders**
- This tree is **for reference only**, not part of the filesystem naming

---

# **2. Folder Hierarchy (Actual File Structure)**

*(Unchanged, except clarity added about tree vs folder)*

Every course must follow the structure below. Modules contain LOs, and LO codes follow this format:

- **LO–1.1.1: Learning Objective** ⇒ Module 1, Topic 1,  LO 1

```python
Module Title (e.g., 1: Python Programming)
├── Topic (e.g., 1.1: Fundamentals of Python)
│   ├── LO–1.1.1: Learning Objective (e.g., LO–1.1: Describe Python…)
│   │   ├── Editorials
│   │   │   ├── Q1.md
│   │   │   ├── Q2.md
│   │   │   └── Q3.md
│   │   ├── Info.md
│   │   ├── Pre Read.md
│   │   ├── Lecture Script.md
│   │   ├── Lecture Notes.md
│   │   ├── In-class Quiz.md
│   │   └── Question Bank
│   │       ├── Q1.md
│   │       ├── Q2.md
│   │       └── Q3.md
│   │
│   ├── LO–1.1.2 …
│   └── LO–1.1.3 …
├── Topic (e.g., 02 Data Structures in Python)
│   ├── LO–1.2.1: Learning Objective (e.g., LO–1.2.1: Explain variables…)
│   ├── LO–1.2.2 …
│   └── LO–1.2.3 …
└── Topic (e.g., 03 Applied Python)

```

---

# **3. Naming Conventions**

- **Module** → `Title` Only the title should be there; every module will be given a unique ID when the tree is finalized
- Topic → `01 Title` , `02 Title` Number the topics starting from one inside any module
- **LO** → `LO–1.1.1: Title`
- All files must use `.md`

**Every LO title MUST begin with a verb**, aligned with **Bloom’s taxonomy**, and must indicate **both the how and the what**.

Examples:

- “Describe Python syntax”
- “Analyze user requirements”
- “Implement a sorting algorithm”

---

# **4. Purpose & Structure of Each File**

## **4.1 Editorials**

Purpose: Solutions for each question from the Question Bank of that particular LO.

Structure:

1. Title
2. Problem Description
3. Objective
4. Hint
5. Short Explanation
6. Detailed Explanation
7. Constraints / Edge Cases (optional)

---

## **4.2 Info.md**

Purpose: Meta-information about the LO.

Must include the following tables:

### **Pre-Read & Lecture  Duration Table**

| Item | Duration |
| --- | --- |
| Pre Read | X minutes |
| Lecture Notes | X minutes |
| Lecture Script | X minutes |

### **Assignment Problems Duration Table**

| Problem Code | Duration to Solve | Difficulty | Prerequisite LOs | Category | Type |
| --- | --- | --- | --- | --- | --- |
| Q1 | 2 | Low | 9.1.4 | Knowledge | MCQ |
| Q2 | 3 | Low | 9.1.1, 9.1.2 | Implementation | Coding |
| Q3 | 3 | Low | 9.1.1 | Knowledge | NAT |
| Q4 | 5 | Medium | 9.1.2, 9.1.3, 9.1.4 | Application | MSQ |
| Q5 | 5 | Medium | 9.1.1 | Application | Coding |
| Q6 | 7 | High | 9.1.1 | Knowledge | Subjective |

Notes:

- “Prerequisite LOs” is used only when needed. If multiple prerequisite LOs are required for a question, add it in a comma separated form

---

## **4.3 Pre-Read.md**

Purpose: Short conceptual primer.

Includes:

- A brief conceptual explanation
- Short examples
- External blog/video links
- S3 images only

**No “you will learn…” statements.**

---

## **4.4 Lecture Script.md**

**(NEW ADDITION)**

Lecture scripts must follow the **Why → What → How** teaching flow **for every topic**.

Purpose: Instructor-facing teaching guide.

Must include:

- Topic-wise breakdown
- **Why** (importance), **What** (concept), **How** (method / example)
- Code examples
- S3 slides/images
- URLs for demos

---

## **4.5 Lecture Notes.md**

Purpose: Student-facing post-class notes.

Includes:

- Key bullets
- Code snippets
- Diagrams / animations / GIFs (S3 only)
- Step-by-step explanation

No durations.

No filler text.

---

## **4.6 In-class Quiz.md**

Purpose: Reinforcement check.

Rules:

- 1–3 questions per LO
- Every question must have 4 **options**

---

## **4.7 Question Bank.md**

Purpose: Exhaustive question set for the LO.

Can include:

- MCQs
- MSQa
- Short-answer
- Long-answer
- Implementation tasks
- Application
- Solutions live in Editorials.md.

---

# **5. Writing Standards**

All files must:

- Use clear, simple language
- Maintain consistent headings (#, ##, ###)
- Use diagrams/animations/GIFs via S3
- Include real-world examples
- Maintain clean formatting

---

# **6. How LOs Combine to Generate a Lecture or Assignment**

## **Lecture Compilation**

Platform takes input LO codes (e.g., LO–1.1.1, LO–1.1.3) and auto-fetches:

- Pre Read.md
- Lecture Notes.md
- Lecture Script.md

These merge into a complete lecture.

---

## **Assignment Compilation**

The platform fetches relevant LO question banks.

The assignment creator selects questions based on the allotted duration.

Assignments must maintain the following **question distribution**:

- **Knowledge: 30%**
- **Implementation: 40%**
- **Application: 30%**

This applies to every assignment, regardless of LO count.