# Day 2: Event Loop, Promises, Async, Functional Patterns, Modules, Memory (4.5 h)

| Time | Block | Topic |
|---|---|---|
| 0:00-0:50 | C1 | Event loop, microtasks vs macrotasks |
| 0:50-1:40 | C2 | Promises, chaining, async/await, errors, combinators |
| 1:40-1:50 | | Break |
| 1:50-2:30 | C3 | HOFs, debounce, throttle, currying, memoization |
| 2:30-3:00 | C4 | ES modules, CommonJS, dynamic import |
| 3:00-3:25 | C5 | Memory, GC, leaks |
| 3:25-4:30 | C6 | Exercises (J1-J5, J9-J16, O9-O14), mock round 1 (JS) |

---

## C1. Event loop

### Concept
JavaScript is single-threaded: one call stack. Async work (timers, network, DOM events) is handled by browser/Node APIs outside the engine. When finished, their callbacks are queued.

Components:
- **Call stack**: synchronous code.
- **Web APIs**: `setTimeout`, `fetch`, DOM events (run outside the stack).
- **Macrotask (task) queue**: `setTimeout`, `setInterval`, DOM events, I/O, `MessageChannel`.
- **Microtask queue**: Promise `.then/.catch/.finally` callbacks, `await` continuations, `queueMicrotask`, `MutationObserver`.

### Loop algorithm
1. Run the current script (a macrotask) until the stack is empty.
2. **Drain the whole microtask queue** (including microtasks queued by microtasks).
3. Browser may render (style, layout, paint; `requestAnimationFrame` runs just before paint).
4. Take the next macrotask. Repeat.

So microtasks always run before the next macrotask. A microtask that keeps re-queueing itself can starve rendering and timers.

### Example

```js
console.log("1 sync");
setTimeout(() => console.log("2 timeout"), 0);
Promise.resolve().then(() => console.log("3 micro"));
queueMicrotask(() => console.log("4 micro2"));
(async () => {
  console.log("5 async start");
  await null;
  console.log("6 after await");
})();
console.log("7 sync end");
```
Output:
```
1 sync
5 async start
7 sync end
3 micro
4 micro2
6 after await
2 timeout
```
Explanation: sync lines run first (`async` function body runs synchronously until the first `await`). Then microtasks in the order they were queued: `.then` (3), `queueMicrotask` (4), then the await continuation (6). The timer is a macrotask so it runs last. `setTimeout(...,0)` also has a minimum delay (~1-4 ms) and only fires when the stack is clear.

### Trickier example

```js
setTimeout(() => console.log("A"), 0);
Promise.resolve().then(() => {
  console.log("B");
  Promise.resolve().then(() => console.log("C"));
  setTimeout(() => console.log("D"), 0);
});
console.log("E");
```
Output: `E B C A D`. `C` is a microtask queued during microtask draining, so it runs before any timer. `A` was queued first among timers, `D` second.

### Common mistakes
- Believing `setTimeout(fn, 0)` runs "immediately".
- Heavy sync loops block the loop: UI freezes, click handlers delayed. Fix: chunk work (`setTimeout`/`requestIdleCallback`), Web Worker, or virtualization.
- Node-specific: `process.nextTick` runs before promise microtasks; `setImmediate` vs `setTimeout` order.

### Interview questions
1. (Easy) What is the event loop?
2. (Medium) Microtask vs macrotask, give examples.
3. (Medium) Predict output (example above).
4. (Hard) Why can too many microtasks freeze the page?
5. (Hard) How do you keep the UI responsive while processing 100k policy rows? (chunking, Web Worker, pagination/virtualization)

---

## C2. Promises, async/await, error handling

### Promise basics
A Promise has states **pending -> fulfilled | rejected** (settled is final). `.then(onFulfilled, onRejected)` always returns a **new promise**, enabling chaining. Handlers run as microtasks.

```js
fetch("/api/policy/1")
  .then(res => {
    if (!res.ok) throw new Error("HTTP " + res.status); // fetch does NOT reject on 404/500!
    return res.json();                                  // returning a value or promise continues the chain
  })
  .then(data => console.log(data))
  .catch(err => console.error(err))                     // catches any earlier rejection/throw
  .finally(() => console.log("done"));
```

Rules:
- Returning a value from `then` -> next `then` receives it. Returning a promise -> chain waits for it. Throwing -> skips to next `catch`.
- `catch` returns a resolved promise (unless it throws), so chain continues after `catch`.
- Forgetting `return` inside `then` breaks the chain (next `then` gets `undefined`).
- Unhandled rejections trigger `unhandledrejection` events (and crash Node by default).

