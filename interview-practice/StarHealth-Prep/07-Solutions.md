# Solutions (open only AFTER attempting 06-Practice-Exercises.md)

---

## Part A: Output prediction

**O1** Output: `undefined`, then `undefined`.
- `foo` is hoisted fully, and at call time `bar` is still `undefined`, so `typeof bar` returns the string `"undefined"` (the console shows it as `undefined`).
- Second line: `bar` is the `var` hoisted as `undefined`; the function expression is assigned only later.

**O2** `ReferenceError: Cannot access 'a' before initialization`. The inner `let a` shadows the outer one for the whole block and is in the TDZ at the `console.log`.

**O3** `undefined`, `undefined`. `var v` is hoisted to function scope (initialised to `undefined`) even though the `if` never runs, so it shadows the global.

**O4** `[3, 4, 5]`. `i` is shared (`var`, ends at 3); `j` is per-iteration (0,1,2). So `3+0, 3+1, 3+2`.

**O5** `Neha`, `Raj`, `TypeError`. In strict mode `g()` has `this === undefined`, so reading `.name` throws a TypeError.

**O6** `1 undefined 2`. `o.f()()`: arrow captures `this` of `f` call (`o`). `o.g` arrow: `this` is the outer/global `this`, so `.a` is `undefined`. `o.f.call({a:2})()` arrow captures the call's `this` = `{a:2}`.

**O7** `1`, then `1 10 false true`.
- After deleting own `x`, lookup goes to old `A.prototype.x = 1`.
- Reassigning `A.prototype` doesn't affect existing instances (still linked to old prototype). `b` links to the new one (`x: 10`).
- `a instanceof A` checks whether `A.prototype` (new object) is in `a`'s chain: false. `b`: true.

**O8** `[1,2,3] [1,2] [1,2] "string" true`. Spread is shallow so `c1.list` is the same array as `orig.list`; JSON and `structuredClone` copies are independent. JSON turns Date into an ISO string; `structuredClone` keeps a Date.

**O9** `1 6 3 4 2 5`. Sync, then both microtasks (3 then its chained 4), then timers in order.

**O10** `start`, `a1`, `b`, `end`, `a2`. `a()` runs synchronously until `await`; `b()` runs sync (logs `b`) and returns a promise; the continuation after `await` is a microtask that runs after the main script finishes.

**O11** `20`. `1 -> 2 -> throw 2 -> catch returns 20 -> finally's return value (99) is ignored -> then logs 20`.

**O12** The ten values are: `""` (empty string), `"[object Object]"`, `"12"`, `2`, `2`, `true`, `true`, `false`, `false`, `"object"`. In the console the first one appears as an empty gap before `[object Object] 12 2 2 true true false false object`. Notes: `[] + []` is `""`; `"3" - 1` coerces to number; `[] == false` -> `"" == 0` -> true; `typeof null` is a legacy `"object"`.

**O13** `done`, `1`, `2`, `3`. `forEach` doesn't wait for async callbacks; each continuation runs as a microtask after sync code.

**O14** `AggregateError [1, 2]` and `fast`.

---

## Part B: JavaScript coding

### J1 debounce
```js
function debounce(fn, wait = 300, { leading = false } = {}) {
  let timer = null;
  function debounced(...args) {
    const callNow = leading && timer === null;
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      if (!leading) fn.apply(this, args);
    }, wait);
    if (callNow) fn.apply(this, args);
  }
  debounced.cancel = () => { clearTimeout(timer); timer = null; };
  return debounced;
}
```
O(1) per call. Edge cases: `this` and args forwarded; cancel on unmount.

### J2 throttle (leading + trailing)
```js
function throttle(fn, limit = 300) {
  let lastCall = 0, timer = null, lastArgs, lastThis;
  return function throttled(...args) {
    const now = Date.now();
    const remaining = limit - (now - lastCall);
    lastArgs = args; lastThis = this;
    if (remaining <= 0) {
      clearTimeout(timer); timer = null;
      lastCall = now;
      fn.apply(this, args);
    } else if (!timer) {
      timer = setTimeout(() => {
        lastCall = Date.now();
        timer = null;
        fn.apply(lastThis, lastArgs);
      }, remaining);
    }
  };
}
```

