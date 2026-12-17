# Interview Question Bank (48 questions with answers)

Method: read the question, answer **aloud in 60-90 seconds**, then compare. These are practice questions for the listed technologies, not confirmed Star Health questions.

Difficulty: E = easy, M = medium, H = hard.

---

## JavaScript (Q1-Q18)

**Q1 (E). var vs let vs const?**
`var` is function-scoped, hoisted with `undefined`, redeclarable. `let`/`const` are block-scoped, hoisted but in the TDZ. `const` prevents reassignment of the binding, not mutation of the object. Default to `const`.

**Q2 (E). What is hoisting? Is `let` hoisted?**
Declarations are registered in the creation phase before execution. `var` -> `undefined`; function declarations fully; `let/const/class` -> hoisted but uninitialised (TDZ), so early access throws `ReferenceError`.

**Q3 (M). What is a closure? Give a practical use.**
A function plus a reference to its lexical environment, so it can access outer variables after the outer function returns. Uses: private state, factories (premium calculator), memoisation, debounce/throttle, event handlers, React hooks.

**Q4 (M). Closure in a `var` loop with `setTimeout`: output and fixes.**
Prints the final value because one shared binding. Fix with `let`, an IIFE, or `setTimeout(fn, delay, i)`.

**Q5 (M). How is `this` determined?**
`new` > explicit (`call/apply/bind`) > implicit (`obj.fn()`) > default (undefined in strict, global otherwise). Arrow functions use lexical `this` and can't be rebound.

**Q6 (M). call vs apply vs bind?**
`call(thisArg, a, b)` and `apply(thisArg, [a, b])` invoke immediately; `bind` returns a new function with fixed `this` (and optional preset args).

**Q7 (M). Explain the prototype chain and `class` under the hood.**
Objects link to a prototype; property lookup walks the chain to `null`. `class` is syntax sugar over constructor functions and `prototype`; `extends` sets up the chain; `super` calls the parent. Methods are shared on the prototype, fields are per instance.

**Q8 (M). Shallow vs deep copy. Ways to deep copy?**
Shallow copies top level only (nested objects shared). Deep: `structuredClone` (no functions), `JSON` trick (loses Dates, undefined, functions, cycles), lodash `cloneDeep`, custom recursion with a `WeakMap` for cycles.

**Q9 (M). Event loop, microtasks and macrotasks.**
One call stack; async callbacks wait in queues. After the stack empties the loop drains all microtasks (promise reactions, `await`, `queueMicrotask`), may render, then takes the next macrotask (timers, events, I/O).

**Q10 (M). Does `fetch` reject on a 404/500?**
No. It rejects only on network failure/abort. Check `res.ok` and throw.

**Q11 (M). `Promise.all` vs `allSettled` vs `race` vs `any`.**
All: fail-fast, values in order. AllSettled: never rejects, statuses. Race: first settle. Any: first fulfil, `AggregateError` if all reject.

**Q12 (H). Why doesn't `await` inside `forEach` work? Fix?**
`forEach` ignores callback return values (promises), so it doesn't wait. Use `for...of` with `await` for sequential, or `await Promise.all(arr.map(async ...))` for parallel.

**Q13 (M). Debounce vs throttle.**
Debounce fires after activity stops (search input). Throttle limits to once per interval (scroll). Both use closures and timers.

**Q14 (M). What is currying and when is it useful?**
Transforming `f(a,b,c)` into `f(a)(b)(c)`. Useful for partial application and reusable configured functions (`const withGst = add(18)`).

**Q15 (M). ES modules vs CommonJS.**
ESM: static `import/export`, live bindings, async loading, tree-shakable, top-level await. CJS: dynamic `require`, synchronous, exports copies, no static analysis. Dynamic `import()` enables code splitting.

**Q16 (H). How do memory leaks occur in JS and how do you find them?**
Forgotten timers/listeners, accidental globals, closures holding large data, detached DOM nodes, unbounded caches. Find with DevTools heap snapshots (compare), allocation timeline, Performance monitor; fix with cleanup, `WeakMap`, limits.

