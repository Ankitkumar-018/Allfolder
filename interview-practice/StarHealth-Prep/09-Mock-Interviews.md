# Mock Interviews

How it works: tell me "start mock 1" (or 2, 3, final) in chat. I ask **one question at a time**, wait for your answer, evaluate honestly, ask follow-ups, then give a score. Do not open the solution files during a mock. Speak/write your answer as if talking to the interviewer: approach first, then code/details, then trade-offs.

## Scoring rubric (per answer, 0-5)

| Score | Meaning |
|---|---|
| 0-1 | Incorrect or no answer |
| 2 | Partially correct, major gaps |
| 3 | Correct but shallow, no edge cases or trade-offs |
| 4 | Correct, clear, edge cases covered |
| 5 | Correct, deep (internals, trade-offs, real-world example), concise |

Also rated: **communication** (structure, clarity), **code quality** (naming, edge cases, complexity), **problem-solving** (asking clarifying questions, testing your code).

---

## Mock 1: JavaScript coding and output prediction (45 min, end of Day 2)

Planned flow (I may vary the questions):
1. Warm-up: closure + `var` loop explanation (3 min)
2. Output: event loop mix with async/await (5 min)
3. Output: `this` and arrow functions (5 min)
4. Coding: implement `debounce` with cancel (10 min)
5. Coding: implement `Promise.all` or `bind` polyfill (12 min)
6. Concept: prototype chain / class internals (5 min)
7. Debugging: `await` inside `forEach`, fetch not checking `res.ok` (5 min)

## Mock 2: React debugging and performance (45 min, end of Day 3)

1. Concept: re-render triggers, batching (5 min)
2. Debug: stale closure timer (10 min)
3. Debug: race condition in search + fix (10 min)
4. Performance: laggy 5k-row list (10 min)
5. Design: write `useFetch`/`useDebounce` (10 min)
6. Rapid-fire: keys, memo, context, error boundary, lazy (5 min)

## Mock 3: Frontend architecture (60 min, Day 5)

1. Design: micro-frontend architecture for an insurance portal (15 min)
2. Deep dive: Module Federation config, singleton, failure handling (10 min)
3. Monorepo: structure, boundaries, affected CI (10 min)
4. npm: lockfile, `npm ci`, peerDeps, supply-chain (5 min)
5. Service workers: offline claims, caching strategy, update problems (10 min)
6. Security + performance: auth storage, XSS/CSRF, CWV (10 min)

## Final full mock (90 min, Day 5)

Mixed: 2 JS coding, 2 output predictions, 2 React debugging, 1 architecture design, 1 service worker scenario, 3 rapid-fire, 1 behavioural ("tell me about a hard bug you fixed").

---

## Behavioural prompts to prepare (STAR format: Situation, Task, Action, Result)

1. A production bug you debugged. How did you find the root cause?
2. A time you improved performance. What did you measure before and after?
3. A disagreement about a technical decision. How was it resolved?
4. A project you owned end to end. What would you do differently now?
5. Why this company/domain (health insurance: reliability, trust, compliance, accessibility)?

Tip: prepare 2 stories with numbers (load time reduced from X to Y, bundle size cut by Z%, bug rate down).

---

## Final evaluation template (I fill this in after the final mock)

| Area | Score /5 | Strengths | Gaps to fix |
|---|---|---|---|
| JS fundamentals (scope, closures, this, prototypes) | | | |
| Async / event loop | | | |
| Coding / polyfills | | | |
| React internals and hooks | | | |
| React performance and debugging | | | |
| Micro-frontends / Module Federation | | | |
| Monorepo / npm | | | |
| Service workers | | | |
| Security / HTTP / browser | | | |
| Communication | | | |

Overall readiness: __ / 10. Top 3 topics to revise on the morning of the interview: __, __, __.
