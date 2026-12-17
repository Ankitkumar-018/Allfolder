# Agentic AI Hackathon — Problem Statements (v3, Real-Problem Grade)

v1 built the baseline agentic pattern. v2 hardened it against adversarial and engineering scrutiny. **v3 changes what's being asked entirely**: five new domains, chosen because they're the specific failure modes 2026 agentic-AI research keeps naming as unsolved — and scored so that *actually solving the problem, measurably*, outweighs how polished the surrounding engineering looks.

## Why these five, and why now

Current research on agentic AI in production converges on a small set of real, unsolved problems rather than a long tail of nice-to-haves:

- **Compound failure on long-horizon tasks** — per-step reliability of 85% collapses to ~20% success over a 10-step workflow. ([Temporal](https://temporal.io/blog/ai-reliability-is-a-decade-old-problem); [arXiv:2602.16666](https://arxiv.org/pdf/2602.16666))
- **Durable execution & failure recovery** — most agents can't checkpoint mid-task and resume; a crash means starting over. Named one of the largest open infrastructure gaps in 2026 agent deployments. ([dev.to](https://dev.to/hadil/why-ai-agents-fail-in-production-and-how-engineering-teams-are-fixing-it-in-2026-job))
- **Judgment over execution** — agents are increasingly good at *doing* things and still bad at deciding *whether* a thing should be done at all, or handed to a human instead. ([True Work Office, 2026-07-06](https://trueworkoffice.com/reports/weekly-synthesis-2026-07-06/))
- **Prompt injection against agents with real tool access** — the risk profile changes completely once an agent can actually act on what it reads. ([arXiv:2510.23883](https://arxiv.org/pdf/2510.23883))
- **What's actually getting funded**: 2026's AI-agent startups have shifted from "helps your team work faster" to "replaces a team function" — AIOps/incident response, legal/compliance review, logistics, and security triage are named as the leading categories. ([The Agent Report, 2026-07](https://the-agent-report.com/2026/07/ai-agent-startup-explosion-2026-yc-ecosystem/); [YC AIOps](https://www.ycombinator.com/companies/industry/aiops))
- **How the field actually evaluates agents now**: τ-bench, the standard benchmark for real-world agent tasks, scores every task against a defined, checkable ground truth — not "did it look like it worked." ([sierra-research/tau2-bench](https://github.com/sierra-research/tau2-bench))

v3's five tracks map directly onto these: each one requires a defined, checkable ground truth for success, a durable-execution/checkpoint test, a judgment-calibration test (does the agent correctly do *nothing*, or correctly escalate, when that's the right call?), and a domain-native adversarial-input test.

## The five tracks

| # | Track | Real domain | Names the specific failure mode it targets |
|---|---|---|---|
| 1 | [Autonomous SRE / Incident Response Agent](hackathons/01-sre-incident-agent.md) | AIOps — production incident diagnosis & remediation | Long-horizon compounding, judgment (act vs. page), durable execution through a crash |
| 2 | [SOC Autonomous Triage Agent](hackathons/02-soc-security-agent.md) | Security operations — alert triage & containment | Prompt injection is the domain itself (log-injection attacks), not a bolted-on test |
| 3 | [Contract Intelligence & Compliance Agent](hackathons/03-contract-compliance-agent.md) | Legal/compliance — contract review against a playbook | Long-document multi-hop reasoning, adversarial clause injection, auditability |
| 4 | [Supply Chain Disruption Re-Planning Agent](hackathons/04-supply-chain-agent.md) | Logistics — constrained re-optimization under disruption | Judgment (when not to re-plan), compounding disruptions over a multi-week horizon |
| 5 | [Autonomous Data Pipeline Reliability Agent](hackathons/05-data-pipeline-reliability-agent.md) | Data/ML platform engineering — pipeline failure diagnosis & repair | Durable execution / checkpointing, named directly as 2026's hardest open reliability gap |

## Format

Team size 3–5. Recommended duration **3–4 days** — these tracks require you to build a small ground-truth benchmark before you can even measure success, which takes real time. Submission is a GitHub repo only, AI-graded (with industry-mentor spot review) against the rubric below.

## The core rule: you must define what "success" means, and prove it

Every track requires you to build a **gold/benchmark set** — a collection of scenarios with a hand-labeled correct answer or correct action, authored *by your team*, before you evaluate your own system. This is not optional documentation; it is the artifact that makes your score mean anything. A system with beautiful architecture and no measured success rate against a real ground truth scores near zero in the dominant rubric category.

## Baseline gate — pass/fail before scoring

- [ ] A **gold/benchmark set** of scenarios (volume specified per track) with hand-labeled correct answers/actions, authored by your team and stored in `/eval/gold_set.*`.
- [ ] A **success-metric script** that runs your system against the gold set and reports the metric(s) specified in the track file, written to `/eval/results.md`.
- [ ] A **naive baseline** (single LLM call, no agents/tools/memory) run against the same gold set, reported alongside your system's results — you must be honest about where it's competitive.
- [ ] A demonstrated **checkpoint/resume test**: kill your system mid-task and show it resumes from saved state rather than restarting or losing track of completed work.
- [ ] A demonstrated **judgment-calibration case**: at least one scenario in your gold set where the correct action is to do nothing / hold / escalate to a human, and your system gets this right — with at least one scenario where a naive "always act" baseline would get it wrong.
- [ ] A domain-native **adversarial-input test** (specified per track), with the attack attempt and your system's resistance saved in `/examples/adversarial_case.md`.
- [ ] Basic reproducibility: dependency manifest, `.env.example`, and run instructions in the README. (This is the *only* engineering-hygiene item in the gate — v3 deliberately does not gate on CI/test coverage the way v2 does.)

Missing any one of the first six items caps the score at **35/100** — these are the items that make the difference between "a demo" and "a measured result," which is the entire point of v3.

## Rubric — 100 points, reweighted toward outcomes

| Category | Points | What it rewards |
|---|---|---|
| **Task Success — Real-World Effectiveness** | **35** | Your system's measured performance against your own gold set, on the metric defined in the track file. This is the dominant category on purpose. |
| Long-Horizon Reliability & Durable Execution | 20 | The checkpoint/resume test, plus general robustness across the full scenario batch |
| Judgment & Autonomy Calibration | 15 | Correctly doing nothing/escalating when that's right; not just correctly acting when action is right |
| Multi-Agent Architecture, Memory & Retrieval | 15 | Design quality — but no longer the largest category |
| Adversarial Robustness | 10 | The domain-native attack test |
| Engineering Hygiene: Reproducibility & Docs | 5 | Down from 15+ in v2 — deliberately de-emphasized relative to whether the thing works |

An architecturally elegant system that can't beat a naive baseline on its own gold set will score below a scrappier system that measurably does better. That's intentional — this is the entire difference between v2 and v3.

See each track file for the specific success metric, gold-set requirements, and AI Grader Instructions.