### J3 curry (with placeholder bonus)
```js
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) return fn.apply(this, args);
    return (...next) => curried.apply(this, [...args, ...next]);
  };
}
```
Placeholder version: use a `curry.placeholder = Symbol()` and merge `next` args into the placeholder slots. Limitation: `fn.length` ignores default/rest params.

### J4 memoize
```js
function memoize(fn, { resolver = (...a) => JSON.stringify(a), max = 500 } = {}) {
  const cache = new Map();
  return function (...args) {
    const key = resolver(...args);
    if (cache.has(key)) {
      const v = cache.get(key);
      cache.delete(key); cache.set(key, v);        // refresh recency (LRU)
      return v;
    }
    const result = fn.apply(this, args);
    cache.set(key, result);
    if (cache.size > max) cache.delete(cache.keys().next().value);  // evict oldest
    return result;
  };
}
```
Unbounded caches leak; the max size bounds memory. For object keys without serialisation use `WeakMap`. Only memoise pure functions.

### J5 Promise.all
```js
function myPromiseAll(iterable) {
  return new Promise((resolve, reject) => {
    const items = Array.from(iterable);
    const results = new Array(items.length);
    let remaining = items.length;
    if (remaining === 0) return resolve(results);
    items.forEach((item, i) => {
      Promise.resolve(item).then((val) => {
        results[i] = val;
        if (--remaining === 0) resolve(results);
      }, reject);                       // first rejection rejects the whole
    });
  });
}
```
Order is preserved by index, not completion order. `Promise.resolve` wraps non-promises. O(n).

### J6 myBind
```js
Function.prototype.myBind = function (thisArg, ...boundArgs) {
  if (typeof this !== "function") throw new TypeError("Bind must be called on a function");
  const target = this;
  function bound(...callArgs) {
    // if called with `new`, `this` is an instance of bound -> ignore thisArg
    const ctx = this instanceof bound ? this : thisArg;
    return target.apply(ctx, [...boundArgs, ...callArgs]);
  }
  if (target.prototype) bound.prototype = Object.create(target.prototype);
  return bound;
};
```

### J7 deepClone
```js
function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== "object") return value;       // primitives & functions by reference
  if (seen.has(value)) return seen.get(value);                         // circular refs
  if (value instanceof Date) return new Date(value);
  if (value instanceof RegExp) return new RegExp(value.source, value.flags);
  if (value instanceof Map) {
    const m = new Map(); seen.set(value, m);
    value.forEach((v, k) => m.set(deepClone(k, seen), deepClone(v, seen)));
    return m;
  }
  if (value instanceof Set) {
    const s = new Set(); seen.set(value, s);
    value.forEach((v) => s.add(deepClone(v, seen)));
    return s;
  }
  const out = Array.isArray(value) ? [] : Object.create(Object.getPrototypeOf(value));
  seen.set(value, out);
  Reflect.ownKeys(value).forEach((k) => { out[k] = deepClone(value[k], seen); });
  return out;
}
```
O(n) in the number of nodes. In production prefer `structuredClone` (or `lodash.cloneDeep`).

### J8 myNew and once
```js
function myNew(Ctor, ...args) {
  const obj = Object.create(Ctor.prototype);
  const result = Ctor.apply(obj, args);
  return result !== null && (typeof result === "object" || typeof result === "function") ? result : obj;
}
function once(fn) {
  let called = false, result;
  return function (...args) {
    if (!called) { called = true; result = fn.apply(this, args); }
    return result;
  };
}
```

### J9 flatten
```js
// recursive
function flatten(arr, depth = Infinity) {
  return arr.reduce((acc, v) => (Array.isArray(v) && depth > 0 ? acc.concat(flatten(v, depth - 1)) : acc.concat(v)), []);
}
// iterative (stack), full flatten
function flattenIter(arr) {
  const stack = [...arr], out = [];
  while (stack.length) {
    const v = stack.pop();
    Array.isArray(v) ? stack.push(...v) : out.push(v);
  }
  return out.reverse();
}
```

### J10 pipeAsync
```js
const pipeAsync = (...fns) => (input) => fns.reduce((p, fn) => p.then(fn), Promise.resolve(input));
```
`p.then(fn)` handles both sync and promise-returning functions; errors propagate down the chain.

