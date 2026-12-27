[⬅️ Back to Frontend Engineering](../README.md)

# The Event Loop: Task Scheduling & Priorities

The Event Loop coordinates JavaScript's single-threaded execution with asynchronous operations (network, timers, DOM). Understanding task priorities is essential for performance: microtasks have higher priority than macrotasks, and rendering occurs between them.

---

## Why It Matters

JavaScript shares a single thread with browser rendering. Long-running code freezes the UI. Knowing when tasks execute determines whether UI updates appear smooth (60fps) or janky (dropped frames). Improper scheduling can cause visual lag, unresponsive inputs, and stale rendered state.

---

## Runtime Architecture: Call Stack & Queues

```
┌─────────────────┐
│   Call Stack    │  Executes synchronous code
└────────┬────────┘  (functions in LIFO order)
         │
         ├─── [Web APIs / Background Threads]
         │    (setTimeout, fetch, DOM events)
         │
    ┌────v─────────────────┐
    │  Microtask Queue      │  (High Priority)
    │  - Promise.then/catch │
    │  - queueMicrotask()   │
    │  - MutationObserver   │
    └────┬─────────────────┘
         │  [RENDERING]
    ┌────v─────────────────┐
    │  Macrotask Queue      │  (Low Priority)
    │  - setTimeout         │
    │  - setInterval        │
    │  - setImmediate       │
    │  - I/O                │
    └───────────────────────┘
```

---

## Event Loop Execution Phases

Each iteration of the Event Loop follows these exact steps:

1. **Execute all synchronous code** until Call Stack is empty
2. **Flush ENTIRE Microtask Queue** (all pending microtasks)
3. **[BROWSER RENDERING]** Layout, paint, visual updates
4. **Execute ONE Macrotask** from queue
5. **Loop back to step 1**

### Critical: Microtask Queue Complete Flush

```javascript
// Microtasks completely empty before moving to rendering or next macrotask
Promise.resolve()
  .then(() => console.log('Microtask 1'))
  .then(() => console.log('Microtask 2'))
  .then(() => console.log('Microtask 3'));

// All 3 execute before any setTimeout

setTimeout(() => console.log('Macrotask'), 0);

// Output:
// Microtask 1
// Microtask 2
// Microtask 3
// Macrotask
```

---

## Microtasks vs. Macrotasks

| Feature            | Microtasks                                         | Macrotasks                               |
| ------------------ | -------------------------------------------------- | ---------------------------------------- |
| **Scheduled by**   | Promises, queueMicrotask, MutationObserver         | setTimeout, setInterval, I/O, DOM events |
| **Queue Flushing** | Completely emptied before anything else            | One at a time, with rendering between    |
| **Can Block UI**   | Yes (infinite recursive microtasks freeze browser) | No (browser yields between macrotasks)   |
| **Use Case**       | Dependent operations (chain of fetches)            | Independent operations (polling, timers) |

---

## Common Pitfall: Infinite Microtask Loop

```javascript
// ❌ DANGEROUS: Infinite microtask recursion freezes browser
function badCode() {
  Promise.resolve().then(() => badCode());
}
badCode(); // Browser becomes unresponsive!

// ✅ Correct: Use macrotask for safe recursion
function goodCode(count) {
  if (count <= 0) return;
  console.log(count);
  setTimeout(() => goodCode(count - 1), 0);
}
goodCode(1000); // Runs safely, allows rendering between iterations
```

---

## Production Pattern: Long-Running Computations

When processing large datasets, yield to the Event Loop to keep UI responsive:

```javascript
// ❌ Blocking: Freezes UI for 8+ seconds
function parseCSVSync(csv) {
  const rows = csv.split('\n');
  return rows.map((row) => JSON.parse(row));
}

// ✅ Non-blocking: Yields periodically
async function parseCSVAsync(csv) {
  const rows = csv.split('\n');
  const results = [];
  const BATCH_SIZE = 1000;

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    results.push(...batch.map((row) => JSON.parse(row)));

    // Yield to event loop every batch
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  return results;
}

// Real example: 50,000-row CSV
// Sync version: 8.2 seconds (UI frozen)
// Async version: 8.5 seconds (UI responsive the entire time!)
```

---

## Understanding Execution Order

```javascript
console.log('Start');

setTimeout(() => console.log('setTimeout 1'), 0);

Promise.resolve()
  .then(() => {
    console.log('Promise 1');
    setTimeout(() => console.log('setTimeout 2'), 0);
  })
  .then(() => console.log('Promise 2'));

setTimeout(() => console.log('setTimeout 3'), 0);

console.log('End');

// Output:
// Start
// End
// Promise 1
// Promise 2
// setTimeout 1
// setTimeout 3
// setTimeout 2

// Explanation:
// 1. Synchronous: Start, End
// 2. Microtasks: Promise 1 (which schedules setTimeout 2), Promise 2
// 3. Macrotasks: setTimeout 1, setTimeout 3, setTimeout 2 (scheduled during Promise 1)
```

---

## Best Practices

- ✅ Use Promises for dependent operations (guaranteed microtask ordering)
- ✅ Use setTimeout for independent tasks (doesn't block rendering)
- ✅ Batch large computations into chunks with setTimeout yields
- ✅ Monitor with Chrome DevTools Performance tab
- ✅ Use requestAnimationFrame for DOM updates (synced to 60fps)
- ❌ Don't create infinite microtask loops
- ❌ Don't put long computations in Promise chains
- ❌ Don't rely on setTimeout(fn, 0) timing (depends on queue length)

---

## Related Reading

- [Asynchronous Programming](./async-programming.md)
- [JavaScript Basics](./basics.md)
- [React Rendering Pipeline](../react/fundamentals/basics.md)

---

Promise.resolve().then(() => {
console.log('3'); // Microtask
});

queueMicrotask(() => {
console.log('4'); // Microtask
});

console.log('5'); // Synchronous

// Expected Output: 1, 5, 3, 4, 2

```

---

## Related Reading

- [JavaScript Basics](./basics.md)
- [Asynchronous JavaScript](./async-programming.md)
- [Browser Rendering Pipeline](../browser-internals/rendering-pipeline.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.javascript.event-loop.md)
```