### async/await
`async` functions always return a Promise. `await` pauses the function (not the thread) and resumes as a microtask.

```js
async function getClaim(id) {
  try {
    const res = await fetch(`/api/claims/${id}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    console.error(e);
    throw e;              // rethrow so caller can handle
  }
}
```

### Sequential vs parallel (very common interview point)
```js
// Sequential: ~ t1 + t2
const a = await getPolicy();
const b = await getClaims();
// Parallel: ~ max(t1, t2)
const [a2, b2] = await Promise.all([getPolicy(), getClaims()]);
```
`await` inside `forEach` does **not** wait (forEach ignores returned promises). Use `for...of` for sequential, `Promise.all(arr.map(...))` for parallel.

### Combinators

| Method | Resolves when | Rejects when | Result |
|---|---|---|---|
| `Promise.all` | all fulfil | first rejection (fail-fast) | array of values in input order |
| `Promise.allSettled` | all settle | never | array of `{status, value|reason}` |
| `Promise.race` | first settles (fulfil or reject) | first settles as rejection | that one outcome |
| `Promise.any` | first fulfils | all reject -> `AggregateError` | first value |

Use cases: `all` for dependent dashboard data (all required); `allSettled` for independent widgets (show what loaded); `race` for timeouts; `any` for fastest mirror/CDN.

```js
const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms));
const data = await Promise.race([fetch("/api/quote"), timeout(5000)]);
// Note: this doesn't cancel the fetch. Use AbortController for real cancellation.
```

Cancellation:
```js
const ctrl = new AbortController();
fetch(url, { signal: ctrl.signal }).catch(e => { if (e.name !== "AbortError") throw e; });
ctrl.abort();
```

### Output-based trap
```js
console.log("a");
setTimeout(() => console.log("b"), 0);
new Promise((res) => { console.log("c"); res(); }).then(() => console.log("d"));
console.log("e");
```
Output: `a c e d b` (the Promise executor runs synchronously!).

```js
Promise.resolve(1)
  .then(x => { throw new Error("boom"); })
  .then(() => console.log("skipped"))
  .catch(e => { console.log(e.message); return 5; })
  .then(v => console.log(v));
