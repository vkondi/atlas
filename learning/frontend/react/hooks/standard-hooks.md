[⬅️ Back to Frontend Engineering](../../README.md)

# Standard React Hooks & React 19 Additions

React provides a comprehensive suite of standard hooks for managing state, side effects, optimizations, and interactions. Selecting and configuring these hooks correctly is essential for building performant, maintainable components.

---

## Why It Matters

Using the wrong hook for a task degrades application performance and code clarity. For example, storing a value that doesn't affect rendering in `useState` triggers unnecessary re-renders. Conversely, over-applying optimization hooks like `useCallback` to simple operations adds memory overhead that outweighs benefits. Modern React 19 introduces new hooks (`useTransition`, `useDeferredValue`, `useOptimistic`) that solve common problems more elegantly than older patterns.

---

## State Management Hooks

### `useState`: Basic Local State

Manages simple local component state:

```javascript
const [count, setCount] = useState(0);

// Setter can receive a new value or an updater function
setCount(5); // Set to 5
setCount((prev) => prev + 1); // Increment previous value

// Use updater function when new state depends on old state
const [items, setItems] = useState([]);
setItems((prev) => [...prev, newItem]); // Always use updater for arrays/objects
```

**Initial State Computation**:

```javascript
// ✅ Correct: Lazy initialization
const [state, setState] = useState(() => {
  const initialData = expensiveComputation();
  return initialData;
}); // expensiveComputation() runs ONCE on mount

// ❌ Wrong: Eager initialization
const [state, setState] = useState(expensiveComputation());
// expensiveComputation() runs on EVERY render!
```

### `useReducer`: Complex State Logic

Preferred for state with multiple values that update together or depend on previous state:

```javascript
type State = { count: number; step: number };
type Action =
  | { type: 'increment' }
  | { type: 'decrement' }
  | { type: 'setStep'; payload: number }
  | { type: 'reset' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'increment':
      return { ...state, count: state.count + state.step };
    case 'decrement':
      return { ...state, count: state.count - state.step };
    case 'setStep':
      return { ...state, step: action.payload };
    case 'reset':
      return { count: 0, step: 1 };
    default:
      return state;
  }
}

function Counter() {
  const [state, dispatch] = useReducer(reducer, { count: 0, step: 1 });
  return (
    <div>
      <button onClick={() => dispatch({ type: 'increment' })}>+</button>
      <button onClick={() => dispatch({ type: 'decrement' })}>-</button>
    </div>
  );
}
```

---

## Reference Hooks

### `useRef`: Persistent Mutable Container

Returns a mutable object whose `.current` property persists across renders without triggering re-renders:

```javascript
// Use case 1: Direct DOM access
const inputRef = useRef < HTMLInputElement > null;

function focusInput() {
  inputRef.current?.focus();
}

return <input ref={inputRef} />;

// Use case 2: Store mutable values (timers, previous values)
const timerIdRef = (useRef < number) | (null > null);

function startTimer() {
  timerIdRef.current = setInterval(() => {
    /* ... */
  }, 1000);
}

function stopTimer() {
  if (timerIdRef.current) {
    clearInterval(timerIdRef.current);
  }
}

// Use case 3: Track if component is mounted
const isMountedRef = useRef(false);

useEffect(() => {
  isMountedRef.current = true;
  return () => {
    isMountedRef.current = false;
  };
}, []);
```

---

## Effect Hooks

### `useEffect`: Side Effect Synchronization

Runs code after renders, connecting components to external systems (fetching, subscriptions, DOM):

```javascript
// Run after every render
useEffect(() => {
  console.log('Component rendered');
});

// Run once on mount only
useEffect(() => {
  subscribe(onUpdate);
}, []);

// Run when dependency changes
useEffect(() => {
  fetchUser(userId);
}, [userId]);

// Cleanup function
useEffect(() => {
  const unsubscribe = eventBus.on('update', handler);
  return () => unsubscribe(); // Cleanup before re-run or unmount
}, []);
```

**Common Pattern: Race Condition Prevention**

```javascript
useEffect(() => {
  const controller = new AbortController();

  async function fetch Data() {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        signal: controller.signal
      });
      setData(await res.json());
    } catch (err) {
      if (err.name !== 'AbortError') console.error(err);
    }
  }

  fetchData();

  return () => controller.abort(); // Cancel if userId changes
}, [userId]);
```

