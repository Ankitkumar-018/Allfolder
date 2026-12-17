# Day 1: Deep JavaScript Core (4.5 h)

| Time | Block | Topic |
|---|---|---|
| 0:00-0:40 | B1 | Execution context, call stack, hoisting, TDZ, var/let/const |
| 0:40-1:25 | B2 | Scope chain, lexical environment, closures |
| 1:25-1:35 | | Break |
| 1:35-2:20 | B3 | `this`, call/apply/bind, arrow functions |
| 2:20-3:05 | B4 | Prototypes, inheritance, classes |
| 3:05-3:35 | B5 | Copying, references, immutability |
| 3:35-4:30 | B6 | Exercises (Practice file: O1-O8, J6-J8), revision sheet |

---

## B1. Execution context, hoisting, TDZ

### Concept
Before running code, the engine creates an **execution context (EC)**: the environment in which code runs (variables, functions, `this`).

- **Global EC**: created once at program start.
- **Function EC**: created on every function call.

Each EC has two phases:
1. **Creation phase**: scans the code and registers declarations.
   - `var` -> `undefined`
   - function declaration -> stored fully (name + body)
   - `let` / `const` / `class` -> registered but **uninitialized** (Temporal Dead Zone)
2. **Execution phase**: runs line by line, assigning values.

The **call stack** is LIFO. A call pushes its EC; a return pops it. Infinite recursion -> `RangeError: Maximum call stack size exceeded`.

### How it works internally
Each EC holds a **Lexical Environment**: a record of bindings plus an `outer` reference to the parent environment. Following `outer` links is the **scope chain**. `var` bindings live in the function-level environment; `let`/`const` live in the block's own environment.

"Hoisting" does not physically move code. Declarations are registered in the creation phase, so they exist before execution reaches them.

| | var | let | const | function declaration |
|---|---|---|---|---|
| Scope | function | block | block | function (block in strict mode) |
| Hoisted | yes, `undefined` | yes, TDZ | yes, TDZ | yes, fully |
| Redeclare | yes | no | no | yes |
| Reassign | yes | yes | no (object contents can mutate) | yes |

**TDZ**: the span from the start of the block to the line of declaration. Accessing the binding there throws `ReferenceError`. Even `typeof x` throws for a TDZ binding.

### Example

```js
console.log(a);          // 1
console.log(greet());    // 2
console.log(sayHi);      // 3
// console.log(b);       // 4 -> ReferenceError

var a = 10;
let b = 20;
function greet() { return "hello"; }
var sayHi = function () { return "hi"; };
```

Output: `undefined`, `"hello"`, `undefined`; line 4 would throw `ReferenceError: Cannot access 'b' before initialization`.

Line by line:
1. `a` is hoisted as `undefined`; assignment happens later.
2. `greet` is hoisted with its body, so calling early works.
3. `sayHi` is a function *expression*: only the `var` is hoisted. Calling `sayHi()` before the assignment gives `TypeError: sayHi is not a function`.
4. `b` is in TDZ.

### Edge cases

```js
// var in loops
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log(j)); // 0 1 2
// let creates a fresh binding per iteration.

// var + function same name: function wins at creation, then var assignment overwrites at runtime
console.log(typeof foo); // "function"
var foo = 5;
function foo() {}

// const protects the binding, not the value
const user = { name: "A" };
user.name = "B";   // fine
// user = {};      // TypeError

// shadowing + TDZ
let x = 1;
{ console.log(x); let x = 2; } // ReferenceError (inner x shadows, is in TDZ)
```

Common mistakes:
- Saying "let is not hoisted". It is hoisted but in TDZ.
- Forgetting that function expressions and arrow functions assigned to `var` are not callable before assignment.
- Accidental globals: assigning to an undeclared name creates a global in sloppy mode (error in strict mode / ES modules).

### Interview questions
1. (Easy) Difference between var, let, const?
2. (Easy) What is hoisting? Are let/const hoisted?
3. (Medium) What is TDZ? Does `typeof` protect you from it?
4. (Medium) Output and why:
   ```js
   var x = 1;
   function test() { console.log(x); var x = 2; }
   test();
   ```
