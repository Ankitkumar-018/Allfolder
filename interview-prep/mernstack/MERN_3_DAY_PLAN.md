# MERN Stack Interview Prep — 3 Days (5 hrs/day)

For a developer with ~4 years of experience.

**How every topic is written:**
- **Definition**: a proper but simple meaning you can say in an interview (1–2 lines).
- **In simple words**: an everyday analogy so you really understand it.
- **Code / Example**: where it helps.
- **Interview tip**: what the interviewer usually wants to hear.

## Schedule

| Day | Focus |
|-----|-------|
| 1 | JavaScript core, Async/Event Loop, Node.js, Express |
| 2 | MongoDB, React |
| 3 | Full-stack flow, Security, Performance, System design, Coding, Behavioral |

**Daily rhythm:** 2.5 hrs read + type code, 1.5 hrs answer questions out loud, 1 hr revise.

---

# DAY 1 — JavaScript, Node.js, Express

## 1. JavaScript Core

### Variable: `var`, `let`, `const`
**Definition:** They are three ways to declare a variable. `var` is function-scoped, while `let` and `const` are block-scoped (they live only inside `{ }`). `const` cannot be reassigned.

**In simple words:** `var` is like a notice on the whole building's board. `let` and `const` are notes inside one room only. `const` is a note you can't replace with a different note, but you can still edit what's written inside it (for objects).

```js
console.log(a); // undefined  (var is hoisted)
var a = 1;

console.log(b); // ReferenceError (let is in "Temporal Dead Zone")
let b = 2;

const obj = { x: 1 };
obj.x = 2;   // OK, mutation allowed
obj = {};    // TypeError, reassignment not allowed
```
**Interview tip:** Mention hoisting and the Temporal Dead Zone (TDZ).

### Hoisting
**Definition:** Hoisting is JavaScript's behavior of moving variable and function declarations to the top of their scope before the code runs.

**In simple words:** JS reads your code once to "register" all names, then runs it. So you can call a function before the line where you wrote it. `var` gets the value `undefined`, `let`/`const` stay unusable until their line (TDZ).

```js
sayHi();                 // works
function sayHi() { console.log("hi"); }

sayBye();                // TypeError: sayBye is not a function
var sayBye = () => console.log("bye");
```

### Closure
**Definition:** A closure is a function that remembers the variables of the place where it was created, even after that outer function has finished running.

**In simple words:** Like a backpack. When a function leaves its home (outer function), it carries the variables it needs in its backpack.

```js
function counter() {
  let count = 0;            // private variable
  return () => ++count;     // inner function remembers "count"
}
const c = counter();
c(); // 1
c(); // 2
```
**Used for:** data privacy, memoization, debounce/throttle, React hooks.

**Classic trap:**
```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0); // 3 3 3  (one shared i)
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i), 0); // 0 1 2  (new i each loop)
```

### `this` keyword
**Definition:** `this` refers to the object that is calling the function. Its value depends on **how** the function is called, not where it is written. Arrow functions don't have their own `this`; they use the `this` of the surrounding code.

**In simple words:** `this` means "who is calling me?". `user.greet()` → `this` is `user`.

```js
const user = {
  name: "Ria",
  regular() { return this.name; },  // "Ria"
  arrow: () => this.name,           // undefined (takes outer this)
};
```

### `call`, `apply`, `bind`
**Definition:** Methods to manually set the value of `this` for a function.
- `call(thisArg, a, b)`: runs now, arguments one by one.
- `apply(thisArg, [a, b])`: runs now, arguments as array.
- `bind(thisArg)`: does not run; returns a new function with `this` fixed.

### Prototype & Prototypal Inheritance
**Definition:** Every JS object has a hidden link to another object called its prototype. If a property isn't found on the object, JS looks it up the prototype chain. This is how inheritance works in JS.

**In simple words:** If you don't know something, you ask your parent; if they don't know, they ask theirs, and so on.

`class` in JS is just easier syntax over prototypes.

### `==` vs `===`
**Definition:** `==` compares after converting types (loose). `===` compares value and type (strict). Always prefer `===`.
```js
0 == "0"   // true
0 === "0"  // false
```