---

## Optimization Hooks

### `useMemo`: Cache Expensive Calculations

Memoizes computation results to prevent recalculation:

```javascript
const sortedUsers = useMemo(() => {
  console.log('Sorting...');
  return users.sort((a, b) => a.name.localeCompare(b.name));
}, [users]); // Only re-sort when users changes

// ✅ Use for: Expensive operations (sorting 10k+ items, complex filtering)
// ❌ Avoid for: Simple operations (string concatenation, single comparisons)
```

### `useCallback`: Stabilize Function References

Memoizes functions to prevent child component re-renders:

```javascript
const handleDelete = useCallback(
  (id) => {
    setItems(items.filter((item) => item.id !== id));
  },
  [items],
);

// Pass to React.memo-wrapped child
<DeleteButton onClick={handleDelete} />; // Won't re-render if function reference unchanged

// Without useCallback, DeleteButton re-renders on every parent render
```

**Caching Decision Tree**:

```
                Is the operation CPU-intensive?
                        /        \
                      Yes         No
                      /             \
            Use useMemo/useCallback   Is it passed to React.memo child?
                                              /        \
                                            Yes         No
                                            /             \
                      Use useMemo/useCallback         Skip Caching
                                                   (No performance benefit)
```

---

## React 19 New Hooks

### `useTransition`: Mark Updates as Non-Urgent

Enables intelligent scheduling so urgent updates (user input) don't block non-urgent ones (data fetching):

```javascript
const [isPending, startTransition] = useTransition();

function handleSearch(query) {
  setQuery(query); // High-priority: input updates immediately

  startTransition(() => {
    setResults(expensiveSearch(query)); // Low-priority: can be interrupted
  });
}

return (
  <>
    <input value={query} onChange={(e) => handleSearch(e.target.value)} />
    {isPending && <Spinner />}
    <Results>{results}</Results>
  </>
);
```

### `useDeferredValue`: Defer Value Updates

Automatically defers a value update when higher-priority updates occur:

```javascript
function App() {
  const [userInput, setUserInput] = useState('');
  const deferredQuery = useDeferredValue(userInput);

  return (
    <>
      <input value={userInput} onChange={(e) => setUserInput(e.target.value)} />
      <SearchResults query={deferredQuery} /> {/* Uses deferred value */}
    </>
  );
}

function SearchResults({ query }) {
  const results = useMemo(() => {
    return largeDataset.filter((item) => item.name.includes(query));
  }, [query]);

  return <List items={results} />;
}
```

### `useOptimistic`: Instant UI Feedback

Updates UI optimistically while async operations finish:

```javascript
const [optimisticTodos, addOptimisticTodo] = useOptimistic(todos);

async function handleAddTodo(formData) {
  const newTodo = {
    id: Date.now(),
    text: formData.get('todo'),
    completed: false,
  };

  // Show immediately
  addOptimisticTodo(newTodo);

  // Send to server
  const result = await createTodo(newTodo);

  // If failed, it reverts automatically
  if (!result.success) {
    // Revert happens automatically
  }
}

return (
  <>
    <form action={handleAddTodo}>
      <input name="todo" />
      <button>Add</button>
    </form>
    <ul>
      {optimisticTodos.map((todo) => (
        <li key={todo.id}>{todo.text}</li>
      ))}
    </ul>
  </>
);
```

---

## Real-World Production Pattern: Reusable Data Fetching

```javascript
function useFetch<T>(
  url: string,
  options?: RequestInit
): { data: T | null; loading: boolean; error: Error | null } {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    (async () => {
      try {
        const res = await fetch(url, { ...options, signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setData(await res.json());
        setError(null);
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          setError(err);
        }
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
}

// Usage
function UserList() {
  const { data: users, loading, error } = useFetch<User[]>('/api/users');

  if (loading) return <Spinner />;
  if (error) return <Error message={error.message} />;
  if (!users) return null;

  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}
```

---

## Related Reading

- [React Hooks Mechanics](./basics.md)
- [Custom Hooks Patterns](./custom-hooks-patterns.md)
- [Effects & Data Fetching](./use-effect-data-fetching.md)
- [Performance Optimization](../performance/basics.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react/hooks.standard-hooks.md)