```
Output: `boom`, `5`.

### Interview questions
1. (Easy) What are the states of a Promise?
2. (Medium) `Promise.all` vs `allSettled` vs `race` vs `any`.
3. (Medium) Does `fetch` reject on HTTP 500? How do you handle it?
4. (Hard) Convert callbacks to promises (promisify). Implement `Promise.all` (J5).
5. (Hard) Run at most N requests concurrently (J13). Retry with exponential backoff (J12).

Follow-ups: What happens with `await` on a non-promise? Difference between `return await` and `return` inside try/catch? How do you avoid unhandled rejections? What is a "thenable"?

---

## C3. Higher-order functions, debounce, throttle, currying, memoization

A **higher-order function (HOF)** takes functions as arguments and/or returns a function. `map`, `filter`, `reduce`, `setTimeout`, and `useCallback`-style wrappers are HOFs. Functions are first-class values.

### Debounce
Run the function only after the caller has stopped calling for `wait` ms. Use: search-as-you-type (hospital/plan search), window resize, autosave.

```js
function debounce(fn, wait = 300) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}
```
Closure holds `timer`. Variants: leading edge (fire first call immediately), `cancel()` and `flush()` methods.

### Throttle
Run at most once per `limit` ms. Use: scroll handlers, resize, button spam.

```js
function throttle(fn, limit = 300) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= limit) {
      last = now;
      fn.apply(this, args);
    }
  };
}
```
Debounce = "wait until quiet". Throttle = "at a steady rate".

### Currying
Transform `f(a, b, c)` into `f(a)(b)(c)`, enabling partial application.

```js
function curry(fn) {
  return function curried(...args) {
    return args.length >= fn.length
      ? fn.apply(this, args)
      : (...more) => curried.apply(this, [...args, ...more]);
  };
}
const add3 = (a, b, c) => a + b + c;
const c = curry(add3);
c(1)(2)(3); c(1, 2)(3); c(1)(2, 3); // all 6
```
Note `fn.length` ignores default/rest params.

### Memoization
Cache results by arguments.

```js
function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}
const slowSquare = (n) => { for (let i = 0; i < 1e8; i++); return n * n; };
const fast = memoize(slowSquare);
```
Caveats: key strategy (JSON.stringify is slow/lossy), unbounded cache -> memory leak (use LRU or `WeakMap` for object keys), only for pure functions.

### compose / pipe
```js
const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);
const compose = (...fns) => (x) => fns.reduceRight((v, f) => f(v), x);
pipe(trim, toUpper, addGst)(input);
```

### Interview questions
1. (Easy) What is a higher-order function?
2. (Medium) Debounce vs throttle with use cases.
3. (Medium) Implement `curry`; what breaks with default params?
4. (Hard) Implement debounce with `cancel` and leading option; memoize with LRU (J1, J2, J3, J4, J14).

---

## C4. ES modules, CommonJS, dynamic imports

| | CommonJS (CJS) | ES Modules (ESM) |
|---|---|---|
| Syntax | `require()`, `module.exports` | `import` / `export` |
| Loading | synchronous, runtime | static analysis at parse time (async loading) |
| Bindings | copy of exported value | **live bindings** (read-only view) |
| `this` at top | `module.exports` | `undefined` |
| Tree shaking | hard | possible (static structure) |
| Top-level await | no | yes |
| Where | Node legacy | browsers, modern Node (`"type":"module"`) |

```js
// math.js (ESM)
export const PI = 3.14;
export default function area(r) { return PI * r * r; }
// app.js
import area, { PI } from "./math.js";
```
Live binding example: if the exporting module changes an exported `let`, importers see the update; in CJS they got a copy.

Circular imports: ESM handles them via live bindings (TDZ errors possible if used before initialization); CJS returns a partially filled `exports` object.

**Dynamic import** loads on demand, returns a Promise: the foundation of code splitting and Module Federation.
```js
button.onclick = async () => {
  const { generatePdf } = await import("./policyPdf.js"); // separate chunk
  generatePdf(policy);
};
```
Interview angles: why does tree shaking need ESM? What is the `sideEffects` flag? Interop between CJS and ESM (default export mismatch).

---

## C5. Memory management, GC, leaks

- Memory is allocated on declaration; **garbage collection** frees memory that is no longer **reachable** from roots (global object, call stack, active closures). Modern engines use mark-and-sweep (generational, incremental), not reference counting.
- Primitives live on the stack/inline; objects on the heap.

Common leaks:
1. Accidental globals.
2. Forgotten timers/intervals: `setInterval` never cleared.
3. Event listeners never removed (especially on `window`/`document`).
4. Closures capturing large objects.
5. Detached DOM nodes still referenced from JS.
6. Unbounded caches/arrays/Maps (use `WeakMap`/`WeakRef`, LRU).
7. React: effects without cleanup, setState after unmount patterns, subscriptions.

```js
// leak
useEffect(() => {
  const id = setInterval(poll, 1000);
  window.addEventListener("resize", onResize);
}, []);
// fix
useEffect(() => {
  const id = setInterval(poll, 1000);
  window.addEventListener("resize", onResize);
  return () => { clearInterval(id); window.removeEventListener("resize", onResize); };
}, []);
```
Debugging: Chrome DevTools -> Performance monitor (heap climbing), Memory tab -> heap snapshots (compare two snapshots, look for "Detached" nodes), allocation timeline.

Interview questions: What is a memory leak in JS? How do you find one? Difference between `Map` and `WeakMap`? Does a closure always leak?

---

## C6. Polyfill and utility patterns (see Practice file for exercises)

Key polyfills you should be able to write from scratch: `Array.prototype.map/filter/reduce`, `Function.prototype.bind`, `Promise.all`, `debounce`, `throttle`, `curry`, `deepClone`, `flatten`, `EventEmitter`, `LRU cache`, `promise pool`.

Template for `Array.prototype.map`:
```js
Array.prototype.myMap = function (cb, thisArg) {
  const out = new Array(this.length);
  for (let i = 0; i < this.length; i++) {
    if (i in this) out[i] = cb.call(thisArg, this[i], i, this);
  }
  return out;
};
```
Points interviewers check: use `this`, handle sparse arrays (`i in this`), pass `(value, index, array)`, `thisArg`, throw on non-function callback.

---

## Day 2 revision sheet

- Order: sync -> microtasks (all) -> render -> next macrotask.
- Microtasks: promise handlers, await, queueMicrotask. Macrotasks: timers, events, I/O.
- Promise executor runs synchronously; `.then` always async.
- `fetch` rejects only on network failure; check `res.ok`.
- `all` fail-fast; `allSettled` never rejects; `race` first settle; `any` first success.
- `await` in `forEach` doesn't wait; use `for...of` or `Promise.all(map)`.
- Debounce = after pause; throttle = at most every N ms.
- ESM static + live bindings + tree-shakable; CJS dynamic + copies.
- Leaks: timers, listeners, globals, closures, detached DOM, unbounded caches.

## Mock round 1 (JavaScript): do after exercises
Open `09-Mock-Interviews.md` -> Round 1. Tell me "start mock 1" in chat; I will ask one question at a time and score you.
