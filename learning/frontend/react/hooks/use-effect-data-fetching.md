[⬅️ Back to Frontend Engineering](../../README.md)

# Effects & Data Fetching Strategies

The `useEffect` hook synchronizes component state with external systems—DOM mutations, event subscriptions, API calls, timers. While `useEffect` enables powerful side effects, using it for data fetching without proper patterns introduces common production bugs: network race conditions, memory leaks, and state update cascades.

---

## Why It Matters

Improperly managed async operations in `useEffect` are a primary source of production bugs:

1. **Race Conditions**: Slow requests return out-of-order, newer UI shows stale data
2. **Memory Leaks**: Attempting state updates on unmounted components
3. **Double-Fetching**: Unintentional re-fetches waste bandwidth and server resources
4. **Cascading Updates**: One fetch triggering another, creating update waterfalls

---

## Core Principles

### 1. The Effect Lifecycle

Every effect has three phases:

```
Component Mounts
       ↓
   Run Effect
       ↓
 Dependency Changes → Run Cleanup → Run New Effect
       ↓
Component Unmounts → Run Cleanup
```

```javascript
useEffect(() => {
  // Setup phase
  console.log('Effect running for:', dependency);

  return () => {
    // Cleanup phase (runs before next effect or unmount)
    console.log('Cleaning up for:', dependency);
  };
}, [dependency]); // Dependency array
```

### 2. Preventing Memory Leaks

Attempting to update unmounted component state throws warnings and wastes memory:

```javascript
// ❌ Anti-Pattern: Memory leak
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then((data) => setUser(data)); // If component unmounts, setUser still runs!
  }, [userId]);
}

// ✅ Fixed: Abort on unmount
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/users/${userId}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => setUser(data))
      .catch((err) => {
        if (err.name !== 'AbortError') console.error(err);
      });

    return () => controller.abort(); // Cleanup aborts fetch
  }, [userId]);
}
```

### 3. Eliminating Race Conditions

When dependencies change before previous requests complete, stale data can overwrite new data:

```javascript
// ❌ Anti-Pattern: Race condition
function SearchUsers({ query }) {
  const [results, setResults] = useState([]);

  useEffect(() => {
    fetch(`/api/search?q=${query}`)
      .then((res) => res.json())
      .then((data) => setResults(data)); // If query changed, old request wins!
  }, [query]);

  // Flow:
  // 1. User types 'a' → Request 1 starts
  // 2. User types 'ab' → Request 2 starts
  // 3. Request 2 completes first → setResults(data for 'ab')
  // 4. Request 1 completes later → setResults(data for 'a') ← WRONG!
}

// ✅ Fixed: Abort previous request on new dependency
function SearchUsers({ query }) {
  const [results, setResults] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/search?q=${query}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => setResults(data))
      .catch((err) => {
        if (err.name !== 'AbortError') console.error(err);
      });

    // Cleanup: Abort previous request if query changes
    return () => controller.abort();
  }, [query]);
}
```

---

## Async/Await Pattern with Cleanup

Modern async/await pattern for cleaner code:

```javascript
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true; // Track if component is mounted

    async function loadUser() {
      setLoading(true);
      try {
        const res = await fetch(`/api/users/${userId}`, {
          signal: controller.signal,
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = await res.json();

        if (isMounted) {
          setUser(data);
          setError(null);
        }
      } catch (err) {
        if (err.name !== 'AbortError' && isMounted) {
          setError(err);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadUser();

    return () => {
      isMounted = false; // Prevent state updates after unmount
      controller.abort();
    };
  }, [userId]);

  if (loading) return <Spinner />;
  if (error) return <Error message={error.message} />;
  if (!user) return null;

  return <div>{user.name}</div>;
}
```

---

## Modern Alternatives to Manual useEffect Fetching

### Option 1: TanStack Query (React Query)

Handles caching, deduplication, loading states, error handling, refetching automatically:

```javascript
import { useQuery } from '@tanstack/react-query';

function UserProfile({ userId }) {
  const {
    data: user,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetch(`/api/users/${userId}`).then((res) => res.json()),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  if (isLoading) return <Spinner />;
  if (error) return <Error message={error.message} />;

  return (
    <div>
      <h1>{user.name}</h1>
      <button onClick={() => refetch()}>Refresh</button>
    </div>
  );
}
```

### Option 2: Next.js Server Components

Server-side data fetching eliminates client-side race conditions entirely:

```javascript
// Server Component (default in Next.js App Router)
export default async function UserProfile({ params }) {
  // No race conditions: Fetched server-side once
  const user = await db.query(
    'SELECT * FROM users WHERE id = ?',
    params.userId,
  );

  return <div>{user.name}</div>;
}
```

### Option 3: SWR (Stale-While-Revalidate)

Simpler alternative with automatic refetching on window focus:

```javascript
import useSWR from 'swr';

function UserProfile({ userId }) {
  const { data: user, error, mutate } = useSWR(`/api/users/${userId}`, fetch);

  if (!user) return <Spinner />;
  if (error) return <Error />;

  return (
    <div>
      <h1>{user.name}</h1>
      <button onClick={() => mutate()}>Refresh</button>
    </div>
  );
}
```

---

## Real-World Production Bug Fix

**Problem**: In a hotel booking search, users reported that rapidly changing dates resulted in wrong availability shown. Fast requests were completing out-of-order, showing old dates' availability.

**Root Cause**:

```javascript
// ❌ Buggy code
useEffect(() => {
  fetch(`/api/availability?checkIn=${checkIn}&checkOut=${checkOut}`)
    .then((res) => res.json())
    .then((data) => setAvailability(data));
}, [checkIn, checkOut]);
```

When `checkOut` changed from 2026-12-20 to 2026-12-21, the previous request (for 2026-12-20) was still pending. By the time it completed, the new request had already returned. The old data overwrote the new data.

**Solution**:

```javascript
// ✅ Fixed code with AbortController
useEffect(() => {
  const controller = new AbortController();

  fetch(`/api/availability?checkIn=${checkIn}&checkOut=${checkOut}`, {
    signal: controller.signal,
  })
    .then((res) => res.json())
    .then((data) => setAvailability(data))
    .catch((err) => {
      if (err.name !== 'AbortError') console.error(err);
    });

  return () => controller.abort();
}, [checkIn, checkOut]);
```

**Result**: Availability always matches currently-entered dates, no more stale data.

---

## Best Practices Checklist

- ✅ Always include cleanup function in effects that subscribe or fetch
- ✅ Use `AbortController` for fetch requests to cancel on unmount or dependency change
- ✅ Include all dependencies in dependency array (use ESLint `exhaustive-deps`)
- ✅ For complex fetching, prefer TanStack Query or SWR over manual `useEffect`
- ✅ For Server Components (Next.js), fetch on server instead of client
- ❌ Don't silently ignore errors; always log or display them
- ❌ Don't update state without checking if component is mounted
- ❌ Don't omit dependencies hoping to avoid re-fetches (causes stale data)

---

## Related Reading

- [Standard React Hooks](./standard-hooks.md)
- [Asynchronous JavaScript](../../javascript/async-programming.md)
- [Custom Hooks Patterns](./custom-hooks-patterns.md)

---

### 📖 Related Blog Posts

- [I think we can finally stop writing useEffect for data fetching](../../../../blogs/I_think_we_can_finally_stop_writing_useEffect_for_data_fetching.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react/hooks.use-effect-data-fetching.md)
