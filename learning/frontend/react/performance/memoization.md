[⬅️ Back to Frontend Engineering](../../README.md)

# React Memoization Patterns & Tradeoffs

Memoization caches computation results or component instances to prevent redundant work. When used correctly, memoization eliminates wasted renders. When misused, it adds memory overhead and dependency-tracking costs that exceed any performance gain.

---

## Why It Matters

React's default shallow prop comparison means components receiving new object/function references re-render even if their values are unchanged. Strategic memoization prevents this, but it's not a free performance win—every memoized value has an overhead cost. The key skill is knowing **when** to memoize.

---

## Memoization Tools

### `React.memo`: Prevent Component Re-renders

Wraps a component to skip rendering if props haven't changed:

```javascript
const DataRow = React.memo(function DataRow({ label, value }) {
  console.log('DataRow rendered');
  return (
    <tr>
      <td>{label}</td>
      <td>{value}</td>
    </tr>
  );
});

function App() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <button onClick={() => setCount((c) => c + 1)}>Count: {count}</button>
      {/* DataRow only re-renders if label or value changes */}
      <DataRow label="ID" value={123} />
    </div>
  );
}
```

**Custom Comparison Function**:

```javascript
const DataRow = React.memo(DataRowComponent, (prevProps, nextProps) => {
  // Return true to SKIP render, false to render
  return prevProps.id === nextProps.id; // Only compare ID
});
```

---

### `useMemo`: Cache Expensive Calculations

Memoizes computation results, re-calculating only when dependencies change:

```javascript
function ProductList({ products, sortBy }) {
  // Without useMemo: Sorts on every render (expensive!)
  // const sorted = products.sort((a, b) => b[sortBy] - a[sortBy]);

  // With useMemo: Sorts only when products or sortBy changes
  const sorted = useMemo(() => {
    console.log('Sorting...');
    return products.sort((a, b) => b[sortBy] - a[sortBy]);
  }, [products, sortBy]);

  return <List items={sorted} />;
}
```

**When to Use `useMemo`**:

- ✅ Expensive computations (sorting 10k+ items, complex filtering)
- ✅ Creating objects/arrays that are props to `React.memo` children
- ✅ Expensive calculations in render path
- ❌ Simple operations (string concat, single comparisons)
- ❌ Creating small primitive values

---

### `useCallback`: Stabilize Function References

Memoizes function definitions so they maintain identity across renders:

```javascript
function SearchComponent() {
  const [query, setQuery] = useState('');

  // Without useCallback: New function every render
  // const handleChange = (e) => setQuery(e.target.value);

  // With useCallback: Same function reference until dependencies change
  const handleChange = useCallback((e) => {
    setQuery(e.target.value);
  }, []); // Empty deps = function never changes

  return (
    <>
      <input onChange={handleChange} />
      {/* Pass to React.memo child to prevent re-renders */}
      <SearchResults query={query} onChange={handleChange} />
    </>
  );
}

const SearchResults = React.memo(({ query, onChange }) => {
  return <div>Results for: {query}</div>;
});
```

---

## The Memoization Chain: Reference Stability

`React.memo` only works if **all props are stable**. If a parent passes an inline object or function, the memoization chain breaks:

### Anti-Pattern: Broken Chain

```javascript
const ChildComponent = React.memo(({ config, onClick }) => {
  return <button onClick={onClick}>{config.title}</button>;
});

function ParentComponent() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <button onClick={() => setCount((c) => c + 1)}>Increment</button>
      {/* BUG: Every render creates new objects → ChildComponent re-renders */}
      <ChildComponent
        config={{ title: 'Submit' }}
        onClick={() => console.log('Clicked')}
      />
    </div>
  );
}
```

**Result**: ChildComponent re-renders 100% of the time, defeating `React.memo`.

### Correct Pattern: Intact Chain

