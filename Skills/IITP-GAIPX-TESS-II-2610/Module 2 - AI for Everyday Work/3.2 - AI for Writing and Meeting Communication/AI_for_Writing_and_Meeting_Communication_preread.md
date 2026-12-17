# AI for Writing and Meeting Communication

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>AI for Spreadsheets and Data</b><br/><i>&#40;Formulas, Validation&#41;</i><br/>You let AI draft formulas and summaries, then proved every result against the real data before using it."])
  end
  CS{{Current Session<br/><b>AI for Writing and Meeting Communication</b><br/><i>Turn rough thoughts and messy meetings into clear emails, notes, updates and action lists you are happy to send</i><br/>Ask-First Emails &middot; Meeting Notes &middot; Status Updates &middot; Plain-Language Rewrites}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>Writing Is Half of Every Workflow</b><br/>Almost every later workflow ends in something a person has to read, so clear prompts for writing power the mini-project and the automations in the next module."])
    RV(["Real-Life Value<br/><b>Less Time on Admin, More Clarity</b><br/>Emails that get answered, meeting notes that make owners accountable and updates that a busy manager can read in thirty seconds save hours every week."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>Applied Mini-Project: A Day's Work With AI</b><br/><i>&#40;Workflow, Validation&#41;</i><br/>Chains a document task, a spreadsheet task and a writing task into one checked workflow."])
    F2(["Upcoming Session<br/><b>Python Basics for Working With AI</b><br/><i>&#40;Colab, Variables&#41;</i><br/>Introduces your first lines of Python and how to fix errors with an AI tool."])
    F3(["Upcoming Module<br/><b>Module 3: AI for Creation &amp; Automation</b><br/><i>&#40;Images, Automation&#41;</i><br/>Covers creating images, slides and video from prompts and building first no-code automations."])
  end
  P1 ==>|&nbsp;Words Not Numbers&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Put It Together&nbsp;| F1
  F1 ==>|&nbsp;Add Code&nbsp;| F2
  F2 ==>|&nbsp;Create and Automate&nbsp;| F3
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

---

## What You'll Learn

In this pre-read, you'll discover:

- The one-line test that decides whether an email will get a reply, and how to get an AI tool to write to it
- How to turn a messy meeting into notes that record each decision, its owner and the next step, without letting the AI invent anything
- A three-part shape for a status update that a busy manager reads in thirty seconds
- How to rewrite a dense, technical finding so a non-specialist can act on it, and keep it sounding like you
- How Notion AI can turn meeting notes into an action list on a page you can share

---

## Detailed Explanation

### The email that states its ask in the first line

Think of a letter dropped through a door. If the first thing the reader sees is "Please approve this by Thursday", they know what to do. If the first thing is three paragraphs of background, they put it aside and forget it.

A **bottom-line-up-front email** states the ask, and when it is needed, in the first line, with supporting detail below. A good shape:

```
Subject:  Approval needed by Thu 5 Nov, noon: Rs 40,000 label reprint

Line 1:   The ask and the deadline
Line 2+:  Two or three short lines of the reason
Then:     The option you are not recommending, and its cost
Close:    What happens if there is no answer by the deadline
```

The same idea turns a **rambling draft** into an email you would be happy to send. Paste your rough thoughts into the AI tool and tell it to find the ask, put it first and cut everything the reader does not need. A useful prompt:

```
Below is a rambling draft. Rewrite it as a short email to Meena, who approves budgets. The first line must state exactly what I need from her and by when. Then give the reason in three short lines and the alternative I rejected. Do not add any facts that are not in my draft. Keep the tone polite and direct.

[paste draft]
```

> **Key mental model:** The AI does not know what you want unless you say it. Tell it the reader, the ask and the deadline, and tell it not to add facts. Then check the ask is really in line one.

---

### Meeting notes that capture decisions, owners and next steps

A meeting without notes is a conversation that disappears. Notes are only useful if they record three things for every item:

```
Decision    What was agreed          "Launch moves from 11 Nov to 18 Nov"
Owner       Who is responsible       "Sana Iqbal"
Next step   What happens, by when    "Update website banner by Mon 9 Nov"
```

Raw transcripts and rough typed notes are full of chat, side conversations and half-sentences. An AI tool is good at pulling the structure out, but it has two typical weaknesses. It may **invent an owner or a date** that nobody said, and it may **treat a discussion as a decision**. The prompt should guard against both:

```
Here are rough notes from a meeting. Write meeting notes with three sections: Decisions, Actions, and Open questions. For each action give the owner and the due date exactly as stated. If an action has no named owner or no date, write "NO OWNER" or "NO DATE" instead of guessing. Do not include chit-chat. Do not list anything as a decision unless the group clearly agreed it.

[paste notes]
```

Notice the instruction for missing information. A line like "someone should tell the retail partners" is a gap in the meeting, not a task assigned to anyone. A good set of notes exposes that gap so a person can close it.

> **Common misconception:** "AI notes are neutral." They are only as faithful as your prompt. An unguarded tool fills gaps with plausible names and dates, and the notes then look more certain than the meeting was.

---

### The status update: progress, blockers and the help needed

A manager wants answers to three questions. What got done? What is stuck? What do you need from me? A **status update** is a short message that answers exactly these, in this order.

```
Progress          What moved forward since the last update (facts, numbers)
Blockers          What is slowing or stopping the work, and since when
Help needed       The specific thing you need, from whom, by when
```

A weak update says "Things are going well, a few issues, let me know if you need anything." It gives the reader nothing to act on. A strong one reads:

```
Progress: Packaging samples approved; courier rate confirmed.
Blocker:  Reprinted labels not delivered; printer needs a decision by Thu noon.
Help:     Meena, please approve Rs 40,000 by Thu 12:00 so the launch holds at 18 Nov.
```

To get this from AI, give it your raw bullets and ask for the three headings, a limit on length (for example under 80 words) and the instruction to use only the facts you gave.

> **Habit worth building:** Always end a status update with a specific ask or "No help needed this week." Never leave the reader guessing whether they are meant to do something.

---

### Rewriting dense text so a non-specialist can act on it, in your own voice

Specialists write for each other. A finding such as "p = 0.40, we fail to reject the null hypothesis" is accurate, but a sales manager cannot act on it. **Rewriting for a non-specialist** keeps the facts and changes the language: short sentences, familiar words, the conclusion first, and a clear "what this means for you".

```
Dense:   "The observed uplift is not statistically distinguishable from sampling
          noise at this sample size."

Plain:   "The new page looks slightly better, but the difference is small enough
          that it could be chance. We cannot yet say it works."
```

A second problem is that AI drafts often read like AI: long sentences, stock phrases and an overly polished tone. Rewriting in **your own voice** means giving the tool a sample of how you write and then editing the result yourself.

```
Rewrite the text below for a sales manager with no statistics background. Start with what it means and what I recommend. Use short sentences and no jargon. Keep every number exactly as written. Match the tone of this sample of my own writing: "Quick update from me - here is where we landed, and here is what I need."

[paste text]
```

Then read it aloud. If a sentence does not sound like something you would say, change it. Always check that the numbers and the conclusion survived the rewrite.

> **Watch out:** In simplifying, AI sometimes drops the caveat. If the result is "not conclusive", the plain version must still say so. Plainer language should not mean a stronger claim.

---

### Turning meeting notes into an action list in Notion with Notion AI

**Notion** is a workspace where pages hold text, tables and task lists. **Notion AI** is a built-in assistant that can work on the text of a page, for example by summarising it or pulling out action items. The free plan includes a trial of Notion AI, so what you can do may depend on that trial being available to you. Menu names can change, so look for the AI or "Ask AI" option rather than a fixed path.

```
1. Create a page, paste your meeting notes
2. Select the text, open the AI option, and ask for action items
3. Ask: "List the action items as a checklist with owner and due date.
          Write NO OWNER where none is named."
4. Check each item against the notes, then share the page
```

Whatever the tool produces, the same rules from the first three sections apply: no invented owners, no invented dates, and a person reads the result before anyone else does. If Notion AI is not available on your account, you can do the same job in a chat tool and paste the result into a Notion checklist.

> **Forward connection:** A list of actions on a shared page is a small step toward the automations in Module 3, where tools like this move information between apps without anyone retyping it.

---

### Bringing it together: from rough input to something you would send

```
1. Say who the reader is and what you want from them
2. Give the AI your raw material, and only facts you are happy to share
3. Tell it the shape: ask first / decisions-owners-next steps / progress-blockers-help
4. Tell it what not to do: no invented facts, owners or dates
5. Read the result against your source; fix tone so it sounds like you
6. Send it as yours
```

The AI is fast at structure and first drafts. You provide the facts, the judgement and the final signature. In class you will practise on an invented meeting and two rough drafts. Use only invented or non-confidential material when you practise with free tools.

> **Habit worth building:** Before you hit send, ask two questions of every AI draft. Is every fact in it from my source? Would I say this out loud to this person?

---

## Practice Exercises

**1. Pattern Recognition — Which shape fits?**

Match each message to the best shape: an ask-first email, meeting notes, or a status update.

- A. A message to your manager listing what you finished, what is stuck and what you need
- B. A message to a client that begins "Could you confirm the revised quote by Friday?"
- C. A record of who agreed to do what after a project call
- D. A note to a colleague whose first line is "Please review the attached by Wednesday"

---

**2. Spot The Error — The invented owner**

An AI tool turns a meeting transcript into this line: "Action: Update the pricing page. Owner: Ravi. Due: 15 Nov." In the transcript, someone said "the pricing page needs updating soon" and nobody replied. What is wrong, and how would you fix the prompt so it does not happen again?

---

**3. Real-Life Application — The three-paragraph apology**

You must write to a customer whose order is late. Your rough draft has two paragraphs of apology before it says the new delivery date and what you need from the customer (a new delivery address confirmation). Rewrite the first line so that the ask comes first, and say in one sentence what you would tell the AI to cut.

---

**4. Concept Detective — The clear but wrong summary**

You asked an AI to rewrite a technical finding for a manager. The result is easy to read, but it says "the new design increased sign-ups" while the original said the difference "is not statistically distinguishable from noise". Explain what went wrong and what you would check.

---

**5. Planning Ahead — Your weekly update**

Plan a standing prompt for your weekly status update. Write the prompt you would reuse (include the three parts, a word limit and one "do not" rule), and list two checks you will make before sending the result to your manager. If you want to turn your meeting notes into an action list in Notion, add one line on what you would verify there.