**Q17 (H). Explain `[] + {}`, `[] == false`, `typeof null`.**
`[] + {}` -> `"[object Object]"` (both converted to strings). `[] == false` -> true via coercion (`"" == 0`). `typeof null` -> `"object"` (historical bug).

**Q18 (H). Implement a polyfill for `bind` (or `Promise.all`) and explain edge cases.**
See J6/J5. Edge cases: `new` on bound function, partial args, non-function `this`, ordering of results, empty input, non-promise values.

---

## React (Q19-Q32)

**Q19 (E). What is the Virtual DOM?**
A lightweight JS representation of the UI. React diffs the new tree against the old one and applies the minimal real DOM updates.

**Q20 (M). How does reconciliation work?**
Compares element types at each position (different type -> remount, same -> update), uses keys for list identity, O(n) heuristics. Fiber splits work into interruptible units.

**Q21 (M). What triggers a re-render? Does it update the DOM?**
State change, parent re-render, context change. A re-render re-executes the component and diffs; the DOM only changes where output differs.

**Q22 (M). Why does `setCount(count + 1)` twice add only 1?**
State is a snapshot per render; both calls use the same `count`. Use `setCount(c => c + 1)`.

**Q23 (M). Explain the `useEffect` dependency array.**
No array: every render. `[]`: mount only. `[a]`: when `a` changes (`Object.is`). Include everything reactive used inside; cleanup runs before the next effect and on unmount.

**Q24 (H). What is a stale closure in React? Fixes?**
An effect/callback reads values from an old render. Fix with functional updates, correct deps, or a ref for the latest value.

**Q25 (M). `useMemo` vs `useCallback` vs `React.memo`.**
`useMemo` caches a value, `useCallback` caches a function identity, `React.memo` skips re-rendering a component when props are shallow-equal. They only help if references are stable and the work is real.

**Q26 (M). useState vs useRef vs useReducer.**
State triggers re-render; ref persists mutable data without re-render (DOM nodes, timers); reducer handles complex related transitions with a pure function.

**Q27 (M). Controlled vs uncontrolled components.**
Controlled: React state drives the value (validation, dynamic UI). Uncontrolled: DOM holds value (refs/FormData), fewer renders.

**Q28 (M). Why are keys needed? Problem with index keys?**
Keys identify items across renders. Index keys misattribute state/DOM when items are reordered, inserted or deleted. Changing the key remounts and resets state.

**Q29 (M). Context problems and alternatives.**
All consumers re-render when the value changes. Split contexts, memoise the value, or use selector-based stores (Redux Toolkit, Zustand). Use React Query for server state.

**Q30 (M). What do error boundaries catch?**
Render/lifecycle errors in descendants. Not event handlers, async code, SSR, or the boundary itself. Must be a class (or `react-error-boundary`).

**Q31 (M). How does `React.lazy` + `Suspense` implement code splitting?**
`lazy(() => import(...))` creates a separate chunk loaded on first render; Suspense shows a fallback while loading; wrap with an error boundary for load failures.

**Q32 (H). Diagnose a slow React page.**
Profile (React DevTools Profiler + Chrome Performance), find unnecessary re-renders and long tasks; fix with state colocation, memoisation with stable props, virtualisation, code splitting, `useDeferredValue/useTransition`, debouncing, moving heavy compute off the main thread.

---

## Architecture: MFE, monorepo, npm, Module Federation (Q33-Q41)

**Q33 (E). What is a micro-frontend and when would you avoid it?**
Independently built and deployed frontend slices owned by teams. Avoid for small teams/apps where the complexity outweighs the benefits.

**Q34 (M). Compare iframe, Web Components and Module Federation.**
iframe: strongest isolation, poor UX/perf. Web Components: framework-agnostic with style encapsulation. Module Federation: runtime sharing of code/deps, seamless UX, bundler-coupled, same JS realm.