### Shallow copy vs Deep copy
**Definition:** A shallow copy copies only the first level; nested objects are still shared. A deep copy copies everything, so nothing is shared.
```js
const a = { n: { x: 1 } };
const shallow = { ...a };       // a.n and shallow.n are the SAME object
const deep = structuredClone(a); // fully independent
```

### Debounce vs Throttle
**Definition:**
- **Debounce:** run the function only after the user *stops* triggering it for X ms.
- **Throttle:** run the function at most *once every X ms*, no matter how often it's triggered.

**In simple words:** Debounce = search box (wait until typing stops). Throttle = scroll event (fire every 200ms while scrolling).

```js
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
```

### Event Bubbling, Capturing, Delegation
**Definition:**
- **Bubbling:** an event starts at the clicked element and travels *up* to its parents.
- **Capturing:** it travels *down* from the root to the element.
- **Delegation:** attach one listener to the parent and handle all children using bubbling.

---

## 2. Async JavaScript & Event Loop (VERY frequently asked)

### Synchronous vs Asynchronous
**Definition:** Synchronous code runs line by line, each waiting for the previous. Asynchronous code starts a task (like an API call) and continues without waiting; the result is handled later.

### Callback
**Definition:** A function passed to another function to be called later when work is done. Too many nested callbacks cause "callback hell".

### Promise
**Definition:** A Promise is an object representing a value that will be available in the future. It has 3 states: **pending**, **fulfilled** (success), **rejected** (failure).

**In simple words:** Like a food-order token. You get the token now; the food (value) comes later or the order fails.

### async / await
**Definition:** Syntax built on Promises that lets you write asynchronous code in a style that looks synchronous. `await` pauses *that function* until the promise settles, without blocking the whole program.

```js
// Sequential (slow): second waits for first
const a = await getA();
const b = await getB();

// Parallel (fast)
const [a2, b2] = await Promise.all([getA(), getB()]);
```

| Method | Meaning |
|--------|---------|
| `Promise.all` | Wait for all; fails immediately if any one fails |
| `Promise.allSettled` | Wait for all; gives the result of each (success or fail) |
| `Promise.race` | Returns the first one that finishes (success or fail) |
| `Promise.any` | Returns the first one that succeeds |

### Event Loop
**Definition:** The event loop is the mechanism that lets JavaScript (single-threaded) do non-blocking work. It continuously checks: "Is the call stack empty? If yes, pick the next task from the queue and run it."

**In simple words:** A waiter (event loop) takes one order at a time (call stack). Slow jobs go to the kitchen (Web APIs / libuv). When the food is ready, it waits in a queue, and the waiter serves it when free.

**Order of execution:**
1. Synchronous code
2. **Microtasks** (Promise `.then`, `queueMicrotask`; in Node, `process.nextTick` first)
3. **Macrotasks** (`setTimeout`, `setInterval`, I/O, `setImmediate`)

```js
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");
// Output: 1 4 3 2
```
**Interview tip:** Microtasks always run before the next macrotask.

---

## 3. Node.js

### What is Node.js?
**Definition:** Node.js is a runtime environment that lets you run JavaScript outside the browser, on the server. It is built on Chrome's V8 engine and uses an event-driven, non-blocking I/O model.

**In simple words:** JS was only for browsers; Node lets you use it to build servers, APIs, and tools.

**Good for:** APIs, chat apps, streaming (I/O-heavy).
**Not good for:** heavy CPU work (video encoding, big calculations), because it blocks the single thread.

### Is Node single-threaded?
**Definition:** Your JavaScript code runs on a single main thread, but Node uses **libuv** (a C library with a thread pool, default 4 threads) in the background to do file, network and DNS work. So it is "single-threaded JS with multi-threaded I/O behind the scenes".

### Blocking vs Non-blocking
**Definition:** Blocking code stops everything until it finishes (e.g., `fs.readFileSync`). Non-blocking code starts the task and lets other work continue (e.g., `fs.readFile` with callback/promise).

### How to handle CPU-heavy tasks in Node?
- `worker_threads` (run JS in separate threads)
- `child_process` (run a separate process)
- Offload to a job queue (BullMQ + Redis) or a separate service