### J11 Array polyfills
```js
Array.prototype.myMap = function (cb, thisArg) {
  if (typeof cb !== "function") throw new TypeError(cb + " is not a function");
  const out = new Array(this.length);
  for (let i = 0; i < this.length; i++) if (i in this) out[i] = cb.call(thisArg, this[i], i, this);
  return out;
};
Array.prototype.myFilter = function (cb, thisArg) {
  if (typeof cb !== "function") throw new TypeError(cb + " is not a function");
  const out = [];
  for (let i = 0; i < this.length; i++) if (i in this && cb.call(thisArg, this[i], i, this)) out.push(this[i]);
  return out;
};
Array.prototype.myReduce = function (cb, ...init) {
  if (typeof cb !== "function") throw new TypeError(cb + " is not a function");
  let i = 0, acc;
  if (init.length) acc = init[0];
  else {
    while (i < this.length && !(i in this)) i++;
    if (i >= this.length) throw new TypeError("Reduce of empty array with no initial value");
    acc = this[i++];
  }
  for (; i < this.length; i++) if (i in this) acc = cb(acc, this[i], i, this);
  return acc;
};
```
Using `...init` distinguishes "no initial value" from `undefined` passed explicitly.

### J12 retry with backoff
```js
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function retry(fn, { retries = 3, baseDelay = 200 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try { return await fn(attempt); }
    catch (err) {
      lastErr = err;
      if (attempt === retries) break;
      const delay = baseDelay * 2 ** attempt + Math.random() * 100; // jitter avoids thundering herd
      await sleep(delay);
    }
  }
  throw lastErr;
}
```
Only retry idempotent operations (GET, or POST with idempotency key). Don't retry 4xx errors.

### J13 promise pool
```js
async function runPool(tasks, limit) {
  const results = new Array(tasks.length);
  let next = 0;
  async function worker() {
    while (next < tasks.length) {
      const i = next++;                         // safe: single-threaded
      results[i] = await tasks[i]();
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));
  return results;
}
```
Rejection of any task rejects the pool (use try/catch inside the worker for allSettled-style behaviour).

### J14 LRU cache O(1)
```js
class LRUCache {
  constructor(capacity) { this.capacity = capacity; this.map = new Map(); }
  get(key) {
    if (!this.map.has(key)) return -1;
    const v = this.map.get(key);
    this.map.delete(key); this.map.set(key, v);        // move to most-recent
    return v;
  }
  put(key, value) {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value); // least-recent
  }
}
```
`Map` preserves insertion order, giving O(1) operations. (The classic alternative is a hash map + doubly linked list.)

### J15 EventEmitter
```js
class EventEmitter {
  #events = new Map();
  on(name, fn) {
    if (!this.#events.has(name)) this.#events.set(name, new Set());
    this.#events.get(name).add(fn);
    return () => this.off(name, fn);
  }
  off(name, fn) { this.#events.get(name)?.delete(fn); }
  once(name, fn) {
    const wrapper = (...args) => { this.off(name, wrapper); fn.apply(this, args); };
    return this.on(name, wrapper);
  }
  emit(name, ...args) {
    [...(this.#events.get(name) ?? [])].forEach((fn) => fn.apply(this, args)); // copy: safe if handlers unsubscribe
    return this.#events.has(name);
  }
}
```

### J16 allSettled and race
```js
function myAllSettled(iterable) {
  return Promise.all(
    Array.from(iterable, (p) =>
      Promise.resolve(p).then(
        (value) => ({ status: "fulfilled", value }),
        (reason) => ({ status: "rejected", reason })
      )
    )
  );
}
function myRace(iterable) {
  return new Promise((resolve, reject) => {
    for (const p of iterable) Promise.resolve(p).then(resolve, reject);
  });
}
```

---

## Part C: React

### R1 Stale closure
Why: the effect runs once (`[]`), so the interval callback closes over the first render where `seconds === 0`. Every tick calls `setSeconds(0 + 1)`.
Fixes:
```jsx
// 1) functional update (best)
setInterval(() => setSeconds(s => s + 1), 1000);
// 2) include dep (interval is cleared and recreated each second)
useEffect(() => { const id = setInterval(() => setSeconds(seconds + 1), 1000); return () => clearInterval(id); }, [seconds]);
// 3) ref to latest
const ref = useRef(seconds); ref.current = seconds;
useEffect(() => { const id = setInterval(() => setSeconds(ref.current + 1), 1000); return () => clearInterval(id); }, []);
```
With `[seconds]` the interval is torn down and re-created each tick (works but wasteful and drifts); a `setTimeout` per render is effectively what happens.