**Q35 (M). How do micro-frontends communicate?**
URL/query params, props at mount, custom events/event bus, shell-provided services (auth, analytics), backend as source of truth. Avoid global shared mutable state.

**Q36 (M). Explain host, remote, exposes, shared, singleton.**
Host consumes; remote publishes `remoteEntry.js` and `exposes` modules; `shared` negotiates dependencies at runtime; `singleton` ensures one instance (required for React).

**Q37 (H). A remote is down. What should the user see?**
An error boundary fallback for that widget only, retries with timeout, monitoring/alert, feature-flag kill switch; critical flows never depend on non-critical remotes.

**Q38 (M). Monorepo vs polyrepo.**
Monorepo: shared code, atomic changes, consistent tooling; needs boundary enforcement and affected builds. Polyrepo: autonomy, simple CI per repo; versioning drift and duplicated tooling.

**Q39 (M). Nx vs Turborepo?**
Both do task graph + local/remote caching + affected runs. Nx adds generators, module-boundary lint rules, plugins and deeper project graph; Turborepo is lighter and script-oriented.

**Q40 (M). `npm install` vs `npm ci`; role of lockfile; semver `^` vs `~`.**
`npm ci` installs exactly from the lockfile, clean, fails on mismatch (CI). Lockfile pins the full tree with integrity hashes. `^1.2.3` allows minor/patch, `~1.2.3` only patch.

**Q41 (H). How do you protect against supply-chain attacks?**
Committed lockfile + `npm ci`, review lockfile diffs, `npm audit` + Dependabot/Renovate, provenance/signature checks, `--ignore-scripts` where possible, scoped private registry (prevents dependency confusion), minimal deps, 2FA for publishers, SBOM.

---

## Service workers, web, security, performance (Q42-Q48)

**Q42 (M). Service worker lifecycle and update handling.**
Register -> install (precache) -> waiting -> activate (clean old caches) -> controls fetch. New versions wait until old clients close, or `skipWaiting`. Do not long-cache `sw.js`; show an update prompt.

**Q43 (M). Caching strategies: when each?**
Cache-first for hashed assets; network-first for fresh-ish data with offline fallback; stale-while-revalidate for non-critical content; network-only for payments/auth.

**Q44 (M). Service worker vs Web Worker.**
SW: network proxy, offline, push, lifetime independent of page. Web Worker: CPU offloading, tied to the page, no network interception.

**Q45 (M). CORS: what is a preflight?**
For non-simple requests the browser first sends `OPTIONS` to ask whether the cross-origin request is allowed. The server must reply with matching `Access-Control-Allow-*` headers; with credentials the origin can't be `*`.

**Q46 (M). XSS vs CSRF and mitigations.**
XSS: attacker script in your page -> escape/sanitise, CSP, HttpOnly cookies. CSRF: forged authenticated request from another site -> SameSite cookies, CSRF tokens, Origin checks.

**Q47 (M). Where do you store auth tokens?**
Prefer HttpOnly Secure SameSite cookies (with CSRF protection) or in-memory access tokens with refresh via cookie. localStorage is readable by any XSS.

**Q48 (M). Core Web Vitals and how to improve them.**
LCP <= 2.5 s (optimise hero image, preload, SSR/CDN, less blocking JS), INP <= 200 ms (break long tasks, reduce JS, memoise), CLS <= 0.1 (set image dimensions, reserve space, font strategy).

---

## Bonus rapid-fire (one-liners)

- Why `defer` vs `async`? defer keeps order and runs after parsing; async runs ASAP unordered.
- What causes reflow? Geometry changes or reading layout after writes.
- What is tree shaking? Dead-code elimination of unused ESM exports.
- 401 vs 403? Not authenticated vs not authorised.
- What is idempotency? Repeating the call has the same effect (important for payments).
- What is a BFF? Backend-for-frontend: an API layer tailored to the UI, often holding sessions/tokens.
- Webpack vs Vite? Bundle-first vs native-ESM dev server; both can code split and tree-shake in prod.
- Why `peerDependencies` in a UI library? So the host app provides a single React copy.
