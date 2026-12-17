# Instructor Reference: Session 3.2 — AI for Writing and Meeting Communication

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Conceptual with no-code hands-on | Tools: ChatGPT (Free plan), Claude (Free plan), Gemini (Free plan), Notion (Free plan with Notion AI trial), supplied `meeting_transcript.txt` and `practice_drafts.txt` | Prior: AI for Spreadsheets and Data | Next: Applied Mini-Project: A Day's Work With AI | Visual load: Low to Medium | Room: virtual (screen share)

**Goal:** Teach learners to use free AI tools to draft ask-first emails, decision-owner-next-step meeting notes and progress-blocker-help status updates, rewrite dense text for non-specialists in their own voice, and turn notes into an action list in Notion with Notion AI.

**Student profile:** Non-technical working professionals who write emails, minutes and updates every day, who have just practised checking AI numbers and now need to check AI words.

**Key outcome:** By the end, every learner has an ask-first email, a set of meeting notes with decisions, owners and next steps, a status update, a plain-language rewrite of a technical finding, and an action list on a Notion page (or a chat-tool fallback), each checked against its source.

| Block | Minutes |
|---|---|
| Segment 1 — The email that states its ask in the first line | 18 |
| Segment 2 — Meeting notes: decisions, owners and next steps | 18 |
| Break 1 | 5 |
| Segment 3 — The status update: progress, blockers and help needed | 18 |
| Segment 4 — Rewriting dense text for a non-specialist, in your own voice | 18 |
| Break 2 | 5 |
| Segment 5 — Meeting notes to an action list with Notion AI | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup (before class):** Give learners two supplied files from this folder. `meeting_transcript.txt` is a rough transcript of an invented launch meeting at an invented company (Brightleaf Foods) with chit-chat, a price confirmation, a launch date decision, three owned actions, an undecided budget item and one task nobody owns ("somebody should tell the retail partners"). `practice_drafts.txt` holds DRAFT A, a rambling email about a label reprint, and DRAFT B, a technical A/B-test finding. All content is invented; remind learners not to paste confidential work material into free tools. Learners need a free Notion account and should check on the day whether Notion AI is available on their account under the trial. Menu names in Notion can change; the fallback is to run the same prompt in a chat tool and paste the result into a Notion checklist. Learners use whichever free chat tool they prefer; encourage a mix of ChatGPT, Claude and Gemini across the room.

---

## SEGMENT 1 — The Email That States Its Ask in the First Line `(18 min)`

> Instructor note: 3.1 taught check before use for numbers. Name it; today the same habit applies to words.

**Hook-in** `(30 sec)`

"Last session we caught a total that was Rs 40,000 out. Words can be wrong in the same quiet way. Today we write with AI, and we begin with the email people dread: the long one that never says what it wants."

**Concept** `(4 min)`

Analogy: A letter pushed under your door. If the first thing you see is "Please approve this by Thursday", you act. If it opens with three paragraphs of background, it goes in the pile and you forget it.

**An ask-first email states what you need and by when in the first line, with the supporting detail below it.**

Why it matters: Busy readers decide in the first line whether to act, so an email that buries its ask is the one that gets ignored.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TB
    A["Subject: ask and deadline"] --> B["Line 1: what I need, by when"]
    B --> C["Reason in 2 to 3 short lines"]
    C --> D["Option I am not recommending"]
    D --> E["What happens with no answer"]
```

> **Say while pointing:** "Read top to bottom: the ask sits at the very top, and everything below only supports it."

**Implementation / Demonstration** `(8 min)`

Open DRAFT A from `practice_drafts.txt` on screen and read two lines aloud. Ask the room: "What does Meena need to do? Where in the draft does it say so?" It is buried at the end ("they need an answer by Thursday at noon") and the actual request is never stated.

In ChatGPT, Claude or Gemini, paste this, with DRAFT A under it:

```
Below is a rambling draft. Rewrite it as a short email to Meena, who approves budgets. The first line must state exactly what I need from her and by when. Then give the reason in three short lines, and name the alternative I rejected and why. Do not add any facts that are not in my draft. Keep the tone polite and direct.