### R2 Race condition and other bugs
Bugs:
1. No cancellation/ignore: older, slower responses can overwrite newer ones (race).
2. No `AbortController`/cleanup; setState after unmount.
3. No debounce: a request on every keystroke.
4. No loading state; no error state; `r.ok` is not checked.
5. Missing `key` on list items.
6. Query isn't URL-encoded (`encodeURIComponent`).
7. Empty query still fetches; no empty-state UI; input has no label (a11y).

Fix:
```jsx
function HospitalSearch() {
  const [q, setQ] = useState("");
  const debounced = useDebounce(q, 300);
  const [state, setState] = useState({ status: "idle", data: [], error: null });

  useEffect(() => {
    if (!debounced.trim()) { setState({ status: "idle", data: [], error: null }); return; }
    const ctrl = new AbortController();
    setState(s => ({ ...s, status: "loading", error: null }));
    fetch(`/api/hospitals?q=${encodeURIComponent(debounced)}`, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(data => setState({ status: "success", data, error: null }))
      .catch(err => { if (err.name !== "AbortError") setState({ status: "error", data: [], error: err }); });
    return () => ctrl.abort();
  }, [debounced]);

  return (
    <section>
      <label htmlFor="q">Search hospitals</label>
      <input id="q" value={q} onChange={e => setQ(e.target.value)} />
      {state.status === "loading" && <p role="status">Searching...</p>}
      {state.status === "error" && <p role="alert">Could not load hospitals.</p>}
      {state.status === "success" && state.data.length === 0 && <p>No hospitals found.</p>}
      <ul>{state.data.map(h => <li key={h.id}>{h.name}</li>)}</ul>
    </section>
  );
}
```

### R3 Custom hooks
```jsx
function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    if (typeof window === "undefined") return initial;           // SSR-safe
    try {
      const raw = window.localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : initial;
    } catch { return initial; }                                  // corrupted JSON / blocked storage
  });
  useEffect(() => {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota/private mode */ }
  }, [key, value]);
  return [value, setValue];
}
```
Don't use localStorage for: auth tokens (XSS-readable), PII/health data, large data (use IndexedDB), anything the server must trust, cross-tab sync without a `storage` event listener.

### R4 Performance fixes
Problems:
- `key={Math.random()}`: every render remounts all rows (worst bug). Use `claim.id`.
- Filtering recalculated every render, including for unrelated state; wrap in `useMemo`.
- `style={{...}}` and `onSelect={() => ...}` are new each render, defeating `React.memo`.
- 5,000 DOM rows: virtualise.
- Typing blocks the UI: lower priority of the filtering with `useDeferredValue`/`useTransition` or debounce.

```jsx
const ClaimRow = React.memo(function ClaimRow({ claim, onSelect, selected }) { /* ... */ });
const rowStyle = { padding: 8 };                      // hoisted constant

function Claims({ claims }) {
  const [filter, setFilter] = useState("");
  const deferred = useDeferredValue(filter);
  const [selected, setSelected] = useState(null);
  const visible = useMemo(() => {
    const f = deferred.toLowerCase();
    return claims.filter(c => c.name.toLowerCase().includes(f));
  }, [claims, deferred]);
  const handleSelect = useCallback((id) => setSelected(id), []);
  return (<>
    <input value={filter} onChange={e => setFilter(e.target.value)} />
    <VirtualList items={visible} rowHeight={48} renderRow={(c) =>
      <ClaimRow key={c.id} claim={c} style={rowStyle} onSelect={handleSelect} selected={selected === c.id} />} />
  </>);
}
// ClaimRow calls onSelect(claim.id) itself, so the callback identity stays stable.
```
Measure: React DevTools Profiler ("Why did this render?", highlight updates), Chrome Performance panel for long tasks/INP, compare before/after commit durations.

