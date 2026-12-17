# Practice Exercises (attempt BEFORE opening 07-Solutions.md)

Rules: closed book, timed, write the answer and your reasoning. Paste answers in chat and I will evaluate correctness, code quality, complexity and your explanation.

Suggested timing: output question 3-5 min, coding 10-20 min, React debugging 15 min, architecture 15-20 min.

---

## Part A: Output prediction (O1-O14)

State the exact output **and why**. Assume a browser console, non-module script unless stated.

**O1**
```js
console.log(foo());
console.log(bar);
function foo() { return typeof bar; }
var bar = function () {};
```

**O2**
```js
let a = 1;
{
  console.log(a);
  let a = 2;
}
```

**O3**
```js
var v = "global";
function outer() {
  console.log(v);
  if (false) { var v = "local"; }
  console.log(v);
}
outer();
```

**O4**
```js
const fns = [];
for (var i = 0; i < 3; i++) { let j = i; fns.push(() => i + j); }
console.log(fns.map(f => f()));
```

**O5**
```js
"use strict";
const user = { name: "Neha", greet() { return this.name; } };
const g = user.greet;
console.log(user.greet());
console.log(user.greet.call({ name: "Raj" }));
try { console.log(g()); } catch (e) { console.log(e.constructor.name); }
```

**O6**
```js
const o = { a: 1, f() { return () => this.a; }, g: () => this?.a };
console.log(o.f()(), o.g(), o.f.call({ a: 2 })());
```

**O7**
```js
function A() {}
A.prototype.x = 1;
const a = new A();
a.x = 2;
delete a.x;
console.log(a.x);
A.prototype = { x: 10 };
const b = new A();
console.log(a.x, b.x, a instanceof A, b instanceof A);
```

**O8**
```js
const orig = { n: 1, list: [1, 2], d: new Date(0) };
const c1 = { ...orig };
const c2 = JSON.parse(JSON.stringify(orig));
const c3 = structuredClone(orig);
c1.list.push(3);
console.log(orig.list, c2.list, c3.list, typeof c2.d, c3.d instanceof Date);
```

**O9**
```js
console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3)).then(() => console.log(4));
setTimeout(() => console.log(5), 0);
console.log(6);
```

**O10**
```js
async function a() { console.log("a1"); await b(); console.log("a2"); }
async function b() { console.log("b"); }
console.log("start");
a();
console.log("end");
```

**O11**
```js
Promise.resolve(1)
  .then(v => v + 1)
  .then(v => { throw v; })
  .catch(v => v * 10)
  .finally(() => 99)
  .then(console.log);
```

**O12**
```js
console.log([] + [], [] + {}, 1 + "2", "3" - 1, true + 1, [] == false, null == undefined, null === undefined, NaN === NaN, typeof null);
```

**O13**
```js
[1, 2, 3].forEach(async (id) => { await Promise.resolve(); console.log(id); });
console.log("done");
```

**O14** (print only what each line logs, ordering between the two not needed)
```js
Promise.any([Promise.reject(1), Promise.reject(2)]).catch(e => console.log(e.constructor.name, e.errors));
Promise.race([new Promise(r => setTimeout(() => r("slow"), 50)), Promise.reject("fast")]).catch(console.log);
```

---

## Part B: JavaScript coding (J1-J16)

State complexity where relevant. Handle edge cases.

**J1: debounce.** `debounce(fn, wait, { leading = false })` with `.cancel()` and preserved `this`/arguments.

**J2: throttle.** `throttle(fn, limit)` that runs the first call immediately and the last call after the window ends (trailing).

**J3: curry.** `curry(fn)` supporting `c(1)(2)(3)`, `c(1,2)(3)`, `c(1)(2,3)`. Bonus: placeholder support.

**J4: memoize.** `memoize(fn, resolver?)` with custom key resolver. Then explain memory growth and fix with a max size.

**J5: Promise.all polyfill.** `myPromiseAll(iterable)` preserving order, handling non-promise values, empty input, and rejection.

**J6: Function.prototype.myBind.** Support partial application and `new` on the bound function.

**J7: deepClone.** Handle objects, arrays, Date, RegExp, Map, Set, and circular references. Do not use `structuredClone`.

**J8: myNew and once.** (a) Implement `myNew(Constructor, ...args)` equivalent to `new`. (b) Implement `once(fn)` that runs `fn` only the first time and returns the first result afterwards.

**J9: flatten.** `flatten(arr, depth = Infinity)` without `Array.prototype.flat`. Give recursive and iterative versions.

**J10: pipe/compose with async.** `pipeAsync(...fns)(input)` where each function may be sync or async.

