# In-class Quiz: 49.49.9 — Assess automation opportunities using Generative AI

### Question 1

Which of the following tasks is the BEST candidate for GenAI automation based on volume, repetitiveness, and error consequence?

A) Developing the company's annual strategic plan, which requires synthesizing market trends, competitive analysis, and internal capabilities into a unique document.

B) Extracting key fields (vendor name, invoice number, amount, date) from 5,000 vendor invoices received per week, a task currently performed manually by data entry staff.

C) Making final approval decisions on $10M+ corporate acquisitions based on due diligence findings.

D) Conducting annual performance reviews that require personalized assessment of each employee's unique contributions and growth areas.

**Answer:** B

**Explanation:** Invoice data extraction is an ideal GenAI automation candidate because it scores highly on all key dimensions: high volume (5,000/week), highly repetitive (same task structure for every invoice), moderate error consequence (extraction errors are catchable through validation and do not immediately cause harm), high current cost (manual data entry labor), and structured output format (defined fields). Option A is low volume and requires unique creative judgment. Option C has extremely high error consequences. Option D requires nuanced personal evaluation. The automation assessment framework prioritizes high-volume, repetitive tasks with moderate error consequences as the optimal starting point.

---

### Question 2

A company deploys a GenAI system to automatically draft customer support email responses. The system generates a draft in 10 seconds, but a human agent spends an average of 4 minutes reviewing and editing each draft before sending. If the previous fully manual process took 8 minutes per response, what is the actual time savings per response?

A) 8 minutes, because the GenAI system eliminates the need for human involvement entirely.

B) 7 minutes and 50 seconds, because the AI generates the draft almost instantly.

C) Approximately 4 minutes, because the human review time (4 minutes) must be subtracted from the previous manual time (8 minutes).

D) Zero, because adding AI review overhead means the process takes equally long.

**Answer:** C

**Explanation:** This question highlights a critical principle in GenAI automation assessment: the human-in-the-loop review cost must be factored into the time savings calculation. The total new process time is 10 seconds (AI generation) + 4 minutes (human review) = approximately 4 minutes and 10 seconds. Compared to the original 8 minutes, the actual savings is approximately 3 minutes and 50 seconds per response, closest to the "approximately 4 minutes" answer. The common mistake (Option B) is to assume the AI generation time is the only relevant metric and ignore the human review overhead. In practice, human review typically consumes 30-70% of the original task time, meaning GenAI automation rarely achieves 100% time savings on tasks that require quality assurance.

---

### Question 3

What distinguishes agentic AI automation from traditional single-task GenAI automation?

A) Agentic AI uses larger language models, while single-task automation uses smaller, specialized models.

B) Agentic AI can plan and execute multi-step workflows autonomously, using tools and making intermediate decisions, while single-task automation handles one prompt-response interaction at a time.

C) Agentic AI operates without any human oversight, while single-task automation always requires human approval.

D) Agentic AI is limited to text generation, while single-task automation can work with images and audio.

**Answer:** B

**Explanation:** The defining characteristic of agentic AI is its ability to decompose a high-level goal into a plan, execute multiple steps sequentially (using tools like web search, code execution, and database queries), evaluate intermediate results, and iterate until the goal is achieved. Traditional single-task GenAI automation processes one input and produces one output per interaction (e.g., "summarize this document" produces a summary). Agentic automation handles multi-step workflows (e.g., "research competitors and prepare a briefing" involves searching, reading, analyzing, and writing across multiple steps). Option A is incorrect because model size is not the distinguishing factor. Option C is incorrect because responsible agentic AI still operates with human oversight and defined boundaries. Option D is incorrect because the modality distinction is unrelated to the single-task vs. agentic distinction.
