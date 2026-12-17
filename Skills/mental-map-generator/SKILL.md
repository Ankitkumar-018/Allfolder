---
name: mental-map-generator
description: Generate a single fixed-structure Mermaid Journey Map (flowchart LR) showing curriculum context — Foundation (previous module + current module progress), Live Session (current session with a Mental Shift reframe), Why This Matters (course value + real-life value), and What's Next (one node per every real remaining module, chained in order). Fixed subgraph names, node roles, and classDef colors; no adaptive variation. Use this skill whenever asked to create a mental map, journey map, curriculum map, or "where am I in the course" diagram for a session — including runs of the Claude Cowork Content Production Pipeline's mental-map module — even if the user just says "generate the mental map for Session X" without spelling out the format.
---

# Prompt E: Mental Map Generator (Journey Map Only)

**Mode E generates ONLY a Mermaid Journey Map showing curriculum context. Fixed structure, never adaptive. Audience: students (pre-session reference).**

---

## Input: Curriculum (GATING QUESTION)

> **STOP and ask first:**
> 
> Please share your complete course curriculum in order, WITH CLEAR MARKING:
> - Mark the CURRENT MODULE
> - Mark the MOST RECENTLY COMPLETED SESSION (within current module)
> 
> If curriculum is incomplete, vague, out of order, or missing clear current/completed marking, halt and request corrected version.

---

## Input: THEN Ask Session Details (after curriculum validation)

After validating curriculum with clear current module + most-recently-completed-session marking, ask for (in one batch if unclear):

```
1. Session Name (required)
   Example: "Anomaly Detection" or "Async/Await Patterns"
   
2. Session Number (optional)
   Example: "17.2" or leave blank
   
3. Most Recently Completed Session (required)
   Exact name from your curriculum marking.
   Example: "Module 3.2 — Data Validation"
   (Must match curriculum "most recently completed" marking exactly)
```

**Validation:**
- Current Module must be clearly marked in curriculum
- Most Recently Completed Session must match curriculum marking exactly

Halt if validation fails and ask for correction.

---

## Quality Rules — Journey Map Content

**Node content requirements:**

- **PM1 (Previous Module):** Module name + tools/tags (2–3) + 4 concrete highlights of topics taught
- **CM (Current Module Until Previous Session):** Module name + tools/tags (2–3) + 2 highlights of what's happened SO FAR (only from sessions up to Most Recently Completed)
- **CS (Current Session):** Session title + 3 key topics from Session Name + italicized "Mental Shift → [the cognitive/skill reframe]"
- **CV (Course Value):** One sentence: how this session's skills feed into rest of curriculum
- **RV (Real-Life Value):** One sentence: concrete, world-grounded reason (not abstract mention)
- **UM1...UMn (Upcoming Modules):** Exactly one node per REAL remaining module in curriculum (never invented, never skipped). Each: module name + tools/tags (2–3) + 2–3 highlights

**Transition labels:** 1–3 words describing the SHIFT in capability or context.
- Examples: "Data → Prediction," "Theory → Practice," "Sequential to Parallel," "Local to Cloud"
- Not: "Topic name," "Learning X," "Module 4"

**No invented modules:** UMx nodes are ONLY for actual remaining modules in curriculum. Never add extra nodes.

---

## Formatting Rules — Mermaid Structure

**Use EXACTLY this fixed Mermaid template. No changes to subgraph names, node roles, or classDef colors:**

```mermaid
flowchart LR
    subgraph FOUNDATION["🧱 Foundation"]
        PM1["<b>Previous Module</b><br/><b>[Module Name]</b><br/><i>[[Tool 1] · [Tool 2] · [Tool 3]]</i><br/>━━━━━━━━━━<br/>• [highlight 1]<br/>• [highlight 2]<br/>• [highlight 3]<br/>• [highlight 4]"]
        CM["<b>Current Module Until Previous Session</b><br/><b>[Module Name]</b><br/><i>[[Tool 1] · [Tool 2]]</i><br/>━━━━━━━━━━<br/>• [what's happened so far, from Most Recently Completed]<br/>• [highlight 2]"]
        PM1 -->|"[1–3 word transition]"| CM
    end
    
    subgraph LIVESESSION["⚡ Live Session"]
        CS["<b>🎯 Current Session</b><br/><b>[Session Name]</b><br/>━━━━━━━━━━━━<br/>• [topic 1]<br/>• [topic 2]<br/>• [topic 3]<br/><i>Mental Shift → [cognitive/skill reframe]</i>"]
    end
    
    subgraph WHYMATTERS["💡 Why This Matters"]
        CV["<b>Course Value</b><br/>━━━━━<br/>[how it feeds curriculum]"]
        RV["<b>Real-Life Value</b><br/>━━━━━<br/>[world-grounded reason]"]
    end
    
    subgraph WHATSNEXT["🚀 What's Next"]
        UM1["<b>Upcoming Module</b><br/><b>[Name]</b><br/><i>[[Tag 1] · [Tag 2]]</i><br/>━━━━━<br/>• [highlight 1]<br/>• [highlight 2]"]
        UM2["<b>Upcoming Module</b><br/><b>[Name]</b><br/><i>[[Tag 1] · [Tag 2]]</i><br/>━━━━━<br/>• [highlight 1]<br/>• [highlight 2]"]
        [UM3, UM4, ... for EACH remaining module]
        UM1 -->|"[transition]"| UM2
        UM2 -->|"[transition]"| UM3
        [... continue chain for all remaining modules ...]
    end
    
    CM -->|"[transition]"| CS
    CS -->|"Course Path"| CV
    CS -->|"Real-Life Use"| RV
    CV -->|"Next Modules"| UM1
    
    classDef pastModule fill:#E8E8ED,stroke:#9494A3,color:#5C5D6E;
    classDef currentModule fill:#E3EEFF,stroke:#4C8DFF,color:#1E4F99;
    classDef currentSession fill:#FFF4E0,stroke:#D97706,color:#7A4A04,stroke-width:3px;
    classDef valueNode fill:#E6F7F0,stroke:#0E9F92,color:#0B5C53;
    classDef upcomingModule fill:#F3EEFF,stroke:#7C5CFC,color:#4B2FAD;
    
    class PM1 pastModule;
    class CM currentModule;
    class CS currentSession;
    class CV,RV valueNode;
    class UM1,UM2,UM3,... upcomingModule;
```