### Cluster module
**Definition:** The cluster module lets you start multiple copies (workers) of your Node app, one per CPU core, sharing the same port, so you use all cores.
```js
const cluster = require("cluster");
const os = require("os");
if (cluster.isPrimary) os.cpus().forEach(() => cluster.fork());
else require("./server");
```
In production, PM2 or Kubernetes usually does this for you.

### CommonJS vs ES Modules
**Definition:**
- **CommonJS:** `require()` / `module.exports`, loaded synchronously.
- **ES Modules:** `import` / `export`, the modern standard, static so tools can tree-shake unused code.

### Streams
**Definition:** A stream lets you read or write data in small chunks instead of loading it all in memory at once.

**In simple words:** Watching a YouTube video while it downloads vs. downloading the whole video first.
```js
fs.createReadStream("big.csv").pipe(res); // good: low memory
```
Types: Readable, Writable, Duplex, Transform.

### Buffer
**Definition:** A Buffer is a fixed-size chunk of raw binary data in memory, used for files, images, network data.

### EventEmitter
**Definition:** A Node class that lets objects emit named events and lets other code listen to them (observer pattern).
```js
const EventEmitter = require("events");
const e = new EventEmitter();
e.on("order", id => console.log("Order", id));
e.emit("order", 42);
```

### `process.nextTick` vs `setImmediate`
- `process.nextTick`: runs right after the current operation, before the event loop continues (can starve I/O if overused).
- `setImmediate`: runs in the "check" phase after I/O events.

### How do you scale a Node app?
Use cluster/PM2 → run multiple instances behind a load balancer → keep the app **stateless** (sessions in Redis) → cache → queue heavy jobs → scale DB (replicas, indexes).

### Memory leak
**Definition:** Memory that the app no longer needs but never frees. Causes: global variables, forgotten event listeners, unbounded caches, closures holding big objects. Debug with heap snapshots (`--inspect`, Chrome DevTools, clinic.js).

---

## 4. Express.js

### What is Express?
**Definition:** Express is a minimal, fast web framework for Node.js that makes it easy to create servers, define routes, and handle requests and responses.

### Middleware
**Definition:** A middleware is a function that runs between receiving the request and sending the response. It receives `(req, res, next)` and can modify the request/response, end the request, or call `next()` to pass control forward.

**In simple words:** Security checks at an airport: ID check → baggage scan → boarding. Each is a middleware, and order matters.

```js
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};
app.get("/api/profile", auth, getProfile);
```

### Basic server with error handling
```js
const express = require("express");
const app = express();

app.use(express.json());           // parse JSON body
app.use(require("cors")());
app.use(require("helmet")());      // security headers

app.get("/api/users/:id", async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Not found" });
    res.json(user);
  } catch (err) {
    next(err);                     // send to error handler
  }
});

// Error-handling middleware: 4 params, placed LAST
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ message: err.message });
});
app.listen(5000);
```
**Note:** In Express 4, async errors are not caught automatically. Use try/catch + `next(err)` or a wrapper. Express 5 handles them for you.
```js
const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
```

### REST API
**Definition:** REST is an architectural style where resources (users, orders) are exposed as URLs and manipulated using HTTP methods (GET, POST, PUT, PATCH, DELETE), usually exchanging JSON, and each request is stateless.

| Method | Purpose | Idempotent? |
|--------|---------|-------------|
| GET | Read | Yes |
| POST | Create | No |
| PUT | Replace whole resource | Yes |
| PATCH | Update part of resource | Usually |
| DELETE | Remove | Yes |

**Idempotent** = calling it many times gives the same result as calling it once.

**Status codes:** 200 OK, 201 Created, 204 No Content, 400 Bad Request, 401 Unauthorized (not logged in), 403 Forbidden (no permission), 404 Not Found, 409 Conflict, 422 Validation error, 429 Too Many Requests, 500 Server Error.

### Authentication vs Authorization
**Definition:** Authentication = *who are you?* (login). Authorization = *what are you allowed to do?* (roles/permissions).