### R5 Bugs in Cart
1. Hook after an early `return` (conditional hook order). Hooks must be before any return.
2. `useEffect` without deps runs after every render and sets state each time: derive `total` during render (`useMemo`) instead of an effect + state (redundant state).
3. `items.push` mutates state and `setItems(items)` has the same reference -> no re-render.
4. `onClick={add(i)}` calls `add` during render (infinite loop/side effects); should be `onClick={() => add(i)}`.
5. And `add(i)` would re-add the existing item (logic bug); likely wanted an "add" button elsewhere.
6. `key={idx}` unstable for dynamic lists; use a unique id.
7. `<p>` directly inside `<ul>` is invalid HTML; move it out.
8. Returning `null` silently at 100 items is poor UX.
Fixed core:
```jsx
const [items, setItems] = useState([]);
const total = useMemo(() => items.reduce((s, i) => s + i.price, 0), [items]);
const add = useCallback((item) => setItems(prev => [...prev, item]), []);
if (items.length > 100) return <p>Cart is full</p>;   // after all hooks
```

### R6 PolicyList
```jsx
function PolicyList() {
  const [state, setState] = useState({ status: "loading", data: [], error: null });
  const [query, setQuery] = useState("");
  const [attempt, setAttempt] = useState(0);
  const debounced = useDebounce(query, 250);

  useEffect(() => {
    const ctrl = new AbortController();
    setState(s => ({ ...s, status: "loading", error: null }));
    fetch("/api/policies", { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(data => setState({ status: "success", data, error: null }))
      .catch(err => { if (err.name !== "AbortError") setState({ status: "error", data: [], error: err }); });
    return () => ctrl.abort();
  }, [attempt]);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return q ? state.data.filter(p => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)) : state.data;
  }, [state.data, debounced]);

  return (
    <section aria-labelledby="pl">
      <h2 id="pl">Your policies</h2>
      <label htmlFor="search">Search</label>
      <input id="search" value={query} onChange={e => setQuery(e.target.value)} />
      {state.status === "loading" && <p role="status">Loading policies...</p>}
      {state.status === "error" && (
        <div role="alert">Failed to load. <button onClick={() => setAttempt(a => a + 1)}>Retry</button></div>
      )}
      {state.status === "success" && filtered.length === 0 && <p>No policies found.</p>}
      <ul>{filtered.map(p => <PolicyItem key={p.id} policy={p} />)}</ul>
    </section>
  );
}
const PolicyItem = React.memo(({ policy }) => <li>{policy.name} ({policy.id})</li>);
```
Points to say aloud: single state machine for status, abort on cleanup, retry via state trigger, memoised filter, stable keys, accessible roles, debounce only the filter (data fetched once).

---

## Part D: Architecture (model answers)

### A1 Portal design
- **Requirements**: 6 teams, independent releases, strict payment/PII security, mobile-heavy users, SEO for marketing/quote pages.
- **Decomposition** by business domain (not by UI layer): shell, onboarding/KYC, quote & purchase, payments, policy, claims, dashboard; shared packages: design system, api-client, auth SDK, analytics, i18n.
- **Integration**: runtime with Module Federation (React remotes) orchestrated by a shell; marketing/SEO pages via SSR/SSG outside the MFE shell. Payments may use a hosted gateway page/iframe (PCI scope).
- **Routing**: shell owns top-level paths (`/quote/*`, `/claims/*`), each remote owns its subtree with base path; deep links work.
- **Communication**: URL + props + typed event contracts; shell exposes `session` and `analytics`; no shared mutable global store.
- **Shared concerns**: design system as versioned package; React/ReactDOM/router singletons with a supported range governed by a platform team.
- **Auth**: shell handles OIDC/BFF session, remotes call APIs with the session; backend enforces authorisation.
- **Deployment**: each remote has its own pipeline to the CDN, contract tests, canary + instant rollback via a runtime manifest; `remoteEntry.js` no-cache.
- **Failures**: error boundary per remote, fallback UI, kill switches, monitoring tagged by MFE and version.
- **Trade-offs/when not**: if a team of <10 devs or one release train, use a modular monolith in a monorepo; MFE costs governance, duplication, testing complexity. Measure bundle size, LCP per MFE and release lead time.