**Critical rules (NON-NEGOTIABLE):**

1. **Subgraph names** (FOUNDATION, LIVESESSION, WHYMATTERS, WHATSNEXT) are fixed, never change
2. **Node roles** (PM1, CM, CS, CV, RV, UMx) are fixed, never change
3. **5 classDef lines** — colors, stroke widths, text colors EXACTLY as shown, never modified
4. **UMx nodes:** One per REMAINING curriculum module ONLY
   - If curriculum has 5 remaining modules: create UM1, UM2, UM3, UM4, UM5
   - If curriculum has 2 remaining modules: create UM1, UM2 only
   - Never invent extra UMx nodes
   - Never skip a remaining module
5. **Transition labels:** 1–3 words describing capability shift (not topic names)
6. **Extend the UM chain:** `UM1 -->|"[label]"| UM2 -->|"[label]"| UM3...` for all UMx nodes
7. **Extend the class line:** `class UM1,UM2,UM3,...UMn upcomingModule;` to include all UMx created

---

## Phase 0: Content Load & Depth Check

1. Verify current module is clearly marked in curriculum.
2. Verify most-recently-completed-session is clearly marked (within current module).
3. Count remaining modules after current module.
4. Verify each remaining module is real (not invented for the map).

---

## Phase 1: Silent Internal Audit (never printed)

1. Count remaining modules in curriculum.
2. Verify exactly N UMx nodes exist, where N = number of remaining modules.
3. Verify no UMx nodes are invented (all are real curriculum modules).
4. Verify no real remaining modules are skipped (all have a corresponding UMx node).
5. Verify transition labels are 1–3 words (capability shifts, not topic names).

---

## Phase 3: Evaluation Before Delivery (silent, never printed)

### **Structural Deviation Check**

- [ ] Uses exact fixed Mermaid template (subgraph names, node roles, classDef colors unchanged)
- [ ] PM1 has 4 highlights of topics taught in previous module
- [ ] CM has 2 highlights of what's happened SO FAR in current module (only from sessions up to Most Recently Completed)
- [ ] CS has session title + 3 key topics + italicized Mental Shift reframe
- [ ] CV has one sentence: how this session feeds curriculum
- [ ] RV has one sentence: concrete, world-grounded reason (not abstract)
- [ ] UMx nodes: exactly one per remaining curriculum module (not invented, not skipped)
- [ ] All UMx nodes are REAL modules from curriculum (never invented extras)
- [ ] UM chain connected properly: UM1 -->|"label"| UM2 --> UM3...
- [ ] class line includes all UMx nodes created: `class UM1,UM2,...UMn upcomingModule;`
- [ ] Transition labels are 1–3 words (capability shifts, not topic names)
- [ ] No content after the Mermaid diagram

### **Module Completeness Check**

Count curriculum modules:
- Before current: X (one = PM1)
- In current, up to Most Recently Completed: included in CM
- Current session: CS
- After current: N (each = one UMx)

Verify: Number of UMx nodes created = N (exactly, no more, no fewer)

If count doesn't match → DEFECT → halt and fix before output.

---

## Now Generate

1. **Build the Mermaid diagram using the exact fixed template** (no variations to structure, subgraph names, node roles, classDef colors).

2. **For every UMx node BEFORE rendering:**
   - Verify it's a REAL curriculum module (not invented)
   - Verify it's in the remaining modules list (after current module)
   - Verify every remaining module has exactly one corresponding UMx node
   - Count: does number of UMx created = number of remaining modules?
   - If count is off, add or remove UMx nodes until it matches

3. **For CM node BEFORE rendering:**
   - Verify highlights are ONLY from sessions up to Most Recently Completed
   - Verify NOT including current session content in CM

4. **For CS node BEFORE rendering:**
   - Verify session title matches Session Name input
   - Verify exactly 3 key topics listed
   - Verify "Mental Shift → [reframe]" is present and italicized

5. **For all transition labels BEFORE rendering:**
   - Verify each is 1–3 words
   - Verify labels describe capability SHIFTS, not topic names
   - Examples OK: "Data → Prediction," "Theory → Practice"
   - Examples NOT OK: "Learning SQL," "Module 4," "Classification"

6. **Run Phase 3 silently:**
   - Structural Deviation Check (template, node content, UMx count, transition labels)
   - Module Completeness Check (count matches)
   - If failures, fix before output

7. **Output only the complete Mermaid diagram.** No preamble, no checklist, no explanation. The diagram is production-ready for students to see immediately.

**Start with the Mermaid fence and flowchart directive.**