### JWT (JSON Web Token)
**Definition:** A JWT is a signed token containing user information (claims). It has 3 parts: `header.payload.signature`. The server verifies the signature to trust the token without storing a session.

**In simple words:** A signed ID card. Anyone can read it, but nobody can forge it without the secret key. Don't put passwords in it.

**Access + Refresh token flow:**
1. User logs in; server checks password with `bcrypt.compare`.
2. Server gives a short-lived **access token** (~15 min) and a long-lived **refresh token** (httpOnly cookie).
3. Client sends the access token in `Authorization: Bearer <token>`.
4. When it expires, the client calls `/refresh` to get a new one.

```js
const hash = await bcrypt.hash(password, 10);              // on signup
const ok = await bcrypt.compare(password, user.password);  // on login
const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "15m" });
```

**Where to store the token?** localStorage is exposed to XSS. An httpOnly + Secure + SameSite cookie is safer (but needs CSRF protection).

### Session vs JWT
Session: state stored on server (needs shared store like Redis). JWT: state stored in token (stateless, but hard to revoke before expiry).

### Recommended folder structure
```
src/
  config/        # db, env
  routes/        # URL definitions
  controllers/   # handle req/res
  services/      # business logic
  models/        # mongoose schemas
  middlewares/   # auth, validation, errors
  utils/
```

### Day 1 Self-check (answer aloud, in your own words)
- [ ] Closure, hoisting, `this`
- [ ] Event loop with the 1-4-3-2 example
- [ ] Promise vs async/await; `Promise.all`
- [ ] Why Node is good for I/O but bad for CPU work
- [ ] Middleware and global error handling
- [ ] JWT access + refresh flow

---

# DAY 2 — MongoDB & React

## 5. MongoDB & Mongoose

### What is MongoDB?
**Definition:** MongoDB is a NoSQL document database. It stores data as flexible JSON-like documents (BSON) inside collections, instead of rows inside tables.

| SQL | MongoDB |
|-----|---------|
| Table | Collection |
| Row | Document |
| Column | Field |
| JOIN | `$lookup` / embedding |

### Mongoose
**Definition:** Mongoose is an ODM (Object Data Modeling) library for Node.js that gives MongoDB a schema, validation, middleware (hooks) and easy query methods.

```js
const userSchema = new mongoose.Schema({
  name:  { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  role:  { type: String, enum: ["user", "admin"], default: "user" },
}, { timestamps: true });

// hook: hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});
module.exports = mongoose.model("User", userSchema);
```

### CRUD
```js
db.users.insertOne({ name: "A", age: 25 });
db.users.find({ age: { $gt: 20 } }).sort({ age: -1 }).limit(10);
db.users.updateOne({ _id }, { $set: { age: 26 }, $inc: { logins: 1 } });
db.users.deleteOne({ _id });
```
Common operators: `$gt $lt $in $and $or $exists $set $unset $inc $push $pull $addToSet`.

### Index
**Definition:** An index is a special data structure (a B-tree) that stores a sorted copy of selected fields so MongoDB can find documents quickly without scanning the whole collection.

**In simple words:** The index at the back of a book. Instead of reading every page, you jump to the right page.

- Without index: **COLLSCAN** (checks every document).
- With index: **IXSCAN** (jumps directly).

```js
userSchema.index({ email: 1 });                    // single field
orderSchema.index({ userId: 1, createdAt: -1 });   // compound
db.orders.find({ userId }).explain("executionStats"); // check if index is used
```
**Trade-off:** faster reads, but slower writes and more memory.
**Compound index rule (ESR):** put fields in order **E**quality → **S**ort → **R**ange.
Types: single, compound, multikey (arrays), text, TTL (auto-expire), unique, partial, geospatial.

### Aggregation Pipeline
**Definition:** A framework for processing documents through a series of stages, where the output of each stage is the input to the next, used for filtering, grouping, joining and transforming data.

**In simple words:** An assembly line: filter → group → sort → output.

```js
db.orders.aggregate([
  { $match: { status: "paid" } },                          // filter first (uses index)
  { $group: { _id: "$userId", total: { $sum: "$amount" } } },
  { $sort: { total: -1 } },
  { $limit: 5 },
  { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } },
]);
```
Stages: `$match $group $project $sort $limit $skip $lookup $unwind $addFields $facet`.

