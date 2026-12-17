# Pre Read: 49.49.9 — Assess automation opportunities using Generative AI

# Generative AI as an Automation Engine

Automation has historically been limited to tasks with explicit, programmable rules: if a form field contains a number greater than 10,000, flag it for review. Generative AI fundamentally expands the scope of automation by enabling machines to handle tasks that require language understanding, judgment, and content creation, capabilities that previously required human cognition.

## What GenAI Automates That Traditional Software Cannot

Traditional robotic process automation (RPA) excels at structured, repetitive tasks: copying data between systems, filling out forms, and following deterministic decision trees. It fails when the task requires understanding natural language, interpreting ambiguous inputs, or generating novel content. GenAI fills exactly this gap.

**Content generation** is the most visible automation capability. Marketing teams that previously wrote every blog post, social media caption, and email campaign from scratch can now generate first drafts automatically. Technical writers can auto-generate documentation from code. Customer support teams can generate personalized response templates. The human role shifts from creator to editor, which is typically 3-5x faster.

**Document processing and summarization** transforms how organizations handle information. Legal teams summarize contracts, analysts summarize earnings calls, researchers summarize papers, and compliance teams summarize regulatory updates. A task that took 30-45 minutes per document now takes 30 seconds of LLM processing plus 5 minutes of human review.

**Code generation and completion** is automating portions of software development. GitHub reports that Copilot users accept approximately 30% of code suggestions, and those developers complete tasks 55% faster than non-Copilot users. Beyond code completion, LLMs generate unit tests, write documentation, perform code reviews, translate between programming languages, and explain legacy codebases.

**Data extraction and transformation** converts unstructured text into structured data. Insurance claims, medical records, invoices, and customer feedback can be automatically parsed into database-ready formats. This capability bridges the gap between the unstructured data that humans produce and the structured data that software systems require.

## The Automation Spectrum

Not all tasks are equally suited to GenAI automation. The feasibility depends on where the task falls along several dimensions.

**Consequence of errors:** Tasks where errors have low impact (drafting internal emails, brainstorming ideas) are safer to automate than tasks where errors have high impact (medical diagnoses, legal advice, financial reporting). High-consequence tasks can still use GenAI, but they require robust human-in-the-loop review.

**Complexity and judgment:** Simple, well-defined tasks (extracting a date from a document) automate more reliably than complex, judgment-intensive tasks (evaluating whether a contract clause creates unacceptable risk). GenAI handles the former with high accuracy and the latter with accuracy that requires human validation.

**Volume and repetitiveness:** Automation delivers the most value when applied to high-volume, repetitive tasks. Processing 10,000 identical document types per day is a better automation candidate than processing 10 unique strategic analyses per month.

## Agentic AI: The Next Frontier

The latest evolution in GenAI automation is agentic AI, where LLMs are given the ability to use tools, make decisions, and execute multi-step workflows autonomously. Rather than just generating text, an agentic system can research a topic, draft a report, send it for review, incorporate feedback, and publish the final version. This represents a shift from GenAI as a tool (human initiates each interaction) to GenAI as an agent (human defines the goal, AI executes the workflow).

Agentic automation introduces new challenges around reliability, accountability, and control. When an AI agent makes a decision autonomously, who is responsible if that decision is wrong? How does an organization audit a multi-step workflow that was planned and executed by an AI? These governance questions are actively being debated across the industry and will shape how aggressively organizations adopt agentic automation.
