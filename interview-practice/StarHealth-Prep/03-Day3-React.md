# Day 3: Advanced React (5 h)

| Time | Block | Topic |
|---|---|---|
| 0:00-0:45 | D1 | Architecture: Virtual DOM, reconciliation, Fiber, rendering, batching |
| 0:45-1:45 | D2 | Hooks deep dive: useState, useEffect, useRef, useMemo, useCallback, stale closures, rules |
| 1:45-1:55 | | Break |
| 1:55-2:35 | D3 | Custom hooks, Context, state management choices |
| 2:35-3:15 | D4 | Performance: memo, keys, state preservation, profiling |
| 3:15-3:55 | D5 | Error boundaries, Suspense, lazy, code splitting |
| 3:55-4:30 | D6 | Forms, controlled/uncontrolled, API integration, cancellation |
| 4:30-5:00 | D7 | Exercises R1-R6 (+ mock round 2: React) |

Examples assume React 18+ (function components + hooks).

---

## D1. Architecture and rendering

### Virtual DOM and reconciliation
React keeps a lightweight tree of JS objects (React elements) describing the UI. On state change, React re-runs the component to produce a new tree, **diffs** it against the previous one (reconciliation), and applies the minimal set of real DOM changes in the **commit phase**.

Diffing heuristics (O(n)):
1. Elements of **different type** (`<div>` -> `<span>`, or `A` -> `B` component) -> destroy old subtree, mount new (state lost).
2. Same type -> keep the instance, update changed props.
3. Lists use **keys** to match children across renders.

### Fiber
Fiber is React's internal reconciler architecture (since 16). Each element becomes a "fiber" node (unit of work) with links to parent/child/sibling. Benefits: work can be split into chunks, **paused, prioritised and resumed**, which enables concurrent features (`useTransition`, `useDeferredValue`, Suspense). Two phases:
- **Render phase** (pure, interruptible): calls components, builds the work-in-progress tree.
- **Commit phase** (synchronous): DOM mutations, then layout effects (`useLayoutEffect`), then passive effects (`useEffect`).

### What triggers a re-render
- Component's own state/reducer changes (and the new value is not `Object.is`-equal).
- Parent re-renders (children re-render by default, even with the same props, unless `React.memo`).
- Context value changes (all consumers).
- A hook (`useSyncExternalStore`-based store) notifies.

Re-render != DOM update. Re-render means "call the function and diff". The DOM only changes if the output differs.

### Batching (React 18)
Multiple `setState` calls in the same tick (events, timeouts, promises, native handlers) are batched into one render ("automatic batching").
```jsx
function onClick() {
  setA(a + 1);
  setB(b + 1);
  // one re-render
}
```
State is a **snapshot**: inside one render `count` never changes:
```jsx
function handle() {
  setCount(count + 1);
  setCount(count + 1);       // count still 0 -> final 1
  setCount(c => c + 1);
  setCount(c => c + 1);      // functional updates queue -> +2
}
```

StrictMode (dev only): double-invokes component bodies and effects (mount -> unmount -> mount) to surface impure code and missing cleanups. Do not "fix" it by removing StrictMode.

### Interview questions
1. (Easy) Virtual DOM: what and why?
2. (Medium) How does reconciliation decide to reuse or remount?
3. (Medium) What is Fiber and what problem does it solve?
4. (Hard) Why does `setCount(count+1)` twice only add 1? How do you fix it?
5. (Hard) Does a re-render always update the DOM?

---

## D2. Hooks deep dive

### Rules of Hooks
Call hooks only at the top level (not in loops/conditions/nested functions) and only in components or custom hooks. React identifies hooks by **call order**, stored in a linked list on the fiber.

### useState
```jsx
const [count, setCount] = useState(0);
const [data, setData] = useState(() => expensiveInit()); // lazy initial state: runs once
```
Updates are async/batched, and replace (not merge) state. Objects/arrays must be new references.