```javascript
function ParentComponent() {
  const [count, setCount] = useState(0);

  // Stabilize props using useCallback and useMemo
  const handleClick = useCallback(() => {
    console.log('Clicked');
  }, []);

  const config = useMemo(() => ({ title: 'Submit' }), []);

  return (
    <div>
      <button onClick={() => setCount((c) => c + 1)}>Increment</button>
      {/* Props are stable → ChildComponent skips render */}
      <ChildComponent config={config} onClick={handleClick} />
    </div>
  );
}
```

---

## Memoization Decision Tree

```
                Is the component expensive to render?
                        /                          \
                       Yes                          No
                      /                              \
            Use React.memo         Does it receive props from parent?
                |                           /                 \
                |                         Yes                   No
                |                         /                      \
                |            Are props stable?           Skip Memoization
                |             /           \
                |            Yes           No
                |            /              \
                |    Use React.memo    Memoize parent's
                |                      object/function props
```

---

## Common Memoization Anti-Patterns

### Anti-Pattern 1: Memoizing Too Early

```javascript
// ❌ Unnecessary: Simple component, no prop changes
const SimpleButton = React.memo(({ label }) => {
  return <button>{label}</button>;
});

// ✅ Correct: Only memoize if it actually prevents re-renders
const Button = ({ label }) => <button>{label}</button>;
```

### Anti-Pattern 2: Creating New Dependencies

```javascript
// ❌ Anti-Pattern: Creates new array every render
const filtered = useMemo(
  () => items.filter((i) => i.category === 'active'),
  [items, items.length], // items.length is derived—adds no benefit
);

// ✅ Correct: Minimal dependencies
const filtered = useMemo(
  () => items.filter((i) => i.category === 'active'),
  [items],
);
```

### Anti-Pattern 3: Over-Memoizing State Setters

```javascript
// ❌ Unnecessary: setState is already stable
const [count, setCount] = useState(0);
const memoizedSetCount = useCallback(setCount, []);

// ✅ Correct: setState doesn't change, use directly
const [count, setCount] = useState(0);
// setCount is already stable across renders
```

---

## Real-World Production Bug Fix

**Problem**: An interactive charting system displaying live log streams suffered constant frame drops. CPU profiling showed a `TimelineMarker` child component (wrapped in `React.memo`) re-rendering 40 times per second even when its position didn't change.

**Root Cause**:

```javascript
// Parent rendering inline object
<TimelineMarker position={pos} formatOptions={{ locale: 'en-US' }} />
```

New object reference on every frame → `React.memo` comparison fails → re-render.

**Solution**:

```javascript
// Extract to constant
const FORMAT_OPTIONS = { locale: 'en-US' };

function Parent() {
  return <TimelineMarker position={pos} formatOptions={FORMAT_OPTIONS} />;
}
```

**Result**: Render cycle time dropped from 16.4ms to 0.2ms. Smooth 60 FPS restored.

---

## Performance Profiling Tips

Use React DevTools Profiler to verify memoization effectiveness:

1. Record a performance profile
2. Look for unexpected component renders
3. If a memoized component renders when props didn't change, check parent's prop stability
4. Use the flame graph to identify hot components

---

## Best Practices Checklist

- ✅ Profile before optimizing (don't guess at bottlenecks)
- ✅ Use `React.memo` for expensive components receiving many props
- ✅ Use `useMemo` for expensive calculations only
- ✅ Use `useCallback` when passing functions to `React.memo` children
- ✅ Keep dependencies minimal and accurate
- ✅ Memoize parent props when wrapping child in `React.memo`
- ❌ Don't memoize simple components or calculations
- ❌ Don't create new dependencies in dependency arrays
- ❌ Don't memoize everything "just in case"

---

## Related Reading

- [Component Optimization](./react-optimization.md)
- [Performance Fundamentals](./basics.md)
- [Custom Hooks Patterns](../hooks/custom-hooks-patterns.md)

---

- [Standard React Hooks](../hooks/standard-hooks.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react/performance.memoization.md)
