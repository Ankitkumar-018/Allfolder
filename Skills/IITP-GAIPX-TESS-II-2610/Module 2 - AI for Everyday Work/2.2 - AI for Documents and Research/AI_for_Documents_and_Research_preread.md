# AI for Documents and Research

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>Prompt Chaining with Critique and Personas</b><br/><i>&#40;Full Prompts, Templates&#41;</i><br/>You wrote complete prompts, used personas and self-critique, and chained prompts into reusable templates."])
  end
  CS{{Current Session<br/><b>AI for Documents and Research</b><br/><i>Use a free AI chat tool on your own documents without letting it make things up</i><br/>Summarising &middot; Grounding &middot; Knowledge Cutoff &middot; Fact-Checking &middot; Disclosure}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>Trust Before Speed</b><br/>The grounding and checking habits here carry straight into the spreadsheet, writing, and domain sessions, where every AI output must be verified against a source."])
    RV(["Real-Life Value<br/><b>Read Faster, Cite Safely</b><br/>Policies, contracts, and reports pile up; summarising them quickly and checking the answer against the page saves hours without risking a wrong decision."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>Where LLMs Work and Fail</b><br/><i>&#40;Reliability, Fluent Errors&#41;</i><br/>Explains why a model can write fluent text that is wrong and which tasks suit it."])
    F2(["Upcoming Session<br/><b>AI for Spreadsheets and Data</b><br/><i>&#40;Formulas, CSV Summaries&#41;</i><br/>Applies the same check-everything habit to formulas and data summaries."])
    F3(["Upcoming Module<br/><b>Module 3: AI for Creation and Automation</b><br/><i>&#40;Images, Workflows&#41;</i><br/>Moves from text to images, slide decks, short video, and no-code automations."])
  end
  P1 ==>|&nbsp;Add a Source&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Know the Limits&nbsp;| F1
  F1 ==>|&nbsp;Apply to Data&nbsp;| F2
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

- How to upload a document to a free AI chat tool and get a useful summary in a minute
- The one-line instruction that makes the AI answer only from your document, and admit when the answer is not there
- Why an AI tool can be confidently out of date on recent events
- How to sort every claim in an AI answer into "grounded in the source" or "unsupported", and how to check it
- When you must tell a reader, client, or assessor that you used AI

---

## Detailed Explanation

### Uploading and summarising a document in a free AI chat tool

A 12-page policy or report can take an hour to read. A free AI chat tool can give you the outline in under a minute. In ChatGPT, Claude, or Gemini, you attach the file with the paperclip or plus button in the chat box, then type an instruction. Free plans limit file size and the number of uploads, so very large files may need to be split or pasted as text.

A useful summary prompt says who it is for and what shape you want:

```
I have attached a company travel policy. Summarise it for a new employee in 6 bullet points,
each under 20 words. Then list any rules that have a number or limit in them.
```

A **summary** is a shortened version of a source, and the keyword is source: the summary should only contain what the document says. A summary is a map of the document, not a replacement for it, so anything important gets checked against the original.

> **Habit worth building:** Use invented or non-confidential documents when practising. Free chat tools are public tools, so remember the rule from the toolkit session about what never to paste into them. For real work files, check your employer's rules first.

---

### Grounding: forcing the AI to answer only from the document

Left alone, an AI tool will happily mix what the document says with what it remembers from its general training. If your policy says the hotel limit is Rs 7,000 and the AI recalls that "most companies allow Rs 8,000", you may get the wrong number in a confident voice. **Grounding** means tying the answer to a supplied source. A **grounded prompt** tells the model to answer only from the supplied text and to say so when the answer is not there.

```
Ungrounded:   What is the hotel limit for business travel?
              -> may answer from general knowledge, or a mix

Grounded:     Answer only using the attached document. If the document does not say,
              reply "Not stated in the document". For each answer, quote the sentence
              you used.
              Question: What is the hotel limit for business travel?
```

Three ingredients make a prompt grounded: (1) answer only from the document, (2) a fallback line for missing information, and (3) a quote or section number as proof. Test it with a question you know the document cannot answer, such as "Does the policy cover travel insurance?" A well-grounded reply says "Not stated in the document" rather than inventing a rule.

> **Key mental model:** Grounding turns "tell me what you know" into "tell me what this page says". The quote requirement lets you check the answer in ten seconds.

---

### Knowledge cutoff: why the AI can be out of date

A language model learns from data collected up to a certain point, called its **knowledge cutoff**. It does not automatically know what happened after that. Some chat tools can also search the web, but this depends on the tool and settings, so do not assume it.

A useful analogy: a person who returns from six months at a remote research station. They are intelligent, but they missed every headline since they left, and they may still talk as if old news is current.

```
Questions that are safe from cutoff:     "Explain what a balance sheet is"
Questions at risk from cutoff:           "Who is the current CEO of ...?"
                                         "What is the latest version of ...?"
                                         "What are today's fuel prices / exchange rates?"
                                         "What did the regulator announce this month?"
```

The effect is that the answer may be old, incomplete, or confidently wrong without any warning. The remedies: ask the tool what its knowledge cutoff is (and treat the reply as a rough guide), use a tool with live search for recent facts and check the cited sources, or paste or upload the current source and ground the answer in it, which is the previous section.

> **Common misconception:** "If the AI sounds sure, it must be current." Confidence tells you about the style, not the date of the information. For anything recent, find a dated source.

---

### Fact-checking every claim against the source

Grounding reduces errors; it does not remove them. Before you use an AI summary, check each claim against the document. A simple method is to classify every claim as **grounded** (the source says it) or **unsupported** (the source does not say it, or says something different).

Suppose the AI summarises our travel policy and writes these claims. The real policy says: economy class under six hours; hotel limit Rs 7,000 in metro cities; meal allowance Rs 1,200 per day; claims within 30 days; business class needs VP approval on flights over six hours; the policy says nothing about insurance.

```
Claim                                                     Verdict
"Economy class on flights under six hours"                Grounded
"Hotel limit is Rs 7,000 a night in metro cities"         Grounded
"Meal allowance is Rs 1,500 a day"                        Unsupported (source says Rs 1,200)
"Business class needs only line manager approval"         Unsupported (source says VP approval, over six hours)
"Travel insurance is covered for all trips"               Unsupported (not mentioned in the source)
```

Note that unsupported covers two cases: the source contradicts the claim, or the source never mentions it. How to check quickly: search the document for the key word or number (Ctrl+F or Cmd+F), read the sentence around it, and compare numbers digit by digit. Ask the AI for supporting quotes to speed this up, but still compare each quote with the real page, because a quote can be altered or invented.

> **Watch out:** Numbers, names, dates, and the word "only" or "all" are where summaries slip most often. Check them first.

---

### Disclosing AI assistance

Using AI is normal at work, but in some situations you must say so. **Disclosure** means telling the reader, client, or assessor that AI helped produce the work. As a rule, disclose whenever someone relies on the work believing it is yours alone, or when a rule says to.

```
Usually must disclose                                 Usually not required
Academic or assessed work, when the rules require     Using AI to fix spelling in a private note
A client deliverable where the contract or brief      Brainstorming ideas that you then rewrite
  says AI use must be declared                          and check yourself, where no rule applies
Published research, reports, or articles where
  the publisher or employer requires it
Anything where hiding it would mislead the reader
```

The exact rules depend on your employer, client, institution, or publisher, so find the written rule, and if there is none, ask. A short disclosure line is enough, such as: "This summary was drafted with an AI chat tool and checked against the original policy by [name]." Disclosure does not replace checking: you remain responsible for what you submit.

> **Forward connection:** The check-before-you-use habit from this session returns in the spreadsheet session, where AI-written formulas and summaries must be validated against the real data.

---

### Bringing it together: a safe research workflow

```
1. Upload the document (use non-confidential material or follow your employer's rules)
2. Summarise for a stated reader and length
3. Ask follow-up questions with a grounded prompt: only from the document, quote, "not stated"
4. For anything recent or outside the document, treat the AI as possibly out of date and check a dated source
5. Classify each claim as grounded or unsupported, checking numbers and names against the page
6. Add a disclosure line if a reader, client, or assessor needs it
```

> **Key mental model:** The document is the authority, the AI is the fast reader, and you are the checker who signs your name to the result.

---

## Practice Exercises

**1. Pattern Recognition — Grounded or unsupported?**

The policy states: "Claims must be filed within 30 days. A receipt is required for expenses above Rs 500." Classify each AI claim as grounded or unsupported.

- A. "Claims must be filed within 30 days."
- B. "All expenses need a receipt."
- C. "Receipts are needed above Rs 500."
- D. "Late claims are always paid with a 10% penalty."

---

**2. Spot The Error — The leaky prompt**

A user uploads a contract and asks, "What is the notice period and is it fair compared with industry norms?" The AI answers with a number and a statement about industry norms. What is wrong with how the question was asked, and how should it be rewritten so that every part of the answer can be traced to the document?

---

**3. Real-Life Application — Your own grounded prompt**

Pick a document you could safely upload (a public report, a sample policy, or an invented one). Write the full grounded prompt you would use to ask three questions about it, including the fallback line and the quote requirement.

---

**4. Concept Detective — The out-of-date answer**

You ask a free chat tool, "Who is the current head of our country's central bank?" and it names a person who left the role a year ago. The answer was fluent and confident. Explain why this happened and two ways to avoid being misled.

---

**5. Planning Ahead — Do I need to disclose?**

For each situation, decide whether you would disclose AI assistance and what you would check first: (a) a report for a client whose contract says "all work must be original and AI use declared"; (b) a university-style assessment whose rules allow AI only for grammar checks; (c) an internal brainstorming list you rewrote by hand. Write a short checklist you would follow before submitting work.