### useEffect
Runs **after paint** to synchronise with external systems (subscriptions, fetch, timers, DOM APIs).
```jsx
useEffect(() => {
  // setup
  return () => { /* cleanup: runs before next effect and on unmount */ };
}, [deps]);
```
- No deps array: after every render.
- `[]`: after mount (cleanup on unmount).
- `[a, b]`: when `a` or `b` change (`Object.is`).
`useLayoutEffect` runs synchronously after DOM mutation before paint (measure layout; avoid otherwise).

Do not use effects to derive state from props (compute during render), or to respond to events (use handlers).

### useRef
A mutable box `{ current }` that persists across renders and **does not trigger re-render** when changed. Uses: DOM access, storing timer IDs, previous values, "latest value" for callbacks.

### useMemo / useCallback
- `useMemo(() => compute(a, b), [a, b])` caches a computed value.
- `useCallback(fn, deps)` caches a function identity (`useMemo(() => fn, deps)`).
They are performance hints, not semantic guarantees. Use them when: (1) value/function is a dependency of another hook, (2) passed to a `React.memo` child, (3) the computation is truly expensive. Otherwise they add overhead.

### Stale closures (top interview topic)
Each render creates new functions that close over **that render's** state. An effect/timer that was created in render N sees render N's values forever.

```jsx
function Counter() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      console.log(count);       // always 0 (stale)
      setCount(count + 1);      // always sets 1
    }, 1000);
    return () => clearInterval(id);
  }, []);                        // missing dependency: count
  return <p>{count}</p>;
}
```
Fixes:
```jsx
// 1) functional update: no dependency on count
setCount(c => c + 1);

// 2) correct deps (interval recreated each change)
useEffect(() => {...}, [count]);

// 3) ref holding the latest value
const latest = useRef(count);
latest.current = count;           // (or update in an effect)
setInterval(() => console.log(latest.current), 1000);
```
Alternative: `useReducer` for complex transitions; "effect events" patterns.

### Dependency array rules
- Include every reactive value used inside (props, state, derived values, functions defined in the component). Use `eslint-plugin-react-hooks` `exhaustive-deps`.
- Object/array/function dependencies created inline are new each render -> effect runs every render. Stabilise with `useMemo`/`useCallback`, move them outside the component, or depend on primitives.
- Infinite loop pattern:
```jsx
useEffect(() => { setItems(items.concat(x)); }, [items]); // sets state that changes the dep -> loop
```

### useReducer
For related state and complex transitions: `const [state, dispatch] = useReducer(reducer, init)`. Reducer must be pure.

### Interview questions
1. (Easy) Difference between useState and useRef.
2. (Medium) Explain the dependency array. What happens with `[]` vs none?
3. (Medium) useMemo vs useCallback vs React.memo.
4. (Hard) Explain a stale closure with an example and three fixes (R1).
5. (Hard) Why must cleanup exist, and what does StrictMode's double effect teach us?

---

## D3. Custom hooks, Context, state management

### Custom hooks
A function starting with `use` that calls other hooks to reuse **stateful logic** (not state itself; each caller gets its own state).

```jsx
function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

function useFetch(url) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  useEffect(() => {
    const ctrl = new AbortController();
    setState(s => ({ ...s, loading: true, error: null }));
    fetch(url, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(data => setState({ data, error: null, loading: false }))
      .catch(error => { if (error.name !== "AbortError") setState({ data: null, error, loading: false }); });
    return () => ctrl.abort();           // cancels on url change/unmount: prevents race conditions
  }, [url]);
  return state;
}
```
The abort handles the **race condition**: if `url` changes quickly, an older slow response must not overwrite a newer one.

### Prop drilling and Context
Prop drilling = passing props through components that don't use them. Options: composition (pass children/slots), Context, state library.

```jsx
const AuthContext = createContext(null);
function Provider({ children }) {
  const [user, setUser] = useState(null);
  const value = useMemo(() => ({ user, setUser }), [user]);  // stabilise value
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
const useAuth = () => { const c = useContext(AuthContext); if (!c) throw new Error("no provider"); return c; };
```
Pitfall: **every consumer re-renders when the value changes**. Mitigations: split contexts (state vs dispatch; per-domain), memoise the value, or use a store with selectors (Zustand, Redux Toolkit, `useSyncExternalStore`).

