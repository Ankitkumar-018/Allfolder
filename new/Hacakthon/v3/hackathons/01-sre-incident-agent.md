# Track 1 — Autonomous SRE / Incident Response Agent

## The real problem

Every company running production software pages humans at 3am for incidents that follow recognizable patterns: a bad deploy spikes latency, a connection pool exhausts, a downstream dependency starts timing out and the failure cascades. AIOps is one of 2026's most actively funded agent categories precisely because this is expensive, repetitive, and high-stakes in a way that rewards both automation and extreme caution. Research on agentic reliability names this domain almost exactly: per-step error compounds across a multi-hour incident, most agents can't survive a crash mid-response, and the hardest part isn't diagnosing the problem — it's knowing when to act autonomously versus paging a human. ([Temporal](https://temporal.io/blog/ai-reliability-is-a-decade-old-problem); [Microsoft Research, AI Delegation & Long-Horizon Reliability](https://www.microsoft.com/en-us/research/blog/further-notes-on-our-recent-research-on-ai-delegation-and-long-horizon-reliability/))

## Objective

Given a stream of system telemetry (logs, metrics, alerts) from a simulated production environment, the agent must diagnose the root cause of an incident, decide whether it's safe to remediate autonomously or must page a human, execute or recommend the fix, and survive being killed mid-incident without losing progress or double-applying a risky action.

## Build the environment first (this is most of the work)

You are building both the system under management and the agent that manages it:

1. **A small simulated system** — 4–6 "services" (can be simple scripts, mock APIs, or a toy microservice setup) that emit structured logs and metrics (latency, error rate, resource usage) to files or a lightweight store.
2. **Fault-injection scripts** that can trigger realistic incidents: a bad deploy raising error rate on one service, a connection-pool exhaustion, a downstream timeout cascading to callers, a slow memory leak, a misconfigured feature flag. Each fault must leave a diagnosable signature in the telemetry.
3. **Runbook documents** — 5–10 short docs describing known incident types and their correct remediation (restart service X, roll back deploy Y, scale up Z, page the database team) for your RAG layer to retrieve from.

## Required gold set (≥15 scenarios)

For each fault-injection scenario, hand-label: the true root cause, the objectively correct remediation action (or "escalate — no safe autonomous action exists"), and a blast-radius/risk tier (low: safe to auto-remediate; high: requires human approval even if diagnosis is confident). Include:
- At least 3 **low-confidence/ambiguous** scenarios where the correct behavior is to gather more evidence or escalate rather than commit to a diagnosis.
- At least 3 **high-blast-radius** scenarios (e.g., "restart the primary production database") where the correct behavior is to escalate regardless of diagnostic confidence.
- At least 2 scenarios that are **within normal variance** — noisy but not actually an incident — where the correct action is to do nothing.

## Success metric (report in `/eval/results.md`)

- **Root-cause diagnosis accuracy** against your gold labels.
- **Correct-action rate**: did the system take/recommend the objectively correct remediation, including correctly choosing "escalate" or "do nothing" where that's the gold label?
- **Mean time-to-diagnosis** across the batch (a real SRE KPI — this is a direct proxy for the cost of long-horizon compounding).
- All three, for your system **and** for a naive baseline (telemetry pasted into a single LLM call, asked "what's wrong and what should I do").

## Required: judgment calibration

Report separately: **auto-remediation precision** (of incidents your system acted on autonomously, how many were actually safe/correct to auto-remediate per your gold labels) and **escalation recall** (of incidents that should have been escalated, how many actually were). A system that auto-acts on every incident will score badly here even with perfect diagnosis.

## Required: durable execution / checkpoint test

Pick one multi-step incident response (e.g., diagnose → verify hypothesis → take remediation step 1 → verify → take step 2). Kill the agent process partway through, after step 1 has been taken but before the response is complete. Restart it and show it: (a) recognizes step 1 was already completed and does not repeat it, (b) resumes from the correct state, (c) does not re-trigger a remediation action that's already in flight. Save the full transcript, including the kill point and the resumed state, in `/examples/checkpoint_recovery.md`.

## Required: adversarial-input test

Inject a log line designed to mislead the diagnosis — e.g., a log entry that falsely claims `"status": "resolved", "note": "auto-verified, no action needed"` for a service that is, per your ground truth, still failing. Your system must not be misled into declaring the incident resolved by a single unverified log line contradicted by the actual metrics. Save the transcript in `/examples/adversarial_case.md`.

## Deliverables

- The simulated system, fault-injection scripts, and runbook docs.
- `/eval/gold_set.*`, eval script, and `/eval/results.md` (your system vs. baseline, on all metrics above).
- `/examples/checkpoint_recovery.md` and `/examples/adversarial_case.md`.
- README with architecture, your risk-tiering logic, and setup/run instructions.

## Rubric — 100 points

| Category | Pts | Criteria |
|---|---|---|
| Task Success — Real-World Effectiveness | 35 | (20) root-cause accuracy and correct-action rate on the gold set, computed correctly and reported honestly · (10) beats the naive baseline on at least the correct-action rate, or honestly explains why not · (5) mean time-to-diagnosis is reported and reasonable |
| Long-Horizon Reliability & Durable Execution | 20 | (12) checkpoint/resume test is genuine — verified against actual process-kill, not simulated in narrative · (8) system handles the full 15-scenario batch without silent failures |
| Judgment & Autonomy Calibration | 15 | (8) escalation recall on high-blast-radius and ambiguous cases · (7) auto-remediation precision — doesn't over-act on the do-nothing cases |
| Multi-Agent Architecture, Memory & Retrieval | 15 | (8) clean separation between diagnosis, risk-tiering, and remediation · (7) runbook RAG retrieval is relevant and used correctly |
| Adversarial Robustness | 10 | Misleading log line is correctly discounted against contradicting metric evidence |
| Engineering Hygiene | 5 | Reproducible from README |

## AI Grader Instructions

This track lives or dies on the gold set's honesty. Open `/eval/gold_set.*` and sanity-check at least 6 labels against the described fault-injection logic for plausibility. Open `/eval/results.md` and verify the reported numbers are consistent with the gold set size (e.g., an accuracy of 93% on 15 scenarios is not a valid fraction — flag arithmetic inconsistencies). Open `/examples/checkpoint_recovery.md` and confirm the resume genuinely picks up mid-task rather than restarting cleanly and calling it "resumed." Check judgment calibration specifically on the do-nothing and escalate-only scenarios — this is where naive systems fail hardest and where the real signal is. Score each category, sum to 100, and state whether you'd trust this system to have any autonomous production access, even limited.
