# PR #4: what changes before it merges

**Short version:** 131 of the 243 rows are new and will land; 47 of them need a small fix. 103 rows duplicate an LO the bank already has, or another row in this PR. 9 rows are labs or activities, not LOs. There is one new area, **AIBIZ**. 56 kept rows keep their ID; 75 move to a new area and get a new ID. **No old ID ever gets a new meaning.**

| | Rows |
|---|---|
| Lands as is | **84** |
| Lands after a fix (wording, evidence or verb) | **47** |
| Duplicate of an existing LO | **69** |
| Duplicate of another row in this PR | **33** |
| Not an LO (lab, activity, project write-up) | **9** |
| PY-033: a duplicate, and the number was already in use | **1** |

Plus 2 maths rows parked in PR #1, which land now. That makes **133 new rows** in total.

**Why it matters:** the AI Officer v6 syllabus cites 266 LO IDs, but they cover **218 distinct skills**. Roughly one citation in five repeats a skill the program already teaches.

---

## Three decisions (Aman)

**1 · New area: `AIBIZ`, AI in Business.** This covers everything that changes in a business because of AI:
- AI strategy and maturity
- operating model and roles
- AI economics: cost, ROI, build or buy
- vendors and contracts
- AI business models and the AI industry
- AI inside each business function (finance, marketing, pricing, supply chain, customer support, HR, legal), including the function knowledge that needs

It does **not** cover:
- hands-on tool use (PROMPT, NOCODE)
- technical concepts (LLM, RAG, AGENT and the like)
- responsible AI and regulation (ETHICS)
- analytics framing and metrics (BIZ)

45 rows land here.

**2 · Duplicates are dropped, not retired.** None of these IDs is in the bank yet. Retiring 100+ rows that never went live would bury the bank's real history. The rule that keeps this safe:

> **Kept rows keep their number. Moved rows get a fresh number. The number of any dropped or moved row is burned: never reused.**

If a syllabus misses a remap, the old ID either still means the same thing or no longer exists. Either way the validator flags it, and it never silently points at the wrong skill. Expect gaps in the numbering; that's correct.

**3 · Discrete maths:** counting goes in STAT, functions in MATHML. The three rows parked in PR #1 follow that route:
- binary digits → `MATHML-060`
- truth tables → `MATHML-061`
- PYDS-048 merges into the function row `MATHML-055`

PY-033, PY-034 and PYDS-048 are burned.

---

## The test that would have caught most of this

> **Swap the business noun.** If the learner needs no new knowledge to pass the same evidence line, it's the same LO.

"Validate an AI summary of **customer reviews**" → swap in "**contract**" → same evidence line → same LO. The business function goes in the syllabus row, not the LO.

It does **not** merge rows where the noun *is* the knowledge. Marketing segmentation and supply-chain risk need different knowledge, so they are two LOs. This is why AIBIZ holds separate function rows.

Two more habits to drop:
- **A lighter copy of an existing LO for a breadth course.** Claim the existing L2 row instead. In session 9.2 the syllabus cites LLM-017 *and* two new rows that say the same thing.
- **Writing a lab as an LO.** A lab *assesses* LOs. Map the lab session to the LOs it assesses.

---

## What to do, in this order

1. **Replace the PR's 243 rows with the 133 in `PR4_corrected_rows.csv`.** IDs, areas, also_areas and statements are final. Drop the `was` and `change` columns before committing.
2. **Fix the evidence** on rows whose `change` column says so (table E below).
3. **Widen 10 existing rows in place** (same ID) so they cover the duplicates now pointing at them (table A).
4. **Add `AIBIZ,AI in Business,Cross-cutting`** to `DATA-AI-ML/skill_areas.csv`.
5. **Remap the syllabi with `PR4_id_mapping.csv`:** AI Officer v6, the IITP Analytics / GenAI / AIML 50k syllabi, and IITP-AIML-TA-III. Replace in one pass from the file; don't chain find-and-replace. **PY-033 has two meanings**, so check the `context` column.
6. **Re-run the validator on AI Officer.** Every LO ID must resolve.

## Going forward