### Embedding vs Referencing
**Definition:**
- **Embedding:** store related data inside the same document.
- **Referencing:** store the other document's `_id` and fetch it separately.

| Embed when | Reference when |
|-----------|----------------|
| One-to-few (a user's addresses) | One-to-many/unbounded (a user's orders) |
| Data is read together | Data changes independently |
| Rarely updated | Many-to-many |

Document size limit is **16 MB**.

### `populate` & N+1 problem
**Definition:** `populate` is Mongoose's way to replace a stored `_id` with the actual referenced document. It runs extra queries behind the scenes, which can be slow at scale (N+1 problem). Alternatives: `$lookup`, denormalization.
```js
const posts = await Post.find().populate("author", "name email");
```

### `.lean()`
**Definition:** Returns plain JavaScript objects instead of full Mongoose documents, so queries are faster and use less memory (but no `save()` or virtuals).

### Pagination
- **Skip/limit:** simple but slow for huge offsets.
- **Cursor-based:** `find({ _id: { $gt: lastId } }).limit(10)` is fast and scalable.

### Transaction
**Definition:** A group of operations that either all succeed or all fail together (ACID). Needs a replica set.
```js
const session = await mongoose.startSession();
await session.withTransaction(async () => {
  await Account.updateOne({ _id: a }, { $inc: { bal: -100 } }, { session });
  await Account.updateOne({ _id: b }, { $inc: { bal: 100 } }, { session });
});
```

### Replication & Sharding
- **Replica set:** several copies of the same data (1 primary + secondaries). Gives high availability and automatic failover.
- **Sharding:** splitting data across multiple servers for horizontal scaling, based on a **shard key** (choose high cardinality + even distribution).

### SQL vs NoSQL
Use SQL for fixed schema, complex joins, strong transactions. Use MongoDB for flexible schema, fast iteration, horizontal scaling, nested data.

---

## 6. React

### What is React?
**Definition:** React is a JavaScript library for building user interfaces using reusable components. The UI is a function of state: when state changes, React updates the screen.

### Component, Props, State
- **Component:** a reusable piece of UI (a function returning JSX).
- **Props:** read-only inputs passed from parent to child.
- **State:** data owned by a component that can change over time and triggers a re-render.

**In simple words:** Props are like function arguments; state is like a variable the component remembers.

### JSX
**Definition:** A syntax that lets you write HTML-like code inside JavaScript. It is compiled to `React.createElement` calls.

### Virtual DOM & Reconciliation
**Definition:** The Virtual DOM is a lightweight JavaScript copy of the real DOM. When state changes, React builds a new virtual tree, compares ("diffs") it with the old one, and updates only the changed parts of the real DOM. This process is called **reconciliation**.

### Keys
**Definition:** A `key` is a unique, stable identifier given to list items so React can tell which item changed, moved, or was removed. Don't use array index as the key if the list can reorder.

### Controlled vs Uncontrolled components
- **Controlled:** form input value is stored in React state (`value` + `onChange`).
- **Uncontrolled:** the DOM keeps the value; you read it with a `ref`.

### Hooks
**Definition:** Hooks are special functions (starting with `use`) that let function components use state, lifecycle, and other React features. Rules: call them only at the top level, and only inside components or custom hooks.

**`useState`** stores state.
```jsx
const [count, setCount] = useState(0);
setCount(prev => prev + 1); // use functional form when new value depends on old
```
State updates are batched; never mutate state directly.

**`useEffect`** runs side effects (API calls, subscriptions, timers) after render.
```jsx
useEffect(() => {
  const controller = new AbortController();
  fetch("/api/users", { signal: controller.signal })
    .then(r => r.json()).then(setUsers).catch(() => {});
  return () => controller.abort(); // cleanup
}, []); // [] = once, [x] = when x changes, none = every render
```
Common bugs: missing dependencies (stale closure), infinite loops, no cleanup.

**`useRef`**: holds a mutable value that does *not* cause re-render; also used to access DOM elements.

