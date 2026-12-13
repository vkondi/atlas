[⬅️ Back to Frontend Engineering](../../README.md)

# Advanced Rendering Patterns & Concurrency

React 19 introduces sophisticated rendering strategies beyond the basic three-phase cycle. Modern applications leverage concurrent rendering, transitions, and intelligent scheduling to deliver responsive user experiences even with complex state management.

---

## Why It Matters

Without understanding concurrent features, developers often implement premature optimizations or write components that block user interactions. React 19's concurrent capabilities allow deferring expensive updates while maintaining UI responsiveness.

---

## Concurrent Rendering Strategies

### Understanding Priority Levels

React 19 classifies updates into priority tiers:

1. **Immediate (High-Priority)**
   - User input (keystrokes, clicks, focus)
   - Animations requiring 60fps
   - Critical UI state changes
   - Processed synchronously

2. **Transition (Normal-Priority)**
   - Data fetching results
   - Filtering/sorting large datasets
   - Page navigation
   - Can be interrupted and resumed

3. **Deferred (Low-Priority)**
   - Non-urgent visual updates
   - Background tasks
   - Analytics logging
   - Processed when idle

### useTransition Hook Pattern

`useTransition` marks updates as low-priority, keeping the UI responsive to immediate user input:

```javascript
function SearchInterface() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isPending, startTransition] = useTransition();

  function handleSearchChange(e) {
    const newQuery = e.target.value;
    setQuery(newQuery); // High-priority: input updates immediately

    startTransition(() => {
      // Low-priority: expensive filtering happens in background
      const filtered = expensiveFilter(allData, newQuery);
      setResults(filtered);
    });
  }

  return (
    <div>
      <input value={query} onChange={handleSearchChange} />
      {isPending && <Spinner />}
      <ResultsList results={results} />
    </div>
  );
}
```

**Key Behavior**:

- Input field updates immediately (high-priority)
- Expensive filtering runs in background (can be interrupted)
- If user types again before filtering completes, React abandons old work and starts fresh
- `isPending` flag allows showing loading states

### useDeferredValue Hook Pattern

`useDeferredValue` defers updating a value that is passed to multiple components, preventing cascading re-renders:

```javascript
function App() {
  const [userInput, setUserInput] = useState('');
  const deferredQuery = useDeferredValue(userInput);

  return (
    <div>
      <input value={userInput} onChange={(e) => setUserInput(e.target.value)} />
      {/* Expensive list rendering uses deferred value */}
      <SearchResults query={deferredQuery} />
    </div>
  );
}

function SearchResults({ query }) {
  const filteredItems = useMemo(() => {
    return largeDataset.filter((item) =>
      item.name.toLowerCase().includes(query.toLowerCase()),
    );
  }, [query]);

  return <List items={filteredItems} />;
}
```

**Difference from useTransition**:

- `useTransition`: Parent controls when to mark updates as low-priority
- `useDeferredValue`: Child component receives deferred value automatically

---

## Suspense & Async Rendering

React 19 enhances Suspense for handling asynchronous Server Components and data fetching:

```javascript
import { Suspense } from 'react';

function ProductPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      {/* Server Component that fetches data */}
      <ProductDetails productId={123} />
    </Suspense>
  );
}

// Server Component
async function ProductDetails({ productId }) {
  const product = await db.query(
    `SELECT * FROM products WHERE id = ${productId}`,
  );
  return <div>{product.name}</div>;
}
```

While the async component is loading, React displays the fallback UI. Once data arrives, the actual component renders seamlessly.

---

## React Compiler Optimizations (React 19)

React 19 includes an experimental compiler that automatically optimizes components:

- Automatically detects when to apply `useMemo` and `useCallback`
- Eliminates unnecessary re-renders without manual memoization
- Reduces developer mental overhead

```javascript
// Before compiler: Manual memoization required
const MemoizedList = React.memo(function List({ items }) {
  return items.map((item) => <Item key={item.id} {...item} />);
});

// With compiler: Automatic optimization
function List({ items }) {
  return items.map((item) => <Item key={item.id} {...item} />);
}
```

---

## Production Implications

### Measuring Real Performance

Always profile in production mode using Chrome DevTools Performance tab:

```javascript
// Mark performance boundaries
performance.mark('search-start');
startTransition(() => {
  setResults(expensiveFilter(query));
});
performance.mark('search-end');
performance.measure('search', 'search-start', 'search-end');
```

### Avoiding Render Cascades

Without concurrent features, triggering expensive updates blocks the browser:

```javascript
// ❌ Anti-Pattern: Blocks UI thread for 300ms
function BadSearch() {
  function handleSearch(query) {
    const results = expensiveFilter(query); // Blocking!
    setResults(results);
  }
}

// ✅ Modern Pattern: Uses transitions
function GoodSearch() {
  const [isPending, startTransition] = useTransition();

  function handleSearch(query) {
    startTransition(() => {
      setResults(expensiveFilter(query));
    });
  }
}
```

---

## Related Reading

- [Core Rendering Mechanics](./basics.md)
- [Virtual DOM & Reconciliation](./virtual-dom-reconciliation.md)
- [React Hooks Mechanics](../hooks/basics.md)
- [Whats New in React 19](../../../../blogs/Whats_New_in_React_19_A_Beginners_Guide_to_the_Latest_Features.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react/fundamentals.rendering-lifecycle.md)