[paste DRAFT A]
```

Expected:
```
What good looks like (wording varies by tool):
- Subject line or first line asks for approval of a Rs 40,000 label reprint by Thursday 5 November, noon.
- Three or so short lines: the printer misprinted about 5,000 boxes (250 g instead of 500 g), the file we sent carried the old weight, and a rush reprint costs Rs 40,000.
- The alternative: stickers over the wrong line at about Rs 12,000, rejected because it looks cheap on a premium product.
- A closing line: without an answer by Thursday noon the launch moves again.
Red flags to check: any new number, any promise or apology you did not write, any change to Rs 40,000 or Rs 12,000.
```

Show one learner's result alongside another tool's. Point at the first line in each: "Same draft, two tools. Is the ask in line one? That is the test."

**Key point**

**Tell the AI who the reader is, what you need and by when, and forbid new facts; then check line one.**

**Room check** `(30 sec)`

> **Ask:** "An AI email opens 'I hope this finds you well. I wanted to share some background.' Does it pass the test?"
>
> **Answer:** No. The ask and deadline are not in the first line; send it back with the instruction to state the ask first.

**Student try** `(3 min)`

Write your own prompt for an email you really need to send this week (use an invented version if it is confidential). Say who the reader is, the ask, the deadline and "do not add facts". Run it and read line one.

Success: The first line of the result states the ask and the deadline, and you can point to every fact in your own draft.

---

## SEGMENT 2 — Meeting Notes: Decisions, Owners and Next Steps `(18 min)`

**Hook-in** `(30 sec)`

"Our email asked for money for a launch. That launch was decided in a meeting last Monday, in a conversation full of chit-chat. Let us see who agreed to do what."

**Concept** `(4 min)`

Analogy: A referee's match report. It does not retell every pass; it records the goals, who scored and what happens next. Meeting notes are the same: results, people and next moves.

**Good meeting notes record, for every item, the decision taken, its owner and the next step with a date.**

Why it matters: Without owners and dates, a meeting turns into a pleasant chat that changes nothing, and people leave with different memories of what was agreed.

**Implementation / Demonstration** `(8 min)`

Share `meeting_transcript.txt`. First skim it with the room and ask them to spot two things that are not decisions (chit-chat about a match, the price confirmation that is only a reconfirmation).

Paste into the chat tool:

```
Here are rough notes from a meeting. Write meeting notes with three sections: Decisions, Actions, and Open questions. For each action give the owner and the due date exactly as stated. If an action has no named owner or no date, write NO OWNER or NO DATE instead of guessing. Do not include chit-chat. Do not list anything as a decision unless the group clearly agreed it.

[paste meeting_transcript.txt]
```

Expected:
```
What good looks like (formatting varies):
Decisions
- Launch moves from 11 Nov to 18 Nov (packaging delay).
- Price stays at Rs 249 for the 500 g pack (reconfirmed, no change).
Actions
- Dev Malhotra: confirm courier rates, by Wed 4 Nov.
- Priya Nair: approve reprinted label samples, by Fri 6 Nov.
- Sana Iqbal: update website banner and launch post to 18 Nov, by Mon 9 Nov.
- Sana Iqbal: send influencer plan to Marcus, tomorrow (Tue 3 Nov).
- Tell retail partners about the new date: NO OWNER, NO DATE.
Open questions
- Influencer budget: Sana asks Rs 60,000; Marcus suggests about Rs 40,000; revisit on 9 Nov. Marcus to bring numbers.
Chit-chat about the match should not appear.
```

Say: "Check three things: did it invent an owner for the retail partners? Did it list the influencer budget as a decision? Did it keep dates exactly as spoken? 'Next Monday' in the room became Mon 9 Nov because the meeting was on Monday 2 Nov; confirm that the tool worked that out right, or write the date yourself."

**Key point**

**Make the AI write NO OWNER where nobody was named, so gaps in the meeting show up instead of being papered over.**

**Room check** `(30 sec)`

> **Ask:** "The notes say 'Action: tell retail partners. Owner: Dev.' Nobody said Dev would. What happened?"
>
> **Answer:** The AI invented an owner. Fix the prompt with the NO OWNER rule, and ask Anita who takes the task.

**Student try** `(3 min)`

Run the prompt on the transcript. Count the actions and mark any with NO OWNER.

Success: Four actions have named owners and dates, the retail partners task is flagged NO OWNER, and the influencer budget appears under Open questions, not Decisions.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: Anita has to tell her director where all this stands, in about eighty words."

---

## SEGMENT 3 — The Status Update: Progress, Blockers and Help Needed `(18 min)`

**Hook-in** `(30 sec)`

"Anita has the meeting notes. Meena wants a status update, and she will read it on her phone between two meetings. What does she need to see?"

**Concept** `(4 min)`

Analogy: A pilot's call to the tower: where I am, what is in my way, what I need from you. Nothing else. A status update is the same three-part message.

**A status update states progress, blockers and the help needed, in that order, so the reader can act without asking a follow-up.**

Why it matters: "Things are going fine, let me know if you need anything" tells the reader nothing, while a specific help request gets answered.

**Implementation / Demonstration** `(8 min)`

Show raw bullets on screen (Anita's own notes):

```
- launch moved 11 Nov to 18 Nov, decided Mon 2 Nov
- courier changed their rate, Dev confirming by Wed 4 Nov
- reprinted label samples waiting for Priya to approve, by Fri 6 Nov
- influencer budget undecided: Sana wants Rs 60,000, Marcus thinks about Rs 40,000, revisit Mon 9 Nov
- need Meena to approve Rs 40,000 label reprint by Thu 5 Nov noon or the launch slips again
```

Prompt:

```
Turn these notes into a status update for my director, Meena. Use exactly three headings: Progress, Blockers, Help needed. Keep it under 80 words. Use only the facts in my notes and do not add any dates or numbers. Under Help needed, state one specific request with a deadline.