**`useMemo`**: caches a *calculated value* between renders.
**`useCallback`**: caches a *function* between renders.
**`React.memo`**: skips re-rendering a component if its props didn't change.
```jsx
const sorted = useMemo(() => [...items].sort(cmp), [items]);
const onClick = useCallback(() => doIt(id), [id]);
const Child = React.memo(function Child({ onClick }) { /* ... */ });
```
Don't overuse; memoization has its own cost.

**`useContext`**: reads shared data from a Context without passing props through every level.
**`useReducer`**: state management with a reducer function for complex state logic.
```jsx
function reducer(state, action) {
  switch (action.type) {
    case "add": return [...state, action.item];
    default: return state;
  }
}
const [state, dispatch] = useReducer(reducer, []);
```
Context re-renders all consumers when its value changes, so it is not ideal for fast-changing data.

**`useLayoutEffect`** vs `useEffect`: layout effect runs synchronously after DOM updates but before the browser paints.

### Custom Hook
**Definition:** A function starting with `use` that bundles reusable stateful logic using other hooks.
```jsx
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    let cancelled = false;
    fetch(url).then(r => r.json())
      .then(d => !cancelled && setData(d))
      .catch(e => !cancelled && setError(e))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [url]);
  return { data, loading, error };
}
```

### Prop Drilling
**Definition:** Passing props through many intermediate components that don't use them, just to reach a deep child. Fixes: Context, state library, component composition.

### Why does a component re-render?
State change, props change, parent re-render, or context change. Fixes: `React.memo`, move state down, split components, `useMemo`/`useCallback`, virtualize long lists.

### State management
- Local state → lift state up → Context → Redux Toolkit / Zustand.
- **Redux:** a central store. UI dispatches an **action**, a **reducer** returns new state, the store updates, the UI re-renders. Use Redux Toolkit.
- **Server state** (API data) is best handled by **React Query / TanStack Query**: caching, refetching, deduplication.
```js
const counterSlice = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: { inc: state => { state.value += 1; } }, // Immer allows this "mutation"
});
```

### Performance optimization
Code splitting (`React.lazy` + `Suspense`), memoization, list virtualization (`react-window`), debounce inputs, optimized images, avoid new object/function props to memoized children, profile with React DevTools.
```jsx
const Dashboard = React.lazy(() => import("./Dashboard"));
<Suspense fallback={<Spinner />}><Dashboard /></Suspense>
```

### Other topics
- **Error Boundary:** a component that catches rendering errors in its children and shows fallback UI (`react-error-boundary`).
- **Portal:** renders children outside the parent DOM node (modals).
- **React Router:** `Routes`, `Route`, `useNavigate`, `useParams`.
- **CSR vs SSR vs SSG:** client-side, server-side, or build-time rendering. SSR/SSG (Next.js) is better for SEO and first load.
- **React 18+:** automatic batching, concurrent rendering, `useTransition`, `useDeferredValue`.

```jsx
function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}
```

### Day 2 Self-check
- [ ] What is an index? Explain COLLSCAN vs IXSCAN
- [ ] Embed vs reference with an example
- [ ] Write an aggregation from memory
- [ ] Virtual DOM, reconciliation, keys
- [ ] useEffect dependencies and cleanup
- [ ] useMemo vs useCallback vs React.memo
- [ ] Redux vs Context vs React Query

---

# DAY 3 — Full Stack, Security, Performance, Coding, Behavioral

## 7. MERN Flow

```
React (axios/fetch) → Express route → Controller → Service → Mongoose → MongoDB
      ↑                                                                    |
      └─────────────────────── JSON response ←─────────────────────────────┘
```

### CORS
**Definition:** Cross-Origin Resource Sharing is a browser security rule that blocks a web page from calling an API on a different origin (domain/port/protocol) unless the server explicitly allows it using response headers.

For non-simple requests, the browser first sends a **preflight** `OPTIONS` request. Set `origin` explicitly and `credentials: true` when using cookies.

### Axios interceptor (auto refresh token)
```js
api.interceptors.response.use(
  res => res,
  async err => {
    if (err.response?.status === 401 && !err.config._retry) {
      err.config._retry = true;
      await api.post("/auth/refresh");
      return api(err.config);
    }
    return Promise.reject(err);
  }
);
```