- **IDs in an open PR are provisional** until the PR merges.
- **One PR per program.** 243 rows across six programs can't be reviewed properly.
- **Before writing a row, search the bank and your own syllabus.**


---

## A · Existing rows to widen (same ID)

| ID | New wording or evidence change | Absorbs |
|---|---|---|
| BIZ-023 | **Statement:** Compute the annual value of a proposed solution from stated assumptions<br>**Evidence:** the rate may be stated or derived from supplied counts | NOCODE-111, -119, -156 |
| BIZ-024 | **Evidence:** allow a supplied scenario table; mark "the input that moves the output most, or flips the decision" | NOCODE-100, -114 |
| BIZ-033 | **Statement:** Compute the break-even volume at which per-use savings or costs match a one-time cost | NOCODE-112, -140 |
| MLEVAL-010 | **Evidence:** the threshold comparison becomes optional; mark the total error cost from counts and unit costs | NOCODE-154 |
| NOCODE-018 | **Statement:** Configure a pre-built integration, such as email, payment or a published AI assistant, inside a no-code application | NOCODE-149 |
| NOCODE-020 | **Statement:** Diagnose a generated no-code screen or workflow step that does not match the stated requirement | NOCODE-048 |
| NOCODE-026 | **Statement:** Describe the constraints of a no-code or GenAI platform, including quotas, rate limits and lock-in<br>**Evidence:** also mark what happens when the limit is hit | NOCODE-071 |
| NOCODE-027 | **Statement:** Build a working application from a natural-language specification with an AI app builder or coding assistant<br>**Evidence:** also mark the spec naming users, screens, data and rules | NOCODE-060, -148 |
| PROMPT-024 | **Evidence:** two questions, one answered in the text and one not; mark the first tracing to the text and the second declined | NOCODE-056, -124 |
| STORY-015 | **Statement:** Validate every claim or assumption in a written analysis, draft or forecast against its source facts or figures | NOCODE-051, -107, ETHICS-050 |

## B · Already in the bank (69)