[paste bullets]
```

Expected:
```
What good looks like (wording varies):
Progress: Launch date moved from 11 Nov to 18 Nov. Courier rate being re-confirmed (Dev, by Wed 4 Nov). Reprinted label samples go to Priya for approval by Fri 6 Nov.
Blockers: Influencer budget undecided (Rs 60,000 requested vs about Rs 40,000 suggested), to be revisited on Mon 9 Nov. Label reprint needs a decision.
Help needed: Please approve the Rs 40,000 label reprint by Thu 5 Nov, noon, to hold the 18 Nov launch.
Under 80 words; no new figures.
```

Ask the room to compare against the weak version "Launch is moving along, a few things to sort out, please let me know if you can help." What can Meena do with it?

**Key point**

**Close every status update with a specific ask and a deadline, or say plainly that no help is needed.**

**Room check** `(30 sec)`

> **Ask:** "Which of the three headings did the weak update leave out entirely?"
>
> **Answer:** Help needed: it did not name a request, a person or a deadline.

**Student try** `(3 min)`

Write three raw bullets about your own work this week (invented if needed) and run the same prompt.

Success: A result under 80 words with the three headings, a specific ask and a deadline, and no facts that were not in your bullets.

---

## SEGMENT 4 — Rewriting Dense Text for a Non-Specialist, in Your Own Voice `(18 min)`

**Hook-in** `(30 sec)`

"Meena's reply: 'Great, but the analytics team sent me this finding and I cannot tell what to do with it.' Let us turn it into something she can act on."

**Concept** `(4 min)`

Analogy: A doctor reading out a lab report to a patient. The doctor does not say "the creatinine level is outside the reference interval" and leave; they say what it means and what to do next. Translating without losing the facts is the whole job.

**Rewriting for a non-specialist keeps the facts and conclusion, replaces jargon with plain words, and puts what it means and what to do first.**

Why it matters: A finding nobody understands changes no decision, and a rewrite that exaggerates the finding is worse than no rewrite.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Dense finding"] --> B["AI rewrite: plain words, meaning first"]
    B --> C["You: keep numbers and caveats, add your voice"]
    C --> D["Clear and honest message"]
```

> **Say while pointing:** "The AI does the middle step quickly; the last box, which is you, is where the facts and your voice come back in."

**Implementation / Demonstration** `(8 min)`

Show DRAFT B from `practice_drafts.txt` and ask learners to read it silently for ten seconds. Then:

```
Rewrite the text below for a sales manager with no statistics background. Start with what it means and what I recommend. Use short sentences and no jargon. Keep every number exactly as written, and keep the caveat that the result is not conclusive. Match the tone of this sample of my own writing: "Quick update from me - here is where we landed, and here is what I need."

[paste DRAFT B]
```

Expected:
```
What good looks like (wording varies):
- Opens with the meaning: the new checkout page looks slightly better, but the gap is small enough that it could be chance, so we cannot say yet that it works.
- Keeps the numbers: 3.4% for the current page, 3.9% for the new one, 2,000 visits each, 14 days.
- A recommendation such as running the test longer or treating it as a toss-up, labelled as a suggestion.
- Short sentences, no "p-value", "null hypothesis" or "confidence interval" without a plain explanation.
Red flags: "the new page increased conversions", "proved", or any new number.
```