5. (Hard) Same code with `let x = 2`. What happens and what does the engine do?

Follow-ups an interviewer may ask: Are classes hoisted? (Yes, TDZ.) How do function declarations in blocks behave? What causes stack overflow and how would you convert deep recursion to iteration?

Trade-off / practice: default to `const`, use `let` when reassigning, avoid `var`. In an insurance app keep premium tables, plan configs and API clients as `const`.

---

## B2. Scope chain, lexical environment, closures

### Concept
**Lexical scoping**: a function's scope is decided by *where it is written*, not where it is called.

A **closure** is a function bundled with references to its surrounding lexical environment. The inner function keeps access to outer variables even after the outer function has returned.

### Internals
When a function is *created*, it stores a hidden `[[Environment]]` reference to the lexical environment where it was defined. On a call, a new EC is created whose `outer` is that stored environment. Variables referenced by a surviving closure are **not garbage collected** because the environment stays reachable.

### Example 1: private state (counter)

```js
function createCounter() {
  let count = 0;                 // private, lives in createCounter's environment
  return {
    inc: () => ++count,
    dec: () => --count,
    get: () => count,
  };
}
const c = createCounter();
c.inc(); c.inc();
console.log(c.get()); // 2
console.log(c.count); // undefined (not accessible)
```
Each call of `createCounter` creates a separate environment, so counters are independent.

### Example 2: insurance-flavoured: premium calculator factory

```js
function makePremiumCalculator(baseRate, gstPercent) {
  return function (sumInsured, ageFactor = 1) {
    const premium = (sumInsured / 1000) * baseRate * ageFactor;
    return +(premium * (1 + gstPercent / 100)).toFixed(2);
  };
}
const familyFloater = makePremiumCalculator(3.2, 18);
console.log(familyFloater(500000, 1.2)); // 2265.6
```

### Example 3: classic loop trap and fixes

```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3
// Fix A: let
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 0 1 2
// Fix B: IIFE capturing value
for (var i = 0; i < 3; i++) ((j) => setTimeout(() => console.log(j)))(i); // 0 1 2
```

### Practical uses
- Data privacy / module pattern
- Function factories, partial application, currying
- Memoization caches
- Debounce/throttle timers
- Event handlers that remember context
- React hooks (state and effects capture values from a render, i.e. closures)

### Pitfalls
- **Memory leaks**: a long-lived closure holding a big object (for example a large claims list) keeps it alive.
- **Stale closures** in React/async code (covered on Day 3).
- Loop + `var` trap above.

### Interview questions
1. (Easy) What is a closure? Give a real example.
2. (Medium) Print 0,1,2 after 100 ms using `var` without `let`.
3. (Medium) Implement a function `once(fn)` using a closure.
4. (Hard) What does this log and why?
   ```js
   function outer() {
     var fns = [];
     for (var i = 0; i < 3; i++) fns.push(function () { return i; });
     return fns;
   }
   console.log(outer().map(f => f()));
   ```
   Answer: `[3,3,3]`; all closures share one `i`.
5. (Hard) How can closures cause memory leaks and how do you avoid them?

Follow-ups: Closure vs scope? Do closures copy values or keep references? (References to the binding.) How do closures relate to garbage collection?

---

## B3. `this`, call/apply/bind, arrow functions

### Rules (priority high to low)
1. **`new` binding**: `new Fn()` -> `this` is the new object.
2. **Explicit binding**: `call`, `apply`, `bind` -> `this` is what you pass.
3. **Implicit binding**: `obj.method()` -> `this` is `obj`.
4. **Default binding**: plain call `fn()` -> `undefined` in strict mode / modules, `globalThis` in sloppy mode.
5. **Arrow functions** have **no own `this`**; they capture `this` lexically from the enclosing scope. `call/apply/bind` cannot change it, and they cannot be used with `new`.

### Example

