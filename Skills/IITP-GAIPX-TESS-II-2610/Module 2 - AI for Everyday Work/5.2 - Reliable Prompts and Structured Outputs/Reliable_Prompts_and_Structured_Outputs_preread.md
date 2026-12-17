# Reliable Prompts and Structured Outputs

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>LLM API Calls with Keys and Templates</b><br/><i>&#40;API Keys, Prompt Templates&#41;</i><br/>You called a model from Python with a key kept in Secrets, resent chat history, and filled a template with fenced data."])
  end
  CS{{Current Session<br/><b>Reliable Prompts and Structured Outputs</b><br/><i>Get answers that are more accurate on multi-step problems and in a fixed shape that software can read</i><br/>Step-by-Step Prompts &middot; JSON Output &middot; JSON Schema &middot; Output Contracts}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>Predictable Replies for Automation</b><br/>Every automation and assistant in Module 3 passes a model's reply to the next step, and that only works when the reply has a dependable shape."])
    RV(["Real-Life Value<br/><b>From Paragraphs to Rows</b><br/>Turning emails, invoices and tickets into clean fields lets you fill a spreadsheet or CRM without retyping, and a fallback tells you when a human must look."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>AI Images from a Prompt</b><br/><i>&#40;Image Prompts, Licences&#41;</i><br/>Moves from text to pictures and shows how to judge them against a creative brief."])
    F2(["Upcoming Session<br/><b>Slide Decks and Short Video Clips from a Prompt</b><br/><i>&#40;Decks, Video&#41;</i><br/>Uses prompts to draft a deck and a short clip, then checks both against the brief."])
    F3(["Upcoming Module<br/><b>Module 4: AI Across Your Domain</b><br/><i>&#40;Sales, HR, Operations&#41;</i><br/>Applies AI to the day-to-day work of specific business functions, with safe-use habits."])
  end
  P1 ==>|&nbsp;Shape the Reply&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Text to Images&nbsp;| F1
  F1 ==>|&nbsp;Decks and Video&nbsp;| F2
  F2 ==>|&nbsp;Apply to Work&nbsp;| F3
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

- Why asking a model to work "step by step" helps on multi-step problems, and when it is a waste of money
- How to ask for JSON with no friendly chatter around it, and why that still sometimes fails
- What a JSON schema is: a written description of the exact fields a reply must contain
- How to make an API call that is constrained to a schema instead of merely asking nicely
- How to write an output contract with required fields and a fallback, so a bad reply never silently breaks your work

---

## Detailed Explanation

### Why step-by-step prompting improves multi-step answers

A model writes its answer one small piece at a time, and each piece is built on the text before it. If the question needs several stages and the model must announce the final number straight away, it has to do all the stages "in one breath". If it writes the stages out first, each stage becomes text it can build on, like doing long division on paper instead of in your head.

**Chain-of-thought prompting** asks the model to show its intermediate reasoning before the final answer. A typical phrase is "Work through this step by step, then give the final answer on a last line starting with ANSWER:".

```
Question: 48 notebooks bought at Rs 35. 30 sold at Rs 60; the rest sold at 20% off Rs 60. Profit?

Direct:           "984"  (or a confident wrong number, with nothing to inspect)
Step by step:     cost 48 x 35 = 1,680
                  full-price sales 30 x 60 = 1,800
                  discount price 60 x 0.8 = 48; remaining 18 x 48 = 864
                  revenue 2,664; profit 2,664 - 1,680 = 984
                  ANSWER: 984
```

Another benefit is visibility: if the final number is wrong, you can see which step slipped. Note that many current models already reason internally before answering, so you will not always see a difference on easy problems. The principle still matters for what you design.

> **Key mental model:** Writing out the steps gives the model something to build on and gives you something to check.

---

### Choosing chain-of-thought or a direct answer: reasoning steps versus token cost

Step-by-step answers are longer. You pay for tokens (small chunks of text) and wait for them. So choose on purpose:

```
Use step-by-step when:                      Answer directly when:
- the task has 3+ dependent steps           - one lookup or a simple label
  (arithmetic, policy rules, comparisons)   - classification into a short list
- a wrong answer is costly                  - high volume where cost matters
- you want to audit the reasoning           - formatting, rewriting, extraction
```

A quick test is to count the reasoning steps. "Is this ticket about billing or login?" is one step: answer directly. "Given three discounts and a tax rule, what does this customer owe?" is several: show the steps. In code you can compare cost by reading the token counts in the response envelope from last session.

> **Common misconception:** "Always add 'think step by step', it can only help." It also costs more, runs slower, and for one-step tasks adds nothing. A decision, not a habit.

---

### JSON-only prompts: asking for a reply that software can read

When a program reads the reply, a friendly sentence is a problem. **JSON** (JavaScript Object Notation) is a plain-text format for fields and values:

```
{"vendor": "Green Leaf Traders", "amount": 4250.50, "currency": "INR", "due_date": "2026-11-15"}
```

A **JSON-only prompt** asks for exactly that, and nothing else. It lists the fields, gives the allowed values, and says no extra text.

```
Extract the fields from the email between the <email> tags.
Return ONLY a JSON object with keys: vendor (string), amount (number),
currency (string), due_date (YYYY-MM-DD). No explanation, no markdown fences.

<email>
{email_text}
</email>
```

Even then, a model sometimes wraps the JSON in code fences, adds "Here is your JSON:", or invents a field name. Your code must parse the reply (with `json.loads`) and handle the failure when it is not valid.

> **Habit worth building:** Treat a model's JSON the way you would treat a form filled in by a stranger: parse it and check it before you use it.

---

### JSON schema: writing down exactly what a reply must contain

A **JSON schema** is a written description of the shape of the JSON you accept: which fields exist, their types, which are required and which values are allowed.

```
{
  "type": "object",
  "properties": {
    "category": {"type": "string", "enum": ["Billing", "Login", "Bug", "Other"]},
    "urgency":  {"type": "string", "enum": ["low", "medium", "high"]},
    "summary":  {"type": "string"}
  },
  "required": ["category", "urgency", "summary"]
}
```

Read it like a form design: three fields, each with a type; `enum` means "pick one from this list"; `required` means "may not be left blank". A schema removes ambiguity: "urgency" can no longer come back as "URGENT!!!" or "kind of soon".

> **Forward connection:** You will also write this same shape as a small Python class, and the library will turn it into a schema for you.

---

### Schema-constrained calls: enforcing the shape instead of requesting it

A JSON-only prompt is a request. A **schema-constrained call** passes the schema as part of the API settings, so the service is configured to return output that conforms to it. In the Gemini API with the `google-genai` library, this is done in the call's configuration:

```python
config = types.GenerateContentConfig(
    response_mime_type="application/json",
    response_schema=TicketResult,      # a Python class describing the fields
)
response = client.models.generate_content(model=MODEL, contents=prompt, config=config)
```

```
Prompt-only JSON:   "Please return JSON..."   -> usually right, sometimes wrapped or off-shape
Schema-constrained: schema in the settings    -> reply follows the shape (still check the values)
```

Constrained output guarantees the shape of the reply, not the truth of what is in it. A model can return a perfectly shaped `"category": "Billing"` for a ticket that is really a bug. Shape is enforced; correctness still needs checks and sampling by a person.

> **Watch out:** Valid JSON is not the same as a correct answer. Check the shape with the schema and the content with spot checks.

---

### An output contract: required fields and a fallback

An **output contract** is a short agreement, written before you build, stating what a reply must contain and what happens when it does not. It has two halves:

```
Required fields    category, urgency, summary  (names, types, allowed values)
Fallback           if the reply is not valid JSON, or a field is missing or not allowed:
                   1. retry once
                   2. if it still fails, return a safe default and flag it for a person:
                      {"category": "Other", "urgency": "high", "summary": "", "needs_human": true}
```

Why a fallback? A script that handles 500 tickets will meet a bad reply sooner or later. Without a fallback it crashes halfway, or worse, it carries on with a missing value and nobody notices. A good fallback is boring, visible and safe: it never invents data, and it routes the item to a person. Note the default urgency of "high" in the example: when in doubt, make the item more visible, not less.

> **Rule of thumb:** Decide what "failure" looks like before it happens, and make failure loud.

---

### Bringing it together: reliable replies in five choices

```
1. Does the task need several steps?  -> step-by-step, with a clearly marked final line
2. Will software read the reply?       -> ask for JSON only, and parse it
3. Write the schema                    -> fields, types, allowed values, required
4. Put the schema in the call          -> a schema-constrained request
5. Write the contract                  -> required fields plus a fallback, and test it with bad input
```

> **Forward connection:** In Module 3 you will connect model steps to forms, emails and spreadsheets. Those links only hold when each step's output has a contract.

---

## Practice Exercises

**1. Pattern Recognition — Step-by-step or direct?**

For each task, choose step-by-step (chain-of-thought) or direct, and give a one-line reason:

- A. Label a review "positive" or "negative"
- B. Work out the final price after a 12% discount, a Rs 250 coupon and 18% GST
- C. Rewrite a sentence in a friendlier tone
- D. Decide whether an expense claim breaks any of five policy rules
- E. Extract the invoice number from an email

---

**2. Spot The Error — The broken parser**

A script asks: "Return the vendor and amount as JSON." The model replies:

```
Sure! Here is the JSON you asked for:
{"vendor": "Green Leaf Traders", "amount": "4250.50"}
```

The code runs `json.loads(reply)` and crashes. Name at least three things wrong with the prompt or the reply, and rewrite the prompt.

---

**3. Real-Life Application — A schema for your own inbox**

Pick a message type from your work (leave requests, customer complaints, meeting invites). Write a JSON schema in plain words or as a small example with at least four fields, one of them restricted to a fixed list of allowed values, and mark which are required.

---

**4. Concept Detective — Valid but wrong**

A schema-constrained call returns `{"category": "Billing", "urgency": "low", "summary": "App crashes when I open invoices"}` for a ticket where the customer cannot open the invoices page. The JSON is valid and matches the schema perfectly. What does this show about what a schema does and does not guarantee, and what check would you add?

---

**5. Planning Ahead — Write the contract**

You will process 300 supplier emails into a spreadsheet with columns vendor, amount, currency and due date. Write an output contract: required fields, allowed values, and a fallback with three steps. Say what would show a person that an email needs manual review.