Then do the own-voice pass. Read the result aloud on screen. Delete or change two phrases that you would never say (for example stock openers like "I am pleased to inform you"). Say: "Your voice is not a style setting; it is you editing the last ten percent."

Also show the contrast with a no-voice prompt on a second tool, to show how generic AI text sounds.

**Key point**

**Plain language must keep the numbers and the caveat; if the rewrite sounds more certain than the original, it is wrong.**

**Room check** `(30 sec)`

> **Ask:** "The rewrite says 'the new page boosted conversions'. The original said 'not statistically distinguishable from noise'. Keep or fix?"
>
> **Answer:** Fix: the rewrite claims more than the evidence supports; restore the caveat.

**Student try** `(3 min)`

Run the rewrite prompt on DRAFT B (or a technical paragraph from your own work). Edit two phrases into your own voice.

Success: A version that starts with the meaning, keeps 3.4% and 3.9%, states that it is not conclusive, and contains at least two edits that sound like you.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the same meeting notes, as a checklist in Notion that the whole team can tick off."

---

## SEGMENT 5 — Meeting Notes to an Action List with Notion AI `(18 min)`

**Hook-in** `(30 sec)`

"The notes from Segment 2 live in a chat window, and chat windows get closed. Teams work from shared pages. Let us put the actions where people will see them."

**Concept** `(4 min)`

Analogy: A whiteboard in the office corridor with names and tick boxes. Everybody passes it; nobody has to open an email. A Notion page with a checklist does the same.

**Notion AI is an assistant built into Notion pages that can pull action items out of the text on a page, and you still verify each item against the notes.**

Why it matters: Actions that live on a shared page are visible, assignable and tickable, which is how notes lead to follow-through.

**Implementation / Demonstration** `(8 min)`

Note: availability of Notion AI depends on the free trial on each account, and menu names change. Show your own screen and tell learners to look for the AI or "Ask AI" option.

1. Create a new Notion page titled "Launch sync, 2 Nov". Paste the cleaned meeting notes (or the raw transcript).
2. Select the text and open the AI option. If it offers action items, use it; otherwise give a prompt:

```
List the action items from this page as a checklist. For each, write the owner and due date exactly as they appear in the notes. If either is missing, write NO OWNER or NO DATE. Do not add anything that is not on the page.
```

3. Review each line against the notes. Fix any wrong owner or date by hand.
4. Optionally, ask for a one-line summary of the decisions at the top of the page.

Expected:
```
A checklist on the page, with checkboxes, roughly one line per action:
[ ] Dev Malhotra: confirm courier rates, by Wed 4 Nov
[ ] Priya Nair: approve reprinted label samples, by Fri 6 Nov
[ ] Sana Iqbal: update banner and launch post to 18 Nov, by Mon 9 Nov
[ ] Sana Iqbal: send influencer plan to Marcus, Tue 3 Nov
[ ] Tell retail partners: NO OWNER, NO DATE
Exact layout and wording vary. If Notion AI is not available, the same prompt in a chat tool produces this text; paste it into the page and type "[]" at the start of a line to make a to-do.
```

Say: "Same discipline as before. The tool formats; you verify. The retail partners line is the one a human must close today. Ask in the room who will take it, and put that name on the page."

**Key point**

**An action list is only done when every line has an owner and a date a human has checked.**

**Room check** `(30 sec)`

> **Ask:** "Notion AI lists 'Tell retail partners, Owner: Priya.' The transcript never named an owner. What do you do?"
>
> **Answer:** Treat it as invented: change it to NO OWNER, and ask the meeting chair who owns it.

**Student try** `(3 min)`

Create the page, produce the checklist, and check every line against the transcript.

Success: A checklist with five lines, the retail partners item flagged NO OWNER (or given a real owner agreed with the group), and the dates matching the transcript.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Sending the first draft

**Wrong:**
Copying the AI draft into your email and pressing send.

**Right:**
Reading it against your source and changing anything that does not sound like you.

**Why it matters:** The reader sees your name, not the tool's.

### Mistake 2: Burying the ask

**Wrong:**
"I hope you are well. As you know, there has been a delay with the labels..."

**Right:**
"Please approve a Rs 40,000 label reprint by Thursday noon."

**Why it matters:** The first line decides whether the email is acted on.

### Mistake 3: Letting the AI assign owners and dates

**Wrong:**
Accepting "Owner: Ravi" when nobody named Ravi.

**Right:**
Writing NO OWNER and asking the group.