```js
const policy = {
  id: "P1",
  show() { console.log(this.id); },
  showArrow: () => console.log(this?.id),
  later() { setTimeout(function () { console.log(this?.id); }, 0); },
  laterArrow() { setTimeout(() => console.log(this.id), 0); },
};
policy.show();        // "P1" (implicit)
policy.showArrow();   // undefined (arrow takes this from module/global scope)
policy.later();       // undefined (plain callback, default binding)
policy.laterArrow();  // "P1" (arrow captures this from laterArrow)

const lost = policy.show;
lost();               // undefined or TypeError in strict mode: this is lost
const fixed = policy.show.bind(policy);
fixed();              // "P1"
```

### call / apply / bind

```js
function intro(city, state) { return `${this.name} from ${city}, ${state}`; }
const u = { name: "Asha" };
intro.call(u, "Pune", "MH");     // args listed
intro.apply(u, ["Pune", "MH"]);  // args as array
const bound = intro.bind(u, "Pune"); // returns new function (partial application)
bound("MH");
```
`bind` returns a new function, with `this` permanently fixed (re-binding has no effect). `call`/`apply` invoke immediately.

### Classes and `this`
Passing a method as a callback loses `this`:
```js
class Cart {
  items = [];
  add(x) { this.items.push(x); }
  addArrow = (x) => { this.items.push(x); }; // class field arrow: bound per instance
}
const { add, addArrow } = new Cart();
// add(1)      -> TypeError (this undefined)
// addArrow(1) -> works
```
This is why React class components used `this.handler = this.handler.bind(this)`.

### Interview questions
1. (Easy) What decides the value of `this`?
2. (Medium) Why is `this` undefined in a callback passed to `setTimeout` or array methods?
3. (Medium) Difference between call, apply, bind.
4. (Hard) Output?
   ```js
   const obj = { a: 1, f() { return () => this.a; } };
   const g = obj.f();
   console.log(g.call({ a: 2 })); // 1
   ```
5. (Hard) Implement `Function.prototype.myBind` (exercise J6).

Follow-ups: Can you `new` an arrow function? (No.) What is `this` inside a DOM event handler (`function` vs arrow)? What is `globalThis`?

---

## B4. Prototypes, inheritance, classes

### Concept
Every object has an internal `[[Prototype]]` link (accessible via `Object.getPrototypeOf(obj)`, legacy `__proto__`). Property lookup walks this **prototype chain** until found or `null`.

Functions have a `.prototype` property: the object that becomes the `[[Prototype]]` of instances created with `new`.

```js
function Person(name) { this.name = name; }
Person.prototype.greet = function () { return "Hi " + this.name; };

const p = new Person("Ravi");
p.greet();                                   // found on Person.prototype
Object.getPrototypeOf(p) === Person.prototype; // true
p.hasOwnProperty("greet");                   // false (inherited)
```

What `new` does: (1) creates an empty object, (2) links its prototype to `Fn.prototype`, (3) runs `Fn` with `this` = that object, (4) returns the object (unless the function returns another object).

### Inheritance

```js
class Policy {
  constructor(id) { this.id = id; }
  describe() { return `Policy ${this.id}`; }
  static create(id) { return new this(id); }
}
class HealthPolicy extends Policy {
  #claims = [];                        // private field
  constructor(id, sumInsured) {
    super(id);                         // must come before using this
    this.sumInsured = sumInsured;
  }
  describe() { return super.describe() + ` (SI ${this.sumInsured})`; }
  addClaim(c) { this.#claims.push(c); }
  get claimCount() { return this.#claims.length; }
}
const hp = new HealthPolicy("H1", 500000);
hp.describe(); // "Policy H1 (SI 500000)"
```
`class` is syntax sugar over prototypes: `typeof Policy === "function"`, methods live on `Policy.prototype`, `extends` wires the prototype chain, `super` calls the parent.

Differences vs constructor functions: classes are not callable without `new`, are in TDZ before declaration, always strict mode, support `#private`, `static`, getters/setters.

### Other ways
```js
const base = { hello() { return "hi"; } };
const child = Object.create(base);  // child.__proto__ === base
```

### Edge cases
```js
const a = {}; 
console.log(a.toString === Object.prototype.toString); // true
Array.prototype.last = function () { return this[this.length - 1]; }; // avoid extending built-ins in production
console.log([1,2,3].last()); // 3
for (const k in p) console.log(k); // for...in includes inherited enumerable props; use hasOwn / Object.keys
```
Shadowing: setting `p.greet = ...` creates an own property, hiding the prototype's one. Shared mutable state on a prototype (arrays/objects) is shared by all instances, a classic bug.

