# Prompt Chaining with Critique and Personas

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>Your AI Toolkit: What to Use When</b><br/><i>&#40;Tool Choice, Few-Shot&#41;</i><br/>You matched work tasks to AI tools, compared one task across tools, and learned to check an answer instead of trusting it."])
  end
  CS{{Current Session<br/><b>Prompt Chaining with Critique and Personas</b><br/><i>Turn one-line requests into complete, reusable prompts that produce work you can actually send</i><br/>Four Elements &middot; Personas &middot; Self-Critique &middot; Chaining &middot; Templates}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>The Prompting Toolkit</b><br/>Every later session, from documents to spreadsheets to automations, relies on the habits you build here: a complete prompt, a persona, a critique step, and a chain."])
    RV(["Real-Life Value<br/><b>Fewer Rewrites, Faster Drafts</b><br/>A prompt you can reuse each week turns a 30-minute email, research note, or plan into a five-minute draft that you then review and send."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>AI for Documents and Research</b><br/><i>&#40;Grounding, Fact-Checking&#41;</i><br/>Applies your prompting skills to uploaded documents, where the AI must answer only from what is on the page."])
    F2(["Upcoming Session<br/><b>Where LLMs Work and Fail</b><br/><i>&#40;Reliability, Fluent Errors&#41;</i><br/>Explains why polished AI text can still be wrong and which tasks are safe to hand over."])
    F3(["Upcoming Module<br/><b>Module 3: AI for Creation and Automation</b><br/><i>&#40;Images, Workflows&#41;</i><br/>Moves from text to images, slide decks, short video, and no-code automations."])
  end
  P1 ==>|&nbsp;Better Asking&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Add Documents&nbsp;| F1
  F1 ==>|&nbsp;Know the Limits&nbsp;| F2
  F2 ==>|&nbsp;Create More&nbsp;| F3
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

- Why a one-line request gets a generic answer, and the four elements (task, context, format, constraints) that fix it
- How giving the AI a role changes its vocabulary and depth, and what a role cannot do
- How to make the AI check and rewrite its own draft against a standard you set
- How to split a big job into a chain of small prompts, passing one answer into the next
- How to turn a prompt that worked once into a reusable template with named blanks

---

## Detailed Explanation

### A full prompt: task, context, format, and constraints

Imagine briefing a new colleague on their first day. "Write to the supplier" would get you a bland note. "Write to the supplier, who has been reliable for two years, about order #4471 that is five days late, in under 120 words, politely but firmly" gets you something usable. The AI is that new colleague: capable, but knowing nothing about your situation unless you say it.

A **full prompt** has four elements:

```
TASK         what you want done                    "Write an email asking for a new delivery date"
CONTEXT      facts the AI cannot guess             "Order #4471, due 12 March, almonds, needed by 20 March"
FORMAT       the shape of the answer               "Subject line + 3 short paragraphs, under 120 words"
CONSTRAINTS  rules and limits                      "Polite but firm. Do not threaten to cancel. Do not invent dates."
```

A weak prompt and a full prompt side by side:

```
Weak:   Write an email about the delayed shipment.

Full:   Task: Write an email to a supplier asking for a new delivery date for a late order.
        Context: I am a purchasing coordinator at Brightwave Foods, a snack maker. Order #4471
        (2,000 kg of roasted almonds) was due on 12 March and has not arrived. The supplier has
        been reliable for two years. Our packaging line needs the almonds by 20 March.
        Format: A subject line plus a body of no more than 120 words, in three short paragraphs.
        Constraints: Polite but firm. Do not threaten to cancel. Do not invent facts or dates.
        End by asking for a confirmed date by end of Friday.
```

The weak prompt forces the AI to guess the company, the supplier, the tone, and the length. Every guess is a chance to be wrong. The full prompt leaves little to guess.

> **Key mental model:** The AI fills every gap you leave with its most likely guess. Context removes guesses about facts, format removes guesses about shape, and constraints remove guesses about what is off limits.

---

### Role-based prompting: choosing who the AI sounds like

The same question gets a different answer depending on who is "speaking". **Role prompting** (also called giving a persona) means starting with a line such as "Act as a patient onboarding buddy" or "Act as a contract lawyer", which shifts the answer's tone, vocabulary, and depth.

Take the question "Explain what a service level agreement (SLA) is."

```
Persona                          What you can expect
"A friendly buddy explaining     Everyday words, a simple example (a pizza delivered
 to a new intern"                in 30 minutes or free), short and warm

"A contract lawyer briefing      Terms such as uptime, remedies, and penalties, clauses to
 a procurement manager"          watch, more formal and more detailed

"A sceptical CFO"                Cost of missing the targets, who pays, what the numbers
                                 should be
```

A role also helps you set the audience at the same time, for example "explain to a customer who is annoyed" versus "explain to the board".

> **Common misconception:** A persona changes the style, not the truth. Asking the AI to "act as a doctor" or "act as a lawyer" does not make its facts more reliable or give it a licence. Treat the output as a draft written in that voice, and check the facts yourself.

---

### Self-critique: making the AI check and rewrite its own draft

A first draft is rarely the best one, from a person or from an AI. The **self-critique pattern** asks the AI to review its own answer against a standard you provide and then produce a revised version. The key word is standard. "Make it better" is vague; a checklist is checkable.

```
Step 1   Get a draft
Step 2   "Check your draft against this standard: (1) decision needed is in the first sentence,
          (2) under 100 words, (3) no jargon, (4) names an owner and a deadline.
          Mark each point pass or fail with one reason."
Step 3   "Now rewrite the draft so that every point passes."
```

Consider this draft: "Hi team, hope you're well. Just wanted to circle back on the vendor onboarding workstream. We've been leveraging cross-functional synergies to align on the KPIs. Let me know your thoughts when you get a chance." Against the standard above it fails three of four points (decision not first, jargon present, no owner or deadline) and passes only the length check. A good critique says so and a good revision fixes it.

> **Habit worth building:** Write the standard yourself, in a few numbered points. If you do not give one, the AI invents its own, and it may happily tell you that its work is excellent. You still read the revised version; the critique is a helper, not a referee.

---

### Prompt chaining: one answer feeds the next prompt

Large jobs go wrong when crammed into one prompt. **Prompt chaining** splits a job into small steps, where each prompt's output becomes part of the next prompt's input. Each step has a narrow scope, and you check the result between steps.

Plan a one-day offsite for 12 people as a chain:

```
Prompt 1 (research)    "List 5 types of venue for a 12-person one-day offsite in Pune
                        with a budget of Rs 60,000. Give one pro and one con for each."
              |
              |   you read it, delete what is not realistic, copy the answer
              v
Prompt 2 (planning)    "Here are the options: [paste]. Score each against: within budget,
                        easy to reach by public transport, a quiet room for a 3-hour
                        workshop. Recommend the top two."
              |
              v
Prompt 3 (email)       "Using the top option: [paste]. Write an invitation email to the
                        team, under 100 words, with the date as 'to be confirmed'."
```

The chain can even cross tools: you can carry the output of one chat into a different tool, such as from ChatGPT into Claude, because you are the one pasting it. The second tool knows only what you paste, so include everything it needs.

> **Watch out:** An error in step 1 flows into every later step. Check the output between steps, especially names, numbers, and claims, before you pass it on.

---

### Building a reusable prompt template

Once a prompt works, do not retype it each time. A **prompt template** is a saved prompt with **placeholders** (named blanks in curly braces) for the parts that change. Here is one for a weekly update:

```
You are {{ROLE}}.
Task: Write a {{DOCUMENT_TYPE}} to {{AUDIENCE}} about {{TOPIC}}.
Context: {{BACKGROUND_FACTS}}
Format: {{FORMAT}}
Constraints: {{CONSTRAINTS}}. Do not invent facts that are not in the context.
Before answering, check your draft against the constraints, fix anything that fails,
and show only the final version.
```

To use it, copy it, replace each placeholder with your inputs, and paste it into any of the free tools. Everything that never changes (structure, the "do not invent" rule, the critique step) stays fixed. Everything that does change is a named blank, so nothing gets forgotten. Good names help: {{CUSTOMER_NAME}} is clearer than {{X}}.

This template works for emails, research notes, and plans alike, which is why it is worth saving in a notes app or document.

> **Forward connection:** Next session you will add a grounding line to this template so that the AI answers only from a document you upload.

---

### Bringing it together: one workflow for everyday work

```
1. Fill a template: task, context, format, constraints (and a role if tone matters)
2. Run it and read the draft
3. Ask the AI to critique the draft against your standard, then revise
4. If the job is big, split it into a chain and check between steps
5. Review the final result yourself before it leaves your desk
6. Save the version that worked as a template
```

Worked scenarios: an email (supplier delay), a piece of research (venue options), and a plan (offsite choice) all use the same toolkit, only the blanks differ.

> **Key mental model:** You are the editor. The prompt tools make the first draft better, but the final check and the decision to send are yours.

---

## Practice Exercises

**1. Pattern Recognition — Which element is missing?**

Name the missing element (task, context, format, or constraints) in each prompt.

- A. "I run a small bakery with 3 staff. Our flour supplier raised prices 8%. Help."
- B. "Write a thank-you note to a client, polite, under 60 words, no emojis." (the client's situation is never described)
- C. "Summarise the attached meeting notes for the sales team. Be brief." (what does the reader need, and how brief?)

---

**2. Spot The Error — The vague critique**

A user pastes a draft and writes, "Check and improve this." The AI replies, "The draft is already excellent; I made minor tweaks." The user is unsatisfied. What is wrong with the prompt, and rewrite it so that the critique is checkable.

---

**3. Real-Life Application — A three-step chain for your job**

Pick a real task from your work: an email you must write, something you must research, or a plan you must make. Break it into a chain of three prompts, writing one line for each. For each step, say what you will check before moving on.

---

**4. Concept Detective — Same question, different answers**

You ask the AI "Should we offer a 10% discount to a customer who is threatening to leave?" once with the role "Act as a cautious finance director" and once with "Act as a customer success manager who values loyalty". The answers differ. Explain why, and what this tells you about how much to trust either answer.

---

**5. Planning Ahead — Your first template**

Choose a task you repeat every week. Write the template with at least five named placeholders, then fill it in for two different situations (for example, two different customers or two different weeks). What stayed fixed, and what changed?
