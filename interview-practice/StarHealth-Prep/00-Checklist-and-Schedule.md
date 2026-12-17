# Star Health Frontend Interview: 5-Day Crash Plan

Deadline: Sunday 18 Oct 2026. Daily time: 4-5 hours. Today is Wed 14 Oct = Day 1.

> Honest note: no verified candidate-reported Star Health frontend questions were found online (searched Glassdoor/AmbitionBox-style sources). This plan targets the technologies on your list. Nothing here is a confirmed Star Health question. Check AmbitionBox / Glassdoor yourself for "Star Health frontend" reports.

## How to use these files

1. Read the day file in order. Every block ends with "Try first" pointers to exercises.
2. Attempt exercises in `06-Practice-Exercises.md` **without opening** `07-Solutions.md`.
3. Paste your answers into the chat. I will evaluate correctness, code quality, complexity and how well you explained it.
4. Use `08-Question-Bank.md` for rapid-fire revision (read the question, answer aloud, then read the answer).
5. Do the three mock rounds from `09-Mock-Interviews.md` live in chat (I ask one question at a time).

## Schedule

| Day | Date | Files | Focus | Hours |
|---|---|---|---|---|
| 1 | Wed 14 Oct | `01-Day1-JavaScript-Core.md` | Execution context, hoisting, scope, closures, `this`, prototypes, copying | 4.5 |
| 2 | Thu 15 Oct | `02-Day2-Async-and-Polyfills.md` | Event loop, promises, async/await, HOFs, polyfills, modules, memory | 4.5 |
| 3 | Fri 16 Oct | `03-Day3-React.md` | React internals, hooks, stale closures, performance, forms, errors | 5 |
| 4 | Sat 17 Oct | `04-Day4-Architecture.md` | Micro-frontends, monorepos, npm, Module Federation | 5 |
| 5 | Sun 18 Oct | `05-Day5-SW-Security-Web.md` | Service workers, HTTP, security, rendering, perf, tooling, a11y, mocks | 5 |

Mock rounds: JS mock at end of Day 2, React mock at end of Day 3, Architecture mock on Day 5, full final mock last.

## Daily rhythm (4.5 h example)

- 0:00-2:30 learn (read + run every snippet in the browser console / a sandbox)
- 2:30-3:45 exercises (closed book, timed)
- 3:45-4:15 review solutions, write mistakes in your own notes
- 4:15-4:30 progress check with me

## Topic checklist

Legend: [ ] pending, [x] covered (I will tick as we go)

### 1. Deep JavaScript (Day 1-2)
- [ ] Execution context, call stack, lexical environment, scope chain
- [ ] Hoisting, TDZ, var/let/const
- [ ] Closures and use cases
- [ ] this, call/apply/bind, arrow functions
- [ ] Prototypes, inheritance, classes
- [ ] Event loop, microtasks vs macrotasks
- [ ] Promises, chaining, async/await, error handling
- [ ] Promise.all / allSettled / race / any
- [ ] Shallow vs deep copy, references, immutability
- [ ] Debounce, throttle, currying, memoization, HOFs
- [ ] ES modules, CommonJS, dynamic import
- [ ] Memory management, GC, leaks
- [ ] Output-based questions, edge cases, polyfills

### 2. Advanced React (Day 3)
- [ ] Virtual DOM, reconciliation, Fiber
- [ ] Rendering, re-rendering, batching
- [ ] useState, useEffect, useRef, useMemo, useCallback
- [ ] Custom hooks, rules of hooks, stale closures, dependency arrays
- [ ] Context, prop drilling, state management choices
- [ ] React.memo and performance
- [ ] Controlled vs uncontrolled
- [ ] Keys, lifecycle, state preservation
- [ ] Error boundaries, Suspense, lazy, code splitting
- [ ] Forms, API integration, loading/error, cancellation
- [ ] Performance debugging, production issues

### 3. Micro-frontends (Day 4)
- [ ] What/why, vs monolith
- [ ] Integration: build-time, runtime, iframe, Web Components
- [ ] Routing, communication, shared state
- [ ] Independent deploys, team ownership
- [ ] Shared deps, version conflicts, CSS isolation
- [ ] Auth, errors, performance, security
- [ ] Insurance platform design

### 4. Monorepos (Day 4)
- [ ] Monorepo vs polyrepo
- [ ] npm workspaces
- [ ] Shared libs, boundaries, versioning
- [ ] Build caching, affected builds, CI/CD
- [ ] Nx vs Turborepo

### 5. npm (Day 4)
- [ ] package.json, lockfile, semver
- [ ] dependency types
- [ ] install vs ci, npx, scripts
- [ ] Conflicts, reproducible builds
- [ ] Publishing, private packages
- [ ] Supply-chain security, audit

### 6. Module Federation (Day 4)
- [ ] Host/remote, exposes, remotes, shared
- [ ] Singleton, version compatibility
- [ ] React integration, error handling
- [ ] Caching, performance, security
- [ ] vs other approaches

### 7. Service Workers (Day 5)
- [ ] Lifecycle, registration, updates
- [ ] Cache API and strategies
- [ ] Offline/PWA, fetch interception
- [ ] Messaging, invalidation, deploy issues
- [ ] Security, debugging, vs Web Workers
- [ ] Insurance portal on unstable networks

### 8. Additional (Day 5)
- [ ] HTTP, REST, status codes, auth
- [ ] CORS, cookies, localStorage/sessionStorage
- [ ] XSS, CSRF
- [ ] Rendering pipeline, CRP
- [ ] Core Web Vitals, lazy loading
- [ ] Webpack vs Vite, tree shaking, code splitting
- [ ] Git, debugging, testing, production troubleshooting
- [ ] Accessibility, responsive design

## Final deliverables tracker

| Deliverable | Target | Where |
|---|---|---|
| Topic checklist | done | this file |
| JS + React revision guide | concise | end of Day 2 and Day 3 files |
| Mixed interview questions with answers | 40+ (48 provided) | `08-Question-Bank.md` |
| JavaScript coding exercises | 15+ | `06-Practice-Exercises.md` (J1-J16) |
| React coding/debugging exercises | 5+ | `06-Practice-Exercises.md` (R1-R6) |
| Architecture/scenario questions | 5+ | `06-Practice-Exercises.md` (A1-A6) |
| Final mock with evaluation | 1 | live in chat; template in `09-Mock-Interviews.md` |

## Progress log (I update this in chat)

| Date | Done | Weak areas | Next |
|---|---|---|---|
| 14 Oct | files generated | not assessed yet | Day 1 blocks + J/O exercises |
