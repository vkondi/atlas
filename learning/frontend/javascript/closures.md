[⬅️ Back to Frontend Engineering](../README.md)

# Closures: Lexical Scope & Memory Management

A closure is a function bundled with references to its surrounding lexical environment. Closures enable private state encapsulation, callbacks, and decorators. However, they keep parent scopes alive in memory, requiring careful management to avoid leaks.

---

## Why It Matters

Closures power React hooks, event handlers, and module patterns. Mismanaging closure references can leak gigabytes of memory in long-running applications. Understanding scope and garbage collection implications is crucial.

---

## Lexical Scoping

JavaScript uses **static (lexical) scoping**: variable resolution is determined by where code is written, not how it's called.

```javascript
const global = 'global';

function outer() {
  const outerVar = 'outer';

  function inner() {
    const innerVar = 'inner';
    console.log(innerVar); // 'inner' (local)
    console.log(outerVar); // 'outer' (parent scope)
    console.log(global); // 'global' (global scope)
  }

  return inner;
}

const closure = outer();
closure();
// Output: inner, outer, global
// Even though outer() finished, innerFunction still accesses outerVar!
```

---

## How Closures Work: The Scope Chain

When looking up a variable, JavaScript searches:

1. **Local scope** (current function)
2. **Enclosing scopes** (parent functions, via `[[Environment]]` reference)
3. **Global scope** (window in browser, globalThis in Node)

```javascript
function createMultiplier(factor) {
  // factor = 5 is captured in closure
  return function (x) {
    return x * factor; // Accesses factor from closure
  };
}

const double = createMultiplier(2);
const triple = createMultiplier(3);

console.log(double(10)); // 20
console.log(triple(10)); // 30
// Each closure has its own [[Environment]] pointing to its own factor value
```

---

## Private State Encapsulation

Closures hide state from external access:

```javascript
function createBankAccount(initialBalance) {
  let balance = initialBalance; // Private (not accessible from outside)

  return {
    deposit(amount) {
      balance += amount;
      return balance;
    },
    withdraw(amount) {
      if (amount <= balance) {
        balance -= amount;
        return balance;
      }
      throw new Error('Insufficient funds');
    },
    getBalance() {
      return balance;
    },
  };
}

const account = createBankAccount(100);
console.log(account.getBalance()); // 100
account.deposit(50);
console.log(account.getBalance()); // 150
// balance is NOT accessible: account.balance returns undefined
```

---

## Classic Pitfall: Loop Closures

### The Problem (with `var`)

```javascript
// ❌ Logs 3, 3, 3 (not 0, 1, 2!)
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// Why? var is function-scoped, not block-scoped.
// By the time setTimeout callbacks run, i = 3 (loop finished)
// All callbacks reference the same `i` variable
```

### Solutions

```javascript
// Solution 1: Use let (block-scoped)
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100); // Logs 0, 1, 2 ✅
}
// Each iteration gets its own block scope with its own `i`

// Solution 2: IIFE wrapper (pre-ES6)
for (var i = 0; i < 3; i++) {
  (function (capturedI) {
    setTimeout(() => console.log(capturedI), 100);
  })(i);
}
// IIFE creates new scope for each iteration
```

---

## Memory Management: WeakMap for Closures

Closures holding references can prevent garbage collection:

```javascript
// ❌ Potential memory leak
const listeners = new Map();

function addListener(element, callback) {
  if (!listeners.has(element)) {
    listeners.set(element, []);
  }
  listeners.get(element).push(callback);
}

// If element is removed from DOM, listeners Map still holds reference
// Element can't be garbage collected!

// ✅ Solution: WeakMap (weak references)
const listeners = new WeakMap();

function addListener(element, callback) {
  if (!listeners.has(element)) {
    listeners.set(element, []);
  }
  listeners.get(element).push(callback);
}
// If element is removed and no other references exist, GC can collect it
// WeakMap automatically removes entries for collected objects
```

---

## Production Pattern: Partial Application

```javascript
// Using closures for partial application
function createValidator(minLength) {
  return function (value) {
    return value.length >= minLength;
  };
}

const usernameValidator = createValidator(3);
const passwordValidator = createValidator(8);

console.log(usernameValidator('ab')); // false
console.log(usernameValidator('alice')); // true
console.log(passwordValidator('short')); // false
console.log(passwordValidator('securepass123')); // true
```

---

## Real-World Bug: Callback Memory Leak

**Problem**: React component with event listener never garbage collects.

```javascript
function ChatComponent() {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const listener = (newMessage) => {
      // Closure captures messages (which is a large array)
      setMessages([...messages, newMessage]); // ❌ BUG
    };
    socket.on('message', listener);
    // Listener holds closure reference to initial messages array
    // If component remounts, old listeners accumulate
    // return () => socket.off('message', listener); // FIX: cleanup
  }, [messages]); // Every render creates new listener
}

// ✅ Correct
useEffect(() => {
  const listener = (newMessage) => {
    setMessages((prev) => [...prev, newMessage]);
  };
  socket.on('message', listener);
  return () => socket.off('message', listener); // Cleanup!
}, []); // Empty deps: listener never recreated
```

---

## Best Practices

- ✅ Use `let`/`const` instead of `var` (block scoping)
- ✅ Always cleanup event listeners and timers
- ✅ Use WeakMap/WeakSet for DOM node metadata
- ✅ Avoid capturing large objects in closures unnecessarily
- ✅ Monitor closures in DevTools heap snapshots
- ❌ Don't forget cleanup functions in useEffect
- ❌ Don't hold references to removed DOM elements
- ❌ Don't create closures in hot loops

---

## Related Reading

- [Event Loop](./event-loop.md)
- [Prototypes & Inheritance](./prototypes.md)
- [React Hooks & Custom Patterns](../react/hooks/custom-hooks-patterns.md)

---

- **Why it fails**: `var` is function-scoped. The loop shares a single variable binding `i`. When the timers execute, `i` has already mutated to `3`.
- **Why it works**: `let` is block-scoped. Each loop iteration creates a new lexical scope and variable binding for `i`, which the timeout closure captures.

---

## Real-World Production Learnings

In a custom React hook managing data charts (`useDataChart`), we stored a large history object containing thousands of rows. The hook returned a closure function to update the layout. The parent component passed this closure function to a third-party global event emitter. When the parent component unmounted, the event emitter was not cleared. Because the emitter retained a reference to the closure, the entire parent lexical scope—including the huge history data object—remained in memory. Unbinding the event listener on unmount resolved the leak.

---

## Related Reading

- [JavaScript Basics](./basics.md)
- [React Hooks Basics](../react/hooks/basics.md)
- [Unit Testing Mocking Strategies](../../testing/unit-testing/mocking-strategies.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.javascript.closures.md)

```

```