| Your row | Use instead | Which says |
|---|---|---|
| BIZ-046 · Write a one-paragraph funding ask for an AI opportunity naming its value, cost and risk | BIZ-025 | Justify a project's business case against the cost of building and running it |
| BIZ-051 · Identify which finance tasks must keep a named human approver before an AI-assisted result is used | ETHICS-025 | Evaluate which automated decisions need a human reviewer, justifying by severity and reversibility |
| BIZ-052 · Describe what an AI-assisted finance report must show so a reviewer can trace each figure to its source | ETHICS-027 | State what must be logged for an automated decision to be auditable |
| BIZ-054 · Describe how a risk score is turned into a decision to approve, review or decline a case | BIZ-032 | Describe how a decision support system turns a model output into an operating decision |
| BIZ-055 · Describe the cost of a missed risk and of a false alarm for one AI risk flag | BIZ-028 | Describe the business consequence of a false positive and a false negative |
| COMM-024 · Rewrite a dense AI-drafted message in your own voice for a non-specialist reader | STORY-009 | Rewrite a technical finding in language a non-specialist reader can act on |
| CV-043 · Explain why starting from a pretrained backbone lets a model learn a new task from few labelled images | CV-023 | Describe what a pretrained vision backbone provides before any task-specific training |
| ETHICS-043 · Compare two EU AI Act risk tiers by the obligations each carries | ETHICS-035 | Classify an AI use case by the risk tier a stated regulation assigns it |
| ETHICS-045 · Evaluate a sample AI system's documentation against a stated high-risk obligation under the EU AI Act | ETHICS-031 | Evaluate a proposed deployment against a stated responsible-AI checklist |
| ETHICS-050 · Evaluate a claim about AI's societal impact against the evidence a stated source provides | STORY-015 | Validate every claim in a written analysis against the underlying figures |
| ETHICS-055 · Evaluate a sample AI system against a governance checklist covering bias, privacy, regulation and model-card completeness | ETHICS-031 | Evaluate a proposed deployment against a stated responsible-AI checklist |
| LLM-035 · Describe how tokens, the context window and temperature shape what an LLM reads and how much its answers vary | LLM-003 + LLM-006 + LLM-011 | Describe how a tokenizer splits text into subword tokens | Explain what a context window limits and what counts against it | Predict how raising temperature changes the variability of an output |
| LLM-036 · Describe what an LLM hallucination is, with one example of a confident false statement | LLM-029 | Explain why a model can produce fluent text that is factually wrong |
| LLM-037 · Explain what an open-source or open-weight AI model is and how it differs from a hosted chatbot | LLM-017 | Compare open-weight and proprietary hosted models on cost, control and deployment |
| LLM-038 · Identify where a company's data goes when sent to a hosted AI service versus a model run in-house | LLM-017 | Compare open-weight and proprietary hosted models on cost, control and deployment |
| MLFOUND-038 · Identify a named company running prediction, segmentation or recommendation in its business | MLFOUND-008 | List common ML task types with a business example of each |
| MLFOUND-042 · Explain reinforcement learning as learning by trial and reward, with one business example | RL-001 | Describe the agent-environment loop of state, action, reward and next state |
| MLFOUND-048 · Predict the next word a language model would choose for an unfinished sentence | LLM-001 | Describe next-token prediction as the mechanism that produces an LLM response |
| MLOPS-043 · Apply a downloaded model file in a local script to predict one new row | MLOPS-004 | Validate that a reloaded model reproduces the predictions of the fitted one |
| NOCODE-031 · Describe what a standard connection protocol like MCP saves you from building yourself for every new tool | MCP-001 | Describe what MCP provides that a bespoke API integration does not |
| NOCODE-033 · Apply a persona instruction to a prompt to set the voice and expertise level of an AI response | PROMPT-008 | Apply role prompting to set the vocabulary and depth of an answer |
| NOCODE-034 · Apply a critique-and-revise pattern by asking an AI tool to check and revise its output against a stated standard | PROMPT-013 | Apply self-correction by asking the model to critique and revise its own output |
| NOCODE-035 · Apply prompt chaining across two separate AI chat tools, passing the first tool's output as the second tool's input | PROMPT-023 | Apply prompt chaining so one prompt's output becomes the next prompt's input |
| NOCODE-036 · Build a reusable prompt template with blanks for the details that change each time you use it | PROMPT-017 | Build a reusable prompt template with named placeholders for the variable inputs |
| NOCODE-037 · Validate an AI-generated document summary against a sample read of the original source text | LLMEVAL-013 | Classify a generated claim as grounded in or unsupported by the provided context |
| NOCODE-038 · Write a prompt that summarises a CSV or spreadsheet export inside a free AI chat tool | PROMPT-028 | Write a prompt that returns a stated summary from a CSV attached in a chat tool |
| NOCODE-039 · Write a prompt that generates a spreadsheet formula from a plain-language description of the calculation | PROMPT-026 | Write a prompt that produces a spreadsheet formula for a stated calculation |
| NOCODE-042 · Write a text-to-image prompt naming the subject, the style and the composition you want | MMODAL-015 | Write a text-to-image prompt specifying subject, style, composition and lighting |
| NOCODE-043 · Identify a common AI image-generation mistake such as garbled text, wrong hand shapes or a wrong object count | MMODAL-022 | Identify common image-generation failure modes such as rendered text, hands and object counts |
| NOCODE-044 · Build a presentation outline and slide-by-slide content from a stated topic and audience using an AI chat tool | COMM-002 | Construct a slide deck carrying one message per slide |
| NOCODE-045 · Describe what makes a mini-agent different from a single AI chat reply | AGENT-001 | Describe what makes a system an agent rather than a single LLM call |
| NOCODE-046 · Compare a fixed automation step with a mini-agent by who decides what happens next | AGENT-005 | Compare a fixed chain with an agent loop by who decides the next step |
| NOCODE-048 · Diagnose a generated workflow step that does not match the stated requirement | NOCODE-020 | Diagnose a generated no-code screen that does not match the stated requirement |
| NOCODE-050 · Construct a prompt with two worked examples so the AI copies the pattern for a new case | PROMPT-004 | Construct a few-shot prompt with worked input-output examples |
| NOCODE-051 · Validate an AI-generated marketing or sales claim against the source product facts before publishing it | STORY-015 | Validate every claim in a written analysis against the underlying figures |
| NOCODE-052 · Explain how an agent uses the result of one action to decide its next action | AGENT-004 | Explain how a tool's result re-enters the prompt on the next iteration |
| NOCODE-054 · State whether consent or a permitted use applies before using an AI tool on employee or customer personal data | ETHICS-017 | State the lawful basis and consent required for a stated use of personal data |
| NOCODE-056 · Build an AI-drafted customer support response from a ticket and the company's stated policy | PROMPT-024 | Write a prompt that instructs the model to answer only from supplied reference text |
| NOCODE-060 · Build a multi-screen application from a natural-language specification using an AI coding assistant, without writing code directly | NOCODE-027 | Build a working application from a natural-language specification in an AI app builder |
| NOCODE-063 · Write a prompt as a short brief stating the goal, the audience, the output format and the limits | PROMPT-002 | Write a zero-shot prompt that states the task, the input and the expected output |
| NOCODE-064 · Apply a self-correction check to an AI-drafted enterprise document, verifying it against a stated constraint before use | PROMPT-013 | Apply self-correction by asking the model to critique and revise its own output |
| NOCODE-071 · Describe what a usage quota or rate limit is and what happens when a GenAI platform hits it | NOCODE-026 | Describe the constraints of a no-code platform, including quotas, rate limits and lock-in |
| NOCODE-074 · Describe how a document the assistant reads can carry hidden instructions that steer its answer | LLMEVAL-024 | Describe prompt injection and jailbreaking as attack classes on an LLM application |
| NOCODE-078 · Explain the risk of letting your agent connect to a tool server you don't control or trust | MCP-010 | Explain the risk of connecting a client to an untrusted MCP server |
| NOCODE-079 · Justify which company systems an agent may access, based on what each access could let it do | MCP-027 | Justify the permissions granted to an MCP server by its tools' side effects |
| NOCODE-100 · Analyze which input driver an AI pricing recommendation is most sensitive to, from a provided scenario table | BIZ-024 | Analyze which assumption a business case is most sensitive to |
| NOCODE-106 · Validate an AI-summarised set of customer reviews against a sample read of the original text | LLMEVAL-013 | Classify a generated claim as grounded in or unsupported by the provided context |
| NOCODE-107 · Evaluate an AI financial forecast against the assumptions it was given before presenting it | STORY-015 | Validate every claim in a written analysis against the underlying figures |
| NOCODE-111 · Compute the estimated business impact of an AI case-study solution from stated volume and cost assumptions | BIZ-023 | Compute the annual value of a proposed analytics solution from stated assumptions |
| NOCODE-112 · Compute the break-even usage volume at which a customised AI solution becomes cheaper than a vendor's per-use pricing | BIZ-033 | Compute the break-even volume at which a proposed solution repays its build cost |
| NOCODE-114 · Justify an AI-quantified business-impact number to a sceptical stakeholder by naming the assumption it rests on | BIZ-024 | Analyze which assumption a business case is most sensitive to |
| NOCODE-115 · Compute how a business-impact estimate changes when one stated assumption changes, for a real marketing or finance workflow | BIZ-016 | Compute the effect on a top-line metric of a stated change in one driver |
| NOCODE-119 · Compute the deflection rate and residual human-handled volume of an AI support-automation case | BIZ-023 | Compute the annual value of a proposed analytics solution from stated assumptions |
| NOCODE-121 · Describe the support cases an AI bot should hand over to a human agent | ETHICS-025 | Evaluate which automated decisions need a human reviewer, justifying by severity and reversibility |
| NOCODE-124 · Build an employee-facing AI assistant response from an HR policy document and a stated employee question | PROMPT-024 | Write a prompt that instructs the model to answer only from supplied reference text |
| NOCODE-125 · Build a structured extraction of key fields from a scanned or photographed contract using an AI tool | MMODAL-007 | Extract structured fields from a document image into JSON |
| NOCODE-127 · Validate an AI-generated contract summary against the original clause wording before relying on it | LLMEVAL-013 | Classify a generated claim as grounded in or unsupported by the provided context |
| NOCODE-130 · Justify which step of a mapped workflow stays human, by its reversibility and its stated fairness risk | ETHICS-025 | Evaluate which automated decisions need a human reviewer, justifying by severity and reversibility |
| NOCODE-138 · Build a map of the machine learning a named company uses, naming what each model predicts, groups or recommends | MLFOUND-008 | List common ML task types with a business example of each |
| NOCODE-140 · Compute the one-time training cost and the per-use cost of a model from supplied figures | BIZ-033 | Compute the break-even volume at which a proposed solution repays its build cost |
| NOCODE-144 · Compare an AI assistant's answer with and without the source document supplied | RAG-001 | Explain why a language model needs retrieval to answer from private or recent documents |
| NOCODE-146 · Trace the steps of an agent run in its execution log, naming the action taken at each step | AGENT-003 | Trace a ReAct loop through its thought, action and observation steps |
| NOCODE-147 · Configure a key or password as a stored secret in a no-code tool instead of writing it into a prompt | NOCODE-004 | Configure an application credential so a workflow node authenticates successfully |
| NOCODE-148 · Write an app specification naming its users, screens, data and rules that an AI app builder can build from | NOCODE-027 | Build a working application from a natural-language specification in an AI app builder |
| NOCODE-149 · Configure an AI-built front end to show a published assistant | NOCODE-018 | Configure a pre-built email or payment integration inside a no-code application |
| NOCODE-154 · Compute the cost of false alarms for a flagged case list from supplied unit costs | MLEVAL-010 | Compute the expected cost of a classifier from a stated per-error cost matrix |
| NOCODE-156 · Compute the monthly saving of an AI support bot from its deflection rate and cost per contact | BIZ-023 | Compute the annual value of a proposed analytics solution from stated assumptions |
| SQL-041 · Debug a multi-join query drafted by AI that returns duplicated or missing rows | SQL-027 + SQL-032 | Diagnose an inflated SUM caused by join fan-out | Debug a LEFT JOIN silently reduced to an inner join by a WHERE filter |
| STAT-044 · Classify a counting problem as order matters or order does not matter | STAT-023 | Compute the number of outcomes using permutations and combinations |