### Interview questions
1. (Easy) What is the prototype chain?
2. (Medium) Difference between `__proto__` and `prototype`.
3. (Medium) What does `new` do? Write a `myNew` function (J8 variant).
4. (Hard) Are ES6 classes "real classes"? Explain.
5. (Hard) Implement inheritance without `class` using `Object.create` and fix the constructor property.

Follow-ups: `instanceof` mechanics (checks prototype chain). Composition vs inheritance. Mixins. `Object.setPrototypeOf` performance issues.

---

## B5. Shallow vs deep copy, references, immutability

### Concept
Primitives are copied by value; objects/arrays/functions are copied by **reference** (the variable holds a pointer).

```js
const a = { n: 1, inner: { v: 1 } };
const b = a;               // same reference
b.n = 2; console.log(a.n); // 2

const s1 = { ...a };       // shallow copy: top level copied, nested shared
s1.inner.v = 99; console.log(a.inner.v); // 99 (shared!)
s1.n = 5; console.log(a.n);              // 2 (top-level independent)
```

Shallow tools: spread `{...o}`/`[...a]`, `Object.assign`, `Array.slice`, `Array.from`.
Deep tools:
- `structuredClone(obj)` (modern; handles Date, Map, Set, cycles; **throws** on functions, drops prototype/class instances' methods)
- `JSON.parse(JSON.stringify(o))` (loses `undefined`, functions, Symbols, converts Date to string, `NaN`/`Infinity` to `null`, throws on cycles, Map/Set become `{}`)
- Hand-written recursive clone or `lodash.cloneDeep`

### Immutable update patterns (essential for React)
```js
const state = { user: { name: "A", tags: ["x"] }, count: 1 };
const next = {
  ...state,
  user: { ...state.user, tags: [...state.user.tags, "y"] },
};
// state unchanged; only changed path gets new references (structural sharing)
```
Array: `map`, `filter`, `[...arr, x]`, `arr.toSorted()`, `toSpliced()`, `with()` (modern) instead of `push`, `splice`, `sort`.

### `Object.freeze`
Shallow only: freezes top-level properties; nested objects remain mutable. Use recursion for deep freeze. `const` != immutable.

### Equality
`===` compares references for objects: `{} === {}` is `false`. `Object.is(NaN, NaN)` is `true`. This is why React compares props/state with `Object.is` and why mutating state in place fails to trigger re-renders.

### Interview questions
1. (Easy) Shallow vs deep copy.
2. (Medium) Why does `JSON.parse(JSON.stringify(x))` fail for some objects?
3. (Medium) How do you update nested state immutably?
4. (Hard) Write `deepClone` handling Date, arrays, cycles (J7).
5. (Hard) Does `Object.freeze` make an object immutable?

---

## Day 1 revision sheet

- EC: creation + execution phases; call stack LIFO.
- var -> undefined, let/const/class -> TDZ, function decl -> fully hoisted.
- Closure = function + reference to its defining lexical environment.
- Closures keep variables alive; watch leaks and stale values.
- `this` order: new > call/apply/bind > obj.method > default; arrow = lexical this.
- `bind` returns new function; `call`/`apply` invoke.
- Prototype chain lookup; `class` is sugar over prototypes.
- `new` = create object, link prototype, run constructor, return object.
- Objects are references; spread = shallow; `structuredClone` = deep (no functions).
- Immutable updates: copy changed path only.

## Day 1 exercises (open `06-Practice-Exercises.md`)
O1-O8 (output prediction), J6 (bind polyfill), J7 (deepClone), J8 (`myNew`/`once`). Attempt first, then send answers in chat.

## Common one-line answers
- "What is a closure?": a function that remembers variables from the scope where it was created, even after that scope has finished executing.
- "Is let hoisted?": yes, but it stays in the Temporal Dead Zone until its declaration runs, so early access throws ReferenceError.
- "Arrow vs normal function?": arrow has lexical `this`, no `arguments`, cannot be a constructor.