**J11: Array polyfills.** `myMap`, `myFilter`, `myReduce` (with and without initial value; throw `TypeError` on empty array with no initial value).

**J12: retry with exponential backoff.** `retry(fn, { retries = 3, baseDelay = 200 })` retries a promise-returning function with doubling delay (+ small jitter). Reject with the last error.

**J13: promise pool.** `runPool(tasks, limit)` where `tasks` is an array of `() => Promise`. Run at most `limit` concurrently, return results in input order.

**J14: LRU cache.** `LRUCache(capacity)` with `get(key)` and `put(key, value)` in O(1).

**J15: EventEmitter.** `on`, `off`, `once`, `emit` (with args), returning unsubscribe from `on`.

**J16: Promise.allSettled and Promise.race polyfills.**

---

## Part C: React coding and debugging (R1-R6)

**R1: Stale closure.** This timer shows 1 forever. Explain why and give three fixes.
```jsx
function Timer() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds(seconds + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return <p>{seconds}s</p>;
}
```
Follow-up: if instead the effect has `[seconds]` deps, what changes about the interval?

**R2: Race condition.** A hospital search sometimes shows results for an older query. Find the bug and fix it. Also add loading and error states.
```jsx
function HospitalSearch() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  useEffect(() => {
    fetch(`/api/hospitals?q=${q}`).then(r => r.json()).then(setResults);
  }, [q]);
  return (<>
    <input value={q} onChange={e => setQ(e.target.value)} />
    <ul>{results.map(h => <li>{h.name}</li>)}</ul>
  </>);
}
```
List every issue you can find (there are at least 5).

**R3: Custom hooks.** Write `useDebounce(value, delay)` and `useLocalStorage(key, initial)` (SSR-safe, JSON, syncs state). Explain when you would NOT use localStorage for something.

**R4: Performance.** A claims table with 5,000 rows is laggy while typing in a filter input. Diagnose using the code below and fix it, explaining each optimisation and how you would measure.
```jsx
function Claims({ claims }) {
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);
  const visible = claims.filter(c => c.name.toLowerCase().includes(filter.toLowerCase()));
  return (<>
    <input value={filter} onChange={e => setFilter(e.target.value)} />
    {visible.map(c => (
      <ClaimRow key={Math.random()} claim={c} style={{ padding: 8 }}
        onSelect={() => setSelected(c.id)} selected={selected === c.id} />
    ))}
  </>);
}
function ClaimRow({ claim, onSelect, selected, style }) { /* expensive render */ }
```

**R5: Find all bugs.**
```jsx
function Cart() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  if (items.length > 100) return null;
  useEffect(() => {
    setTotal(items.reduce((s, i) => s + i.price, 0));
  });
  const add = (item) => { items.push(item); setItems(items); };
  return (
    <ul>
      {items.map((i, idx) => <li key={idx} onClick={add(i)}>{i.name}</li>)}
      <p>Total: {total}</p>
    </ul>
  );
}
```

**R6: Fetch-and-display component (a very common interview task).** Build `PolicyList` that fetches `/api/policies`, shows loading, error with Retry button, empty state, supports search filtering (debounced), cancels on unmount, is accessible, and avoids re-render waste. Write it from scratch.

---

## Part D: Architecture and scenarios (A1-A6)

Answer in a structured way: requirements -> boundaries -> approach -> shared concerns -> deployment -> failures -> trade-offs.

**A1: Insurance portal micro-frontend design.** Design the frontend for a large health-insurance portal (onboarding, quotes/purchase, payments, policy management, claims, dashboard) with 6 teams. Choose integration approach, routing, communication, shared design system, auth, deployment. State when you would NOT use micro-frontends.

**A2: Module Federation failure.** After a deploy, users see "Invalid hook call" and in some sessions the claims remote does not load. List likely causes and the investigation plan, then the permanent fixes.

**A3: Monorepo design.** Propose a monorepo structure for the apps and shared packages above. How do you enforce boundaries, run only affected CI tasks, version the design system, and keep CI under 10 minutes as the repo grows?

**A4: Offline and unstable networks.** Users upload claim documents from poor mobile networks. Design behaviour using service workers and related APIs. What must never be cached or replayed, and why?

**A5: Deployment and caching strategy.** The claims team deploys a new remote 10 times a day. Describe CDN headers for `remoteEntry.js`, hashed chunks, `index.html`, `sw.js`, rollback, canary releases and version skew handling.

**A6: Auth across micro-frontends.** Design login, token handling, refresh, logout propagation (all tabs/MFEs), and role-based UI for shell + remotes. What are the security risks and mitigations?