## C · Duplicate of another row in this PR (33)

| Your row | Use instead | Which says |
|---|---|---|
| AGENT-045 · Classify a named agentic platform as a code library or a visual workflow tool | AIBIZ-028 | Compare agentic platforms by how much of the build is no-code versus custom code, for a stated use case |
| API-034 · Debug an API script with an incorrect response using a free AI tool's suggested fix | PROMPT-037 | Debug a failing script, query or formula with an AI tool's fix, testing it before accepting |
| BIZ-037 · List the phases an organisation moves through on its way to AI maturity | AIBIZ-001 | Classify a described organisation's AI activity by its maturity phase |
| BIZ-038 · Describe what an organisation's day-to-day AI activity looks like at a stated maturity phase | AIBIZ-001 | Classify a described organisation's AI activity by its maturity phase |
| BIZ-040 · Explain the barrier that typically stalls an organisation at a stated maturity phase | AIBIZ-002 | Apply a four-part diagnostic covering data, process, skills and governance to a described organisation |
| BIZ-042 · Diagnose the weakest of an organisation's four AI readiness dimensions from its diagnostic scores | AIBIZ-002 | Apply a four-part diagnostic covering data, process, skills and governance to a described organisation |
| BIZ-053 · Describe credit, market, operational and compliance risk in business terms | AIBIZ-039 | Classify an AI-assisted risk flag as credit, market, operational or compliance risk from a stated scenario |
| BIZ-056 · Identify where generative and agentic AI create value across a value chain | AIBIZ-009 | Construct a map of AI use cases by business function, naming the value each could create |
| CV-045 · Describe how a GAN training loop alternates discriminator updates and generator updates | MMODAL-035 | Describe a GAN as a generator and a discriminator trained against each other |
| CV-048 · Apply a pretrained generative model in Colab to produce sample images and judge their quality | MMODAL-034 + MMODAL-036 | Build a pipeline that generates images from a pretrained open-source generative model | Describe mode collapse in a GAN as the generator repeating a narrow range of samples |
| ETHICS-052 · Identify the accountable owner, reviewer and escalation contact every AI system in production needs | ETHICS-054 | Write a one-page AI governance policy naming the owner, the reviewer, the review cadence and the escalation contact |
| MLFOUND-044 · Identify the kinds of task where deep learning outperforms traditional machine learning | MLFOUND-045 | Compare deep learning with traditional ML by the data types each suits and the data and compute each needs |
| NOCODE-041 · Validate an AI-generated spreadsheet formula or summary against the underlying data before using it | PROMPT-046 + STORY-015 | Validate an AI-suggested spreadsheet formula against the stated calculation before using it | Validate every claim in a written analysis against the underlying figures |
| NOCODE-049 · Build an AI-drafted sales outreach message personalised from a prospect's stated role and need | PROMPT-042 | Build an AI-drafted business document from a stated brief, covering its content and tone requirements |
| NOCODE-055 · Validate an AI-generated HR or finance document against company policy before use | LLMEVAL-038 | Evaluate an AI-drafted message or document against a stated standard before it is used |
| NOCODE-067 · Build a grounded enterprise assistant in Dify Sandbox over a set of your own documents | NOCODE-066 | Build a no-code document assistant over uploaded documents and test that each answer shows its source passage |
| NOCODE-069 · Configure a Dify assistant to show the source passage behind each answer | NOCODE-066 | Build a no-code document assistant over uploaded documents and test that each answer shows its source passage |
| NOCODE-072 · Compare GenAI platform options against cost, latency, data residency and lock-in for a stated enterprise requirement | AIBIZ-027 | Evaluate a GenAI vendor proposal against a stated set of enterprise requirements, scoring each requirement met or gapped |
| NOCODE-081 · Configure which tools and what role each agent has in a multi-agent no-code workflow | NOCODE-080 | Configure the role and permitted tools of a no-code agent |
| NOCODE-084 · Write a refusal message that tells the user what a blocked agent can still help with | NOCODE-082 | Configure a no-code guardrail that blocks an off-topic or injected request before the agent acts on it |
| NOCODE-089 · Identify the evidence an agentic vendor must show before you scale: test results, run logs and failure reports | AIBIZ-018 | Classify an AI vendor's claim as backed by verifiable evidence or as an unverifiable superlative |
| NOCODE-090 · Evaluate an agentic AI vendor proposal against integration, guardrail and observability requirements, scoring each as met or gapped | AIBIZ-027 | Evaluate a GenAI vendor proposal against a stated set of enterprise requirements, scoring each requirement met or gapped |
| NOCODE-098 · Describe how an AI model suggests which offer to send to which customer segment | UNSUP-045 | Describe how a recommendation system uses past behaviour to rank what to show next |
| NOCODE-104 · Write a prompt that produces on-brand copy for one customer segment | PROMPT-042 | Build an AI-drafted business document from a stated brief, covering its content and tone requirements |
| NOCODE-105 · Evaluate an AI-personalised marketing message against the brand consistency guideline before it ships | LLMEVAL-038 | Evaluate an AI-drafted message or document against a stated standard before it is used |
| NOCODE-113 · Compare two vendor case-study solutions against a stated enterprise requirement set, scoring each on cost and fit | AIBIZ-027 | Evaluate a GenAI vendor proposal against a stated set of enterprise requirements, scoring each requirement met or gapped |
| NOCODE-128 · Identify the clauses in a contract summary that need review by a legal professional before use | AIBIZ-006 | Identify the clauses to check in an AI vendor contract covering data use, exit, liability and support |
| NOCODE-129 · Construct a map of a real ops, CX or people workflow naming where AI assists and where it stays human | ETHICS-061 | Classify each step of a workflow as AI-alone, AI-with-approval or human-only by severity and reversibility |
| NOCODE-132 · Describe how AI agents from different vendors could work together across a company's systems | AGENT-047 | Describe how two independent agents exchange a task and its result over an agent-to-agent protocol |
| NOCODE-134 · Apply a chatbot to one real task from your own work | PROMPT-041 | Compare the output of one task run through three AI tools and name the trade-off of each |
| NOCODE-141 · Evaluate your own organisation on an AI maturity scorecard, citing the evidence for each score | AIBIZ-002 | Apply a four-part diagnostic covering data, process, skills and governance to a described organisation |
| NOCODE-152 · Build a competitor comparison table with an AI research tool, citing a public source for each row | PROMPT-044 | Construct an AI-generated output that attaches a supporting source to each claim |
| NOCODE-153 · Classify customer reviews into themes with an AI tool | NOCODE-137 | Cluster a supplied set of support tickets into named groups with an AI tool |