**Why it matters:** A made-up owner gives false comfort and nothing gets done.

### Mistake 4: Simplifying away the caveat

**Wrong:**
"The new page increased conversions."

**Right:**
"The new page looks slightly better, but it may be chance; we cannot say yet."

**Why it matters:** A plainer message must not claim more than the evidence does.

### Mistake 5: Pasting confidential material into a free tool

**Wrong:**
Pasting a client's contract or personal data into a free chat tool to save time.

**Right:**
Using invented or cleaned-up material for practice, and checking your organisation's rules before using real data (a later session covers using AI safely at work).

**Why it matters:** You may not be allowed to share that data with a third-party tool.

**Live room check:**

> **Ask:** "A status update ends with 'Let me know if you need anything.' What is missing?"
>
> **Answer:** A specific help request with a deadline, or the plain statement that no help is needed.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Write an email that states the ask in the first line and the supporting detail below | Name the reader, ask and deadline, forbid new facts, then check line one. |
| Write meeting notes recording each decision taken, its owner and the next step | Use Decisions, Actions and Open questions; write NO OWNER or NO DATE rather than guessing. |
| Write a status update stating progress, blockers and the help needed | Three headings, under 80 words, ending with a specific ask. |
| Rewrite a technical finding in language a non-specialist reader can act on | Meaning first, plain words, same numbers, same caveat, then edit it into your own voice. |
| Turn meeting notes into an action list in a Notion page with Notion AI | Paste the notes, ask for a checklist with owners and dates, and verify each line. |

Quick fire quiz (4 min, cold-call; answers in brackets):

1. Where does the ask go in an email? (The first line)
2. Name the three parts of meeting notes. (Decision, owner, next step)
3. What do you write when nobody was named as owner? (NO OWNER)
4. Is a discussion without agreement a decision? (No, it is an open question)
5. Name the three parts of a status update. (Progress, blockers, help needed)
6. Which part ends with a deadline? (Help needed)
7. What must survive a plain-language rewrite? (The numbers and the caveat)
8. How do you make a draft sound like you? (Give a writing sample and edit by hand)
9. What does Notion AI help you produce from notes? (An action list or checklist)
10. Who checks the AI output before it is sent? (You)

**Path forward:**
Applied Mini-Project: A Day's Work With AI — You can now draft with AI and check what comes back. Next you will combine a document task, a spreadsheet task and a writing task into one workflow, with a validation check after each step, and learn what to do when the AI cannot finish a job.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Outputs vary by tool and run. Judge each result by the checks, not by exact wording.
- If a learner's free tool hits a usage limit, pair them with a neighbour and share a screen.
- Some learners will not have Notion AI on their trial. Use the fallback and keep the same checking discipline.
- Keep reminding the room: invented or non-confidential material only.

### Materials Checklist

- [ ] `meeting_transcript.txt` and `practice_drafts.txt` for every learner
- [ ] Free accounts for at least one chat tool and Notion
- [ ] Notion AI availability checked on the instructor account
- [ ] The raw bullets for the status update ready to paste

### Timing Contingencies

- Running short: In Segment 4 do only the plain-language rewrite and skip the second-tool comparison.
- Running ahead: Ask learners to write a one-line subject line for each of the four outputs, or to ask the tool for a shorter and a friendlier version of the email and compare.

### Answer Key

- S1 Student try: Line one states the ask and deadline; every fact traces to the learner's draft.
- S2 Student try: Four actions with owners and dates; retail partners flagged NO OWNER; influencer budget under Open questions.
- S3 Student try: Under 80 words, three headings, specific ask with deadline.
- S4 Student try: Meaning first; 3.4% and 3.9% kept; states not conclusive; two voice edits.
- S5 Student try: Five-line checklist with the retail partners item flagged.
- Transcript facts: launch moves 11 Nov to 18 Nov; price Rs 249 unchanged; Dev by Wed 4 Nov; Priya by Fri 6 Nov; Sana by Mon 9 Nov; Sana to send influencer plan to Marcus on Tue 3 Nov; influencer budget undecided (Rs 60,000 vs about Rs 40,000), revisit Mon 9 Nov.

### Glossary

- **Ask-first email:** An email whose first line states what you need and by when.
- **Action item:** A task with an owner and a due date.
- **Blocker:** Something slowing or stopping the work.
- **Plain-language rewrite:** A version using familiar words that keeps the facts and caveats.
- **Notion AI:** The AI assistant inside Notion pages.