### Deployment basics
`.env` for secrets (never commit), build React and serve from CDN/Nginx/Vercel, API in Docker/PM2 behind Nginx, MongoDB Atlas, CI/CD with GitHub Actions, logging (winston/pino), monitoring (Sentry), health-check endpoint.

## 8. Security

| Threat | Definition (simple) | Prevention |
|--------|--------------------|-----------|
| **XSS** | Attacker injects malicious JavaScript into your page | Escape output (React does by default), avoid `dangerouslySetInnerHTML`, CSP header, httpOnly cookies |
| **CSRF** | A malicious site makes the user's browser send an unwanted request using their logged-in cookie | SameSite cookies, CSRF tokens |
| **NoSQL Injection** | Attacker sends query operators (like `$ne`) in input to bypass checks | Validate types (Zod/Joi), `express-mongo-sanitize` |
| **Brute force** | Guessing passwords repeatedly | Rate limiting, lockout |
| **Mass assignment** | Client sets fields they shouldn't (like `role: "admin"`) | Whitelist fields |
| **Weak password storage** | Plain/weak-hashed passwords | bcrypt (10+ rounds) |
| **Vulnerable packages** | Known bugs in dependencies | `npm audit`, Dependabot |

Also use `helmet` for secure headers and always HTTPS.

```js
// NoSQL injection: attacker sends { "email": { "$ne": null }, "password": { "$ne": null } }
User.findOne({ email: req.body.email, password: req.body.password }); // BAD
// Fix: validate input
const schema = z.object({ email: z.string().email(), password: z.string().min(8) });
const data = schema.parse(req.body);
```

## 9. Performance & System Design

### Caching (Redis)
**Definition:** Caching means storing frequently used data in fast memory (Redis) so you don't hit the slow database every time. The **cache-aside** pattern: check cache → if miss, read DB → store in cache with expiry.
```js
const cached = await redis.get(`user:${id}`);
if (cached) return JSON.parse(cached);
const user = await User.findById(id).lean();
await redis.set(`user:${id}`, JSON.stringify(user), "EX", 300);
return user;
```

### Other backend optimizations
DB indexes, projection (select only needed fields), pagination, `lean()`, compression (gzip/Brotli), connection pooling, job queues (BullMQ), rate limiting, horizontal scaling with a load balancer.

### Load balancer
**Definition:** A server that distributes incoming requests across several app servers so no single one is overloaded.

### WebSocket vs Polling vs SSE
- **Polling:** client asks repeatedly (simple, wasteful).
- **SSE:** server pushes to client only (one direction).
- **WebSocket:** persistent two-way connection (chat, live updates).

### Frontend performance
Code splitting, lazy loading, CDN, image optimization, bundle analysis, Core Web Vitals (LCP, CLS, INP).

### System design questions (practice 5-minute answers)
1. **URL shortener:** base62 ID generation, Redis cache, indexed DB, 301/302 redirect.
2. **Chat app:** Socket.IO, rooms, Redis pub/sub across servers, message storage, presence.
3. **E-commerce:** products, cart, orders, payments (idempotency keys), inventory consistency, transactions.
4. **Notifications/feed:** queues, fan-out on write vs on read.
5. **Auth system:** JWT + refresh, RBAC, password reset, OAuth.

**Answer framework:** clarify requirements → estimate scale → high-level components → data model → APIs → bottlenecks & scaling → trade-offs.

## 10. Coding Round Practice (type these yourself)

### Rate limiter middleware
```js
const hits = new Map();
const rateLimit = (limit, windowMs) => (req, res, next) => {
  const now = Date.now();
  const arr = (hits.get(req.ip) || []).filter(t => now - t < windowMs);
  if (arr.length >= limit) return res.status(429).json({ message: "Too many requests" });
  arr.push(now);
  hits.set(req.ip, arr);
  next();
};
```

### Debounced search in React
```jsx
function Search() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  useEffect(() => {
    if (!q) return setResults([]);
    const t = setTimeout(async () => {
      const r = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      setResults(await r.json());
    }, 400);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <>
      <input value={q} onChange={e => setQ(e.target.value)} />
      <ul>{results.map(r => <li key={r.id}>{r.name}</li>)}</ul>
    </>
  );
}
```