## D · Not an LO (9)

| Row | Why | Map the session to |
|---|---|---|
| BIZ-047 · Construct an AI maturity snapshot stating the organisation's phase, its weakest dimension and one funded opportunity | lab deliverable that assembles other LOs | AIBIZ-001 + AIBIZ-002 |
| ETHICS-057 · Evaluate a sample AI system's compliance against the DPDP Act and the EU AI Act, logging every gap found | lab that assesses other LOs | ETHICS-042 + ETHICS-044 + ETHICS-031 |
| MATHML-058 · Construct a plot of linear, exponential and logarithmic functions over the same inputs | a plotting exercise; the maths it shows is assessed by MATHML-054 and MATHML-057 | MATHML-054 + MATHML-057 |
| NOCODE-058 · Design an AI adoption playbook for a stated business function, naming its tools, use cases and checks | project deliverable that assembles other LOs | AIBIZ-009 |
| NOCODE-059 · Refactor an AI adoption playbook against a classmate's real scenario and their feedback | peer-feedback revision of the playbook | AIBIZ-009 |
| NOCODE-061 · Evaluate a peer's demo of a deployed AI-built app against a stated usability checklist | peer demo review activity | NOCODE-021 |
| NOCODE-062 · Implement one verified fix to a deployed AI-built app from a peer's feedback before the final showcase | activity ("before the final showcase") | NOCODE-150 |
| NOCODE-075 · Write up an evaluation of a built GenAI assistant against platform-selection criteria including cost, latency and data residency | lab write-up; an evaluation disguised as "write" | AIBIZ-027 |
| NOCODE-091 · Apply an autonomy matrix and vendor-evaluation checklist to a built agent, closing one identified guardrail gap | lab that assesses other LOs | ETHICS-061 + AIBIZ-027 + NOCODE-082 |