### Choosing state management
| Need | Choice |
|---|---|
| Local UI state | `useState` / `useReducer` |
| Rarely changing global (theme, auth, locale) | Context |
| Server state (policies, claims): caching, refetch, dedupe | React Query / TanStack Query, SWR, RTK Query |
| Complex client state with many consumers | Redux Toolkit, Zustand, Jotai |
| Shareable UI state | URL (search params) |
| Forms | React Hook Form / Formik |

Say it in interviews: "Server state is not client state. I use a query library for server data and keep client state minimal."

### Interview questions
1. (Easy) What is prop drilling and how can you avoid it?
2. (Medium) Context performance issues and fixes.
3. (Medium) Write a `useDebounce` or `useLocalStorage` hook (R3).
4. (Hard) Redux vs Context vs React Query: when each?

---

## D4. Performance, keys, state preservation

### React.memo
`export default React.memo(Child)` skips re-render when props are shallow-equal. Breaks if you pass new object/array/function references each render. Pair with `useMemo`/`useCallback` **only where measured**.

```jsx
const Row = React.memo(function Row({ policy, onSelect }) { ... });
function List({ policies }) {
  const onSelect = useCallback((id) => setSelected(id), []);   // stable
  return policies.map(p => <Row key={p.id} policy={p} onSelect={onSelect} />);
}
```

### Keys
Keys give list items identity across renders. Use stable unique IDs. Index keys are fine for static lists, but cause bugs when items are reordered/inserted/deleted (state and DOM attach to the wrong item, e.g. input values jump).

**Trick:** changing `key` resets a component's state (remount). Useful to reset a form when the selected policy changes.

### State preservation rules
State lives at a **position in the tree** for a given type. Same component type at same position keeps state; different type or different key resets it. Defining a component *inside* another component creates a new type every render -> remounts and loses state (anti-pattern).

### Other optimisations
- Colocate state (move state down), lift content up (`children` pattern) to avoid wide re-renders.
- Virtualise long lists (react-window/react-virtuoso) for thousands of rows (claims table).
- Code split routes; lazy-load heavy components (charts, PDF viewer).
- `useTransition` / `useDeferredValue` for heavy filtering while keeping input responsive.
- Avoid creating large objects in render; avoid expensive work in render.
- Production build, measure with React DevTools Profiler ("why did this render"), Chrome Performance tab, Lighthouse.

### Typical production issues
- Infinite fetch loop (effect deps), race conditions on fast navigation, memory leaks (missing cleanup), stale data (no invalidation), hydration mismatch (SSR), giant bundle, unnecessary re-renders from Context, uncontrolled -> controlled warnings (`value` undefined first).

### Interview questions
1. (Easy) Why do lists need keys?
2. (Medium) What does `React.memo` do and when does it not help?
3. (Medium) Why can using `index` as key cause bugs?
4. (Hard) A 5,000-row claims table is laggy while typing in a filter box. Diagnose and fix (R4).

---

## D5. Error boundaries, Suspense, lazy, code splitting

### Error boundaries
Catch errors thrown during rendering, lifecycle methods and constructors of descendants. They do **not** catch: event handlers (use try/catch), async code, SSR, errors in the boundary itself. Must be a class component (or use `react-error-boundary`).

```jsx
class ErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error, info) { logToService(error, info.componentStack); }
  render() { return this.state.hasError ? this.props.fallback : this.props.children; }
}
<ErrorBoundary fallback={<p>Claims section unavailable. Retry</p>}>
  <ClaimsWidget />
</ErrorBoundary>
```
Place boundaries at multiple levels (app, route, widget) so a failing widget does not blank the page.