### A2 "Invalid hook call" / remote not loading
Likely causes: two React copies (`singleton` missing or ranges disjoint), host/remote different React or react-dom versions, remote bundled React instead of sharing, missing async bootstrap (eager consumption error), stale cached `remoteEntry.js` pointing to deleted chunks, wrong `publicPath`, remote URL changed/CORS/CSP block, remote deployed with an incompatible exposed contract.
Investigation: DevTools Network (remoteEntry status/cache headers, chunk 404s), Console (shared version warnings), `npm ls react`, compare shared scopes (`__webpack_share_scopes__`), bundle analyzer for duplicate React, check deploy timeline.
Fixes: `singleton: true` + `requiredVersion` + `strictVersion` for React/router, same major in all apps (lint check in CI), async bootstrap, `no-cache` for `remoteEntry.js`, hashed immutable chunks and retention of previous chunks for N days, error boundary with reload prompt, contract tests, canary rollout.

### A3 Monorepo
```
apps/ shell, onboarding, quote, payments, policy, claims, dashboard
packages/ design-system, api-client, auth, analytics, utils, eslint-config, tsconfig, test-utils
```
- npm/pnpm workspaces for linking; Nx or Turborepo for task graph, caching, affected runs.
- Boundaries: Nx tags (`scope:claims`, `type:app|ui|data`) + `enforce-module-boundaries`; apps never import apps; packages never import apps; public API via `index.ts` only (deep imports banned).
- Affected CI: `nx affected -t lint test build --base=origin/main` / turbo filter; remote cache; parallelism; only deploy affected apps; shard e2e tests.
- Versioning: design system semver with changesets + changelog + deprecation policy; apps consume `workspace:*`; breaking changes migrated via codemods in the same PR.
- Keep CI < 10 min: caching, affected, test sharding, avoiding rebuilding the world, split slow e2e to nightly + critical-path on PR.
- CODEOWNERS per directory; renovate for dependency updates.

### A4 Offline/unstable networks for claim documents
- Precache shell; offline page; SWR for reference data (hospital list, forms).
- Claim wizard saves draft to IndexedDB after each step (not localStorage), survives refresh/crash.
- Uploads: chunked/resumable (tus or multipart with offsets), client-side image compression, progress UI, retry with exponential backoff + jitter, resume on reconnect; Background Sync where supported, with in-app fallback queue.
- Each submission carries an **idempotency key** so retries do not create duplicate claims; server returns the existing result.
- Never cache or replay: payment requests, OTP/login, tokens, personal health documents in shared caches. Clear caches/IndexedDB on logout; encrypt sensitive drafts or keep them minimal; expiry on drafts.
- UX: online/offline banner, clear queued state ("will upload when you're online"), manual retry, no silent data loss.
- Monitoring: track failed uploads, retry counts, SW errors.

### A5 Deployment and caching
| Asset | Header | Why |
|---|---|---|
| `index.html` | `no-cache` (revalidate, ETag) | points to current hashed assets |
| `remoteEntry.js` | `no-cache` or very short TTL | entry pointing to current chunks |
| hashed JS/CSS/images | `max-age=31536000, immutable` | content-hash in filename |
| `sw.js` | `no-cache` | updates must be discovered |
| API | `no-store` for private data | privacy |
- Keep previous versions' chunks on CDN for several days (users with old HTML).
- Rollback: repoint manifest/`latest` alias, purge CDN for entry files only.
- Canary: manifest service returns different remote URLs per cohort/flag.
- Version skew: backward-compatible exposed contracts, semver, contract tests, fallback UI + prompt to reload on chunk load failure.
- Deploy order: upload new chunks first, then update entry pointer (atomic switch).

### A6 Auth across MFEs
- Shell does login via OIDC Authorization Code + PKCE, or a BFF issuing an **HttpOnly Secure SameSite** session cookie (preferred; token never in JS).
- Remotes use a shared `auth` SDK/api-client from the shell (singleton) to make API calls; they never handle credentials.
- Refresh: silent refresh/rotating refresh tokens handled centrally; queue requests during refresh; on failure, redirect to login.
- Logout propagation: shell clears session and broadcasts via `BroadcastChannel`/`storage` event; all tabs and remotes reset state; backend revokes the session.
- RBAC: roles/permissions from the session claims; UI hides actions, **server enforces**.
- Risks: XSS in any remote affects all (same origin) -> CSP, dependency scanning, code review, allowlist of remote origins; CSRF with cookies -> SameSite + CSRF tokens; token leakage -> no localStorage; clickjacking -> frame-ancestors; session fixation; PII in logs/URLs.