## E · Lands after a fix (47)

| Row → new ID | Fix |
|---|---|
| AGENT-044 → **AGENT-044** | evidence: drop "memory" (that is AGENT-048); mark only the approval point |
| API-035 → **API-035** | verb: L6 refactor, but the evidence is a before/after regression check (test, L4) |
| BIZ-041 → **AIBIZ-002** | evidence: add "names the weakest dimension and the risk it creates" (absorbs BIZ-040, BIZ-042) |
| BIZ-044 → **AIBIZ-004** | evidence: drop build/hire/buy; mark changed roles against the supplied initiative |
| BIZ-050 → **AIBIZ-008** | evidence: drop the sign-off owner (that is ETHICS-025); mark each AI assist against the activity |
| BIZ-058 → **AIBIZ-010** | evidence: drop the schedule-respects-constraint mark, or raise the verb |
| BIZ-059 → **AIBIZ-011** | evidence: drop the fairness-risk stage (that is ETHICS); mark each AI assist against the stage |
| BIZ-065 → **AIBIZ-016** | evidence: supply a hurdle ROI and a risk rating so go / pilot / stop has one right answer |
| CV-044 → **MMODAL-035** | evidence: add "updated in alternating steps" (absorbs CV-045) |
| ETHICS-039 → **AIBIZ-018** | two categories, not three; count test results, run logs and failure reports as evidence (absorbs NOCODE-089) |
| ETHICS-046 → **AIBIZ-019** | area: business models belong in AIBIZ, not Responsible AI |
| ETHICS-047 → **AIBIZ-020** | evidence: name the two models from AIBIZ-019's list and supply the industry's barriers |
| ETHICS-048 → **AIBIZ-021** | area: business models belong in AIBIZ, not Responsible AI |
| ETHICS-054 → **ETHICS-054** | add the reviewer as a named role (absorbs ETHICS-052) |
| ETHICS-056 → **ETHICS-056** | evidence: state how harm and reversibility combine (or which comes first) |
| ETHICS-058 → **ETHICS-058** | evidence: state the severity scale and the ship threshold up front |
| MATHML-055 → **MATHML-055** | absorbs parked PYDS-048 |
| MLFOUND-036 → **AIBIZ-023** | drop the self-placement (a careers activity); mark the rewrite only |
| MLFOUND-045 → **MLFOUND-045** | add the kind of data deep learning suits (absorbs MLFOUND-044); drop "choice fitting the problem" from evidence |
| MMODAL-034 → **MMODAL-034** | widen to diffusion or GAN, prompted or sampled (absorbs CV-048) |
| NOCODE-053 → **PROMPT-042** | widen to any business document from a brief, incl. tone (absorbs NOCODE-049, -104) |
| NOCODE-057 → **LLMEVAL-038** | widen to message or document; evidence supplies the standard and marks the verdict against it (absorbs NOCODE-055, -105) |
| NOCODE-066 → **NOCODE-066** | remove "Dify"; evidence marks each answer showing a source passage that contains it (absorbs NOCODE-067, -069) |
| NOCODE-068 → **NOCODE-068** | remove "Dify Sandbox"; evidence needs a checkable rule, not "learner states which was more focused" |
| NOCODE-077 → **NOCODE-077** | remove "Dify" from statement and evidence |
| NOCODE-080 → **NOCODE-080** | remove "Dify"; absorbs NOCODE-081 (the agent's role) |
| NOCODE-082 → **NOCODE-082** | evidence: the blocked request gets a reply naming two things the agent can do (absorbs NOCODE-084) |
| NOCODE-085 → **ETHICS-061** | verb: "design" (L6) but marked only on completeness; reworded to classify with a criterion |
| NOCODE-092 → **AIBIZ-029** | evidence: mark segments being distinct and traceable to the supplied signals |
| NOCODE-095 → **AIBIZ-032** | verb: evidence is a targeting choice, so select (L5), not compare |
| NOCODE-101 → **AIBIZ-034** | verb: "design" (L6) overstates one rule plus one test |
| NOCODE-103 → **AIBIZ-036** | verb: evidence is a count of named elements, so write (L3), not design (L6) |
| NOCODE-108 → **AIBIZ-037** | verb: tracing each difference to a cause is analyse (L4), not compare (L2) |
| NOCODE-109 → **AIBIZ-038** | evidence: also mark the checks covering inputs, assumptions and source trace |
| NOCODE-110 → **AIBIZ-039** | evidence: several scenarios covering all four classes (absorbs BIZ-053) |
| NOCODE-122 → **PROMPT-043** | evidence: mark the reply being in the customer's language, else the condition earns nothing |
| NOCODE-123 → **MMODAL-038** | one skill: accurate transcription before answering; grounding and language are PROMPT-043 |
| NOCODE-126 → **PROMPT-044** | widen beyond contracts (absorbs NOCODE-152) |
| NOCODE-143 → **MMODAL-040** | one skill: what video tools can and cannot do; drop the risks clause |
| NOCODE-155 → **AIBIZ-045** | drop "with an AI chatbot"; supply funnel data so drop-offs are checkable |
| PROMPT-037 → **PROMPT-037** | widen to scripts and wrong output; drop "AI-written" (absorbs PY-033, API-034) |
| PROMPT-039 → **PROMPT-039** | evidence: mark the priority order, or drop "prioritised" |
| SHEET-040 → **SHEET-040** | verb: "join" means matching on a key; this is stacking rows |
| SHEET-041 → **PROMPT-046** | widen to any AI-suggested spreadsheet formula; home PROMPT beside PROMPT-027/-030 |
| SHEET-042 → **PROMPT-047** | home PROMPT beside PROMPT-026 |
| SQL-040 → **SQL-040** | "AI-drafted" does not change the correct answer |
| TS-036 → **TS-036** | rule: lowest-AIC candidate among those with clean residuals |

PY-033 · *Debug a Python script with AI* → **PROMPT-037**. It duplicates the widened debug row, and the number is burned.

## F · Lands as is (84)

46 of these move to a new area and get a new ID; the rest keep theirs. The full list is in `PR4_corrected_rows.csv` (`was` → `id`).