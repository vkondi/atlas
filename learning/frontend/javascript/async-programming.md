[⬅️ Back to Frontend Engineering](../README.md)

# Asynchronous Programming Patterns

Asynchronous programming manages operations that complete in the future (network requests, timers, file I/O) without blocking the main thread. Modern JavaScript provides multiple tools: Promises, async/await, AbortController, and streaming APIs.

---

## Why It Matters

Virtually all modern applications are asynchronous. Mishandling async operations causes:

- **Race conditions**: Stale data overwrites fresh requests
- **Memory leaks**: Dangling promises preventing garbage collection
- **Unhandled rejections**: Silent failures going unnoticed
- **Stale UI**: Slower requests completing after newer ones

---

## Promises: The Foundation

A `Promise` is a proxy for an eventual result of an asynchronous operation. Three states:

```javascript
const promise = new Promise((resolve, reject) => {
  // Executor runs synchronously immediately
  setTimeout(() => {
    resolve('success'); // Transitions to fulfilled
    // reject('error');  // Can only transition once
  }, 1000);
});

// pending → fulfilled
promise
  .then((result) => console.log(result)) // Runs when resolved
  .catch((error) => console.error(error)) // Runs when rejected
  .finally(() => console.log('done')); // Runs in both cases
```

**Key Point**: Only `.then()`, `.catch()`, `.finally()` are deferred to the **Microtask Queue**. The executor runs immediately.

---

## Async/Await: Syntactic Sugar

Async/await makes Promises feel synchronous but doesn't block the thread:

```javascript
// Before (Promise chains)
function fetchUser() {
  return fetch('/api/user')
    .then((res) => res.json())
    .then((user) => fetchPosts(user.id))
    .then((posts) => ({ user, posts }))
    .catch((err) => console.error(err));
}

// After (async/await)
async function fetchUser() {
  try {
    const userRes = await fetch('/api/user');
    const user = await userRes.json();

    const postsRes = await fetch(`/api/posts?userId=${user.id}`);
    const posts = await postsRes.json();

    return { user, posts };
  } catch (err) {
    console.error(err);
  }
}
```

**How it works**:

- `async` function always returns a Promise
- `await` pauses execution, yields to event loop, resumes when Promise settles
- Makes code feel imperative while remaining non-blocking

---

## Concurrency Utilities: Promise Combinators

| Method                 | Behavior                                                      | Use Case                                        |
| ---------------------- | ------------------------------------------------------------- | ----------------------------------------------- |
| `Promise.all()`        | Resolves when **all** succeed. Fails if **any** reject        | Multiple dependent requests (all-or-nothing)    |
| `Promise.allSettled()` | Resolves when **all** finish (success or fail). Never rejects | Independent requests (track results separately) |
| `Promise.race()`       | Settles with first result (resolve or reject)                 | Timeout patterns                                |
| `Promise.any()`        | Resolves with first success. Rejects if **all** fail          | Fallback patterns (CDN mirrors)                 |

### Examples

```javascript
// All: Fetch user data, settings, and notifications together
async function loadDashboard(userId) {
  try {
    const [user, settings, notifications] = await Promise.all([
      fetch(`/api/users/${userId}`).then((r) => r.json()),
      fetch(`/api/settings/${userId}`).then((r) => r.json()),
      fetch(`/api/notifications/${userId}`).then((r) => r.json()),
    ]);
    return { user, settings, notifications };
  } catch (err) {
    // If ANY fail, entire call fails
    throw new Error('Dashboard load failed: ' + err.message);
  }
}

// AllSettled: Track all results independently
async function trackEvents(events) {
  const results = await Promise.allSettled(
    events.map((event) => sendToAnalytics(event)),
  );

  // All requests completed (some may have failed)
  results.forEach((result, i) => {
    if (result.status === 'fulfilled') {
      console.log(`Event ${i} sent successfully`);
    } else {
      console.warn(`Event ${i} failed:`, result.reason);
    }
  });
}

// Race: Timeout wrapper
async function fetchWithTimeout(url, timeoutMs) {
  return Promise.race([
    fetch(url).then((r) => r.json()),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Timeout')), timeoutMs),
    ),
  ]);
}

// Any: Try multiple CDN mirrors
async function fetchFromCDN(assetPath) {
  return Promise.any([
    fetch(`https://cdn1.example.com/${assetPath}`),
    fetch(`https://cdn2.example.com/${assetPath}`),
    fetch(`https://cdn3.example.com/${assetPath}`),
  ]);
}
```

---

## Race Conditions: The AbortController Pattern

**Problem**: Rapid user input (search, filter) sends multiple requests. Slower requests finish after faster ones, overwriting fresh data.

```javascript
// ❌ Anti-Pattern: Race condition
async function search(query) {
  const res = await fetch(`/api/search?q=${query}`);
  const results = await res.json();
  setSearchResults(results); // Stale data overwrites fresh!
}