### lazy + Suspense + code splitting
```jsx
const ClaimsPage = React.lazy(() => import("./ClaimsPage"));   // separate chunk
<Suspense fallback={<Spinner />}>
  <Routes><Route path="/claims" element={<ClaimsPage />} /></Routes>
</Suspense>
```
`lazy` needs a default export. Suspense shows the fallback while children (lazy components, or data via Suspense-enabled libraries) are loading. Wrap lazy loads in an error boundary to handle chunk-load failures (network/stale deploy). Split by route first, then by heavy features.

### Interview questions
1. (Easy) What is an error boundary; what doesn't it catch?
2. (Medium) How does `React.lazy` work with Suspense?
3. (Hard) After a deployment users see "ChunkLoadError". Why and how do you handle it? (old HTML references old hashed chunks that no longer exist or are cached; retry + reload prompt, keep old assets for a while, versioned deploys.)

---

## D6. Forms, controlled/uncontrolled, API integration

### Controlled vs uncontrolled
- **Controlled**: React state is the source of truth (`value` + `onChange`). Easy validation, conditional UI, but re-render per keystroke.
- **Uncontrolled**: DOM holds value, read via `ref` or `FormData` on submit. Less re-rendering, good for simple forms/file inputs. Use `defaultValue`.

### Controlled form with validation (quote form)
```jsx
function QuoteForm({ onSubmit }) {
  const [form, setForm] = useState({ age: "", city: "", sumInsured: "500000" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | submitting | error | success

  const validate = (f) => {
    const e = {};
    if (!/^\d+$/.test(f.age) || +f.age < 18 || +f.age > 99) e.age = "Age must be 18-99";
    if (!f.city.trim()) e.city = "City is required";
    return e;
  };
  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      setStatus("submitting");
      await onSubmit(form);
      setStatus("success");
    } catch { setStatus("error"); }
  };
  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="age">Age</label>
      <input id="age" name="age" value={form.age} onChange={handleChange} aria-invalid={!!errors.age} />
      {errors.age && <p role="alert">{errors.age}</p>}
      <button disabled={status === "submitting"}>{status === "submitting" ? "Calculating..." : "Get quote"}</button>
      {status === "error" && <p role="alert">Something went wrong. Please retry.</p>}
    </form>
  );
}
```

### API integration checklist
1. Model state explicitly: `idle | loading | success | error` (avoid contradictory booleans).
2. Handle HTTP errors (`res.ok`), network errors, timeouts.
3. Cancel/ignore stale responses (AbortController) for search and navigation.
4. Retry with backoff for idempotent GETs only; never blindly retry payments (use idempotency keys).
5. Debounce search; disable submit while pending (prevent double submit).
6. Optimistic updates with rollback where safe.
7. Don't store tokens in localStorage if avoidable (XSS); prefer HttpOnly cookies.
8. Prefer a query library for caching and deduplication.

### Interview questions
1. (Easy) Controlled vs uncontrolled inputs.
2. (Medium) How do you prevent double submission of a payment form?
3. (Medium) How do you cancel a fetch in useEffect and why?
4. (Hard) Build an autocomplete for hospitals with debounce, race protection, loading and error states (R2/R3).

---

## Day 3 revision sheet

- Render phase pure & interruptible; commit phase applies DOM; re-render != DOM update.
- State is a snapshot; use functional updates for sequential changes.
- Effects: sync with external systems; always clean up; deps must be complete.
- Stale closure = effect/callback reading an old render's value; fix with functional update, deps, or ref.
- `useMemo/useCallback/memo`: only for stable references and measured cost.
- Keys give identity; changing key remounts; never define components inside components.
- Context re-renders all consumers; split/memoise or use selector stores.
- Server state: React Query/SWR; client state: local/reducer; URL for shareable state.
- Error boundary = class, catches render errors only. Suspense + lazy for splitting.
- Race conditions: AbortController or "ignore flag" in effect cleanup.

## Quick answers
- "Why is React fast?": batching, diffing only changed parts, concurrent scheduling, memoisation tools.
- "useEffect vs useLayoutEffect?": passive after paint vs sync before paint; use layout only for measuring/preventing flicker.
- "Why not mutate state?": React compares references; mutation leaves the reference the same so memoised children and the render bail-out miss the change.