### Paginated API
```js
app.get("/api/posts", async (req, res) => {
  const page = Math.max(1, +req.query.page || 1);
  const limit = Math.min(50, +req.query.limit || 10);
  const [items, total] = await Promise.all([
    Post.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Post.countDocuments(),
  ]);
  res.json({ items, total, pages: Math.ceil(total / limit) });
});
```

### Utility functions
```js
const flatten = a => a.reduce((acc, x) => acc.concat(Array.isArray(x) ? flatten(x) : x), []);

function memoize(fn) {
  const cache = new Map();
  return (...args) => {
    const k = JSON.stringify(args);
    if (!cache.has(k)) cache.set(k, fn(...args));
    return cache.get(k);
  };
}

const groupBy = (arr, key) =>
  arr.reduce((acc, x) => ((acc[x[key]] ||= []).push(x), acc), {});

function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i];
    seen.set(nums[i], i);
  }
}

// Promise.all from scratch
function myAll(promises) {
  return new Promise((resolve, reject) => {
    const results = [];
    let done = 0;
    if (!promises.length) return resolve([]);
    promises.forEach((p, i) => {
      Promise.resolve(p).then(v => {
        results[i] = v;
        if (++done === promises.length) resolve(results);
      }).catch(reject);
    });
  });
}
```

**DSA to brush up:** arrays/strings, hashmap, two pointers, sliding window, stack/queue, recursion, sorting, binary search, basic trees, Big-O.

## 11. Behavioral & Resume Defence

### STAR method
**Definition:** A way to answer behavioral questions: **S**ituation, **T**ask, **A**ction, **R**esult.

Prepare 4–5 stories:
1. A hard bug you debugged
2. A performance improvement with numbers ("cut API latency from 1.2s to 200ms using an index and Redis cache")
3. A conflict or disagreement
4. Leading or mentoring someone
5. A failure and what you learned

### Be ready to explain every line of your resume
For each project: the problem, your role, architecture, tech choices and **why**, biggest challenge, what you'd improve, scale/numbers.

### Common questions
- Tell me about yourself (60–90 sec: background → current role → key achievement → why this role)
- Why are you leaving your job? (growth and learning; stay positive)
- Strengths and weaknesses
- Salary expectation (research a range first)
- Questions to ask them: team structure, tech stack, code review and testing practices, growth path

---

# Rapid-Fire Definitions (revise before the interview)

| Term | One-line definition |
|------|--------------------|
| Hoisting | Declarations are registered before code runs |
| Closure | Function that remembers its outer variables |
| Promise | Object for a future value (pending/fulfilled/rejected) |
| Event loop | Mechanism that runs queued async tasks when the call stack is empty |
| Middleware | Function between request and response with `(req, res, next)` |
| JWT | Signed token carrying user info, verified without server storage |
| Index | Sorted lookup structure for fast queries |
| Aggregation | Multi-stage pipeline to transform and analyze documents |
| Replica set | Copies of the same data for availability |
| Sharding | Splitting data across servers for scale |
| Virtual DOM | In-memory copy of the DOM used to compute minimal updates |
| Hook | Function that lets components use React features |
| Prop drilling | Passing props through layers that don't need them |
| Memoization | Caching the result of an expensive computation |
| CORS | Browser rule controlling cross-origin API calls |
| Idempotent | Repeating the call has the same effect as once |
| Stateless | Server keeps no user session between requests |
| Rate limiting | Capping requests per user/IP in a time window |
| Horizontal scaling | Adding more machines (vs. a bigger machine = vertical) |
| ACID | Atomicity, Consistency, Isolation, Durability for transactions |

---

# Final Tips
- **Define first, then explain.** Start with the one-line definition, then give an example. That is the format interviewers like.
- Say **"it depends"** and then say on what. That's the senior-level answer.
- If you don't know something, say what related thing you know and how you'd find out.
- After each day, write down what you forgot and revise only those items on the last evening.
- If you have spare time, build a small MERN app (auth + CRUD + pagination) end-to-end.