// User types 'a' → Request 1 starts
// User types 'ab' → Request 2 starts
// Request 2 completes: setSearchResults(results for 'ab')
// Request 1 completes (slow): setSearchResults(results for 'a') ← WRONG!
```

**Solution**: Abort previous requests

```javascript
// ✅ Correct: Abort obsolete requests
let abortController = null;

async function search(query) {
  // Cancel previous search
  if (abortController) {
    abortController.abort();
  }

  abortController = new AbortController();

  try {
    const res = await fetch(`/api/search?q=${query}`, {
      signal: abortController.signal,
    });
    const results = await res.json();
    setSearchResults(results);
  } catch (err) {
    if (err.name === 'AbortError') {
      console.log('Search aborted (user entered new query)');
    } else {
      console.error('Search failed:', err);
    }
  }
}
```

---

## Promise.withResolvers() (ES2024)

New convenience method to avoid nested Promise constructors:

```javascript
// Before (awkward)
let resolve, reject;
const promise = new Promise((res, rej) => {
  resolve = res;
  reject = rej;
});

// After (clean)
const { promise, resolve, reject } = Promise.withResolvers();

setTimeout(() => resolve('done'), 1000);
```

---

## Streaming APIs for Large Responses

For large file downloads or streaming data, `Response.body.getReader()` avoids loading entire response into memory:

```javascript
async function downloadLargeFile(url) {
  const response = await fetch(url);
  const reader = response.body.getReader();
  const chunks = [];

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);

      // Report progress
      const totalBytes = response.headers.get('content-length');
      const receivedBytes = chunks.reduce(
        (sum, chunk) => sum + chunk.length,
        0,
      );
      console.log(
        `Downloaded: ${((receivedBytes / totalBytes) * 100).toFixed(1)}%`,
      );
    }
  } finally {
    reader.releaseLock();
  }
}
```

---

## Real-World Production Bug Fix

**Problem**: Banking dashboard showed wrong account transactions when users rapidly switched accounts.

**Root Cause**: User switched from Account A to Account B. Request for A was slow. By the time it returned, the UI displayed B's data, but the fetch response overwrote it with A's data.

**Solution**:

```javascript
class AccountService {
  constructor() {
    this.abortController = null;
  }

  async loadAccount(accountId) {
    // Abort any in-flight request for different account
    if (this.abortController) {
      this.abortController.abort();
    }

    this.abortController = new AbortController();

    try {
      const res = await fetch(`/api/accounts/${accountId}`, {
        signal: this.abortController.signal,
      });
      return await res.json();
    } catch (err) {
      if (err.name !== 'AbortError') throw err;
      // Abort is expected when switching accounts
    }
  }
}

// Usage: Switching to Account B automatically aborts Account A request
await accountService.loadAccount('account-b');
```

---

## Best Practices

- ✅ Always handle `.catch()` or use try/catch with async/await
- ✅ Use `AbortController` for cancellable operations
- ✅ Use `Promise.all()` when all results are needed
- ✅ Use `Promise.allSettled()` when tracking independent results
- ✅ Avoid callback chains deeper than 2-3 levels (use async/await)
- ✅ Clean up promises in cleanup functions (React useEffect return)
- ❌ Don't forget to handle rejected promises (causes unhandled rejection)
- ❌ Don't nest async operations unnecessarily (use `await` in sequence)
- ❌ Don't swallow errors with empty `.catch(() => {})`

---

## Related Reading

- [The Event Loop](./event-loop.md)
- [React Effects & Data Fetching](../react/hooks/use-effect-data-fetching.md)
- [Closures & Scoping](./closures.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.javascript.async-programming.md)
