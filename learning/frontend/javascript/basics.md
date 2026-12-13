[⬅️ Back to Frontend Engineering](../README.md)

# JavaScript Fundamentals: Runtime & Compilation

JavaScript is a single-threaded, dynamically typed language designed for event-driven execution. Modern applications demand understanding runtime internals: how V8 compiles code, how memory is managed, and how to structure code that remains performant as complexity grows.

---

## Why It Matters

JavaScript execution shares a single main thread with browser paint cycles. Memory leaks don't just slow execution—they freeze the UI. Unoptimized algorithms cause frame drops. Garbage collection pauses can render long-running SPAs unusable. Understanding these fundamentals is the difference between responsive applications and frozen tabs.

---

## JavaScript's Type System

### Dynamic & Structural Typing

JavaScript doesn't bind type constraints to variables. Instead, types attach to runtime values:

```javascript
let x = 42; // x is a number
x = 'hello'; // x is now a string
x = { name: 'John' }; // x is now an object

// Type coercion happens implicitly (avoid!)
console.log(5 + '5'); // '55' (number + string)
console.log(5 == '5'); // true (loose equality coerces)
console.log(5 === '5'); // false (strict equality, always use this)
```

**Rule**: Always use `===` and `!==` to avoid implicit type coercion bugs.

---

## V8 Runtime Compilation Model

Modern JavaScript engines (Chrome's V8, Node.js) use a **Just-In-Time (JIT)** compilation strategy:

```
     Source Code
         ↓
    [Ignition Interpreter]  ← First run: bytecode compilation (fast)
         ↓
    [Monitor Runtime Profile]
         ↓
    [TurboFan Optimizer]    ← Repeated calls with same types: compile to machine code
         ↓
    [Optimized Native Code]
         ↓ (if argument types change)
    [Deoptimization]        ← Fall back to bytecode (performance penalty)
```

### Key Implications

**Avoid Polymorphic Functions**:

```javascript
// ❌ Anti-Pattern: Switching argument types triggers deoptimization
function process(data) {
  if (typeof data === 'string') {
    return data.toUpperCase();
  } else if (Array.isArray(data)) {
    return data.map((x) => x * 2);
  }
}
// First call with string → V8 optimizes for strings
// Second call with array → Deoptimizes, falls back to bytecode

// ✅ Correct: Consistent types allow optimization
function processString(data) {
  return data.toUpperCase();
}
function processArray(data) {
  return data.map((x) => x * 2);
}
```

**Maintain Object Shapes**:

```javascript
// ❌ Anti-Pattern: Changing object structure
const user = { name: 'Alice' };
user.age = 30; // Adding property → new hidden class
delete user.name; // Deleting property → new hidden class

// ✅ Correct: Define all properties upfront
const user = { name: 'Alice', age: 30 };
// Consistent shape → V8 uses inline caches for fast lookups
```

---

## Memory Architecture: Stack vs. Heap

### Stack Memory (Fast, Automatic)

- Stores primitive values: numbers, booleans, strings, symbols
- Stores references (pointers) to objects
- Automatically reclaimed when execution scope ends
- Size limit: Typically 1-8MB (stack overflow if exceeded)

```javascript
function example() {
  const num = 42; // Stack: primitive
  const str = 'hello'; // Stack: primitive
  const ref = {}; // Stack: reference → Heap: object
}
// When function returns, stack frame deallocates; num, str, ref are gone
```

### Heap Memory (Large, Dynamic)

- Stores objects, arrays, closures
- Size limit: Typically available system RAM (several GB)
- Requires garbage collection for cleanup

---

## Garbage Collection: Generational Mark-and-Sweep

JavaScript engines use **generational garbage collection** because most objects die young:

```
Heap Divided Into:

Young Generation (Nursery)      Old Generation
─────────────────────          ─────────────────
 ┌─ Quickly collected          ┌─ Collected less often
 │  (~10ms per collection)      │  (~100ms per collection)
 │  High frequency              │  Low frequency
 │  (every few seconds)         │  (every few minutes)
 └─ Short-lived objects         └─ Long-lived objects
```

**Mark Phase**: Starting from GC roots (global object, active call stack), recursively mark reachable objects.

**Sweep Phase**: Unmarked objects are reclaimed.

### Production Impact

```javascript
// ❌ Anti-Pattern: Creating garbage
setInterval(() => {
  const data = { timestamp: Date.now(), value: Math.random() };
  globalHistoryArray.push(data); // Array grows unbounded
  // After 1 hour: Array has 3.6 million objects, heap = 1GB+
  // GC pauses freeze UI for 500ms
}, 1000);

// ✅ Correct: Bounded allocation
const MAX_SIZE = 100;
setInterval(() => {
  const data = { timestamp: Date.now(), value: Math.random() };
  if (globalHistory.length >= MAX_SIZE) {
    globalHistory.shift(); // Remove oldest
  }
  globalHistory.push(data);
  // Heap stays at ~10MB, GC pauses are <5ms
}, 1000);
```

---

## Hidden Classes & Inline Caches

V8 uses hidden classes to optimize object property access:

```javascript
// Two objects with identical properties get the same hidden class
class Point {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
}

const p1 = new Point(0, 0);
const p2 = new Point(10, 20);
// Both share the same hidden class → fast property access

// But if you do this:
p1.z = 30; // p1 gets a new hidden class → slow property access
```

**Rule**: Use classes or object literals with consistent property definitions. Avoid dynamic property assignment.

---

## Real-World Production Case Study

**Problem**: Portfolio tracking dashboard crashed after 45 minutes of real-time updates.

**Root Cause**:

```javascript
// ❌ Buggy code
const priceHistory = [];
setInterval(() => {
  const update = { timestamp: Date.now(), price: getCurrentPrice() };
  priceHistory.push(update); // Array grows indefinitely
}, 500);
```

After 1 hour: 7,200 updates × ~200 bytes = 1.4MB per asset × 50 assets = 70MB+. GC pauses hit 500ms, freezing the UI.

**Solution**:

```javascript
// ✅ Fixed code
const MAX_HISTORY = 100;
const priceHistory = [];

setInterval(() => {
  const update = { timestamp: Date.now(), price: getCurrentPrice() };
  if (priceHistory.length >= MAX_HISTORY) {
    priceHistory.shift(); // Keep bounded
  }
  priceHistory.push(update);
}, 500);
// Heap usage: ~20KB (constant), GC pauses: <1ms
```

---

## Best Practices Checklist

- ✅ Use strict equality (`===`) to avoid coercion bugs
- ✅ Maintain consistent object shapes (defined properties)
- ✅ Use classes instead of dynamic property assignment
- ✅ Freeze static objects with `Object.freeze()`
- ✅ Clean up event listeners and timers on component disposal
- ✅ Monitor heap size in long-running applications
- ✅ Use Chrome DevTools Memory profiler to find leaks
- ❌ Don't create unbounded arrays/objects in loops
- ❌ Don't dynamically add/delete properties
- ❌ Don't forget to clear references in closures

---

## Related Reading

- [The Event Loop](./event-loop.md)
- [Closures & Scope](./closures.md)
- [Asynchronous Programming](./async-programming.md)
- [React Performance](../react/performance/basics.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.javascript.basics.md)
