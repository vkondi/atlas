[⬅️ Back to Frontend Engineering](../../README.md)

# Core Rendering Mechanics

React's internal execution model governs how UI components translate into actual browser DOM structures. Understanding these rendering stages—separating JavaScript calculation from browser layouts—is crucial for predicting component behavior and optimizing performance.

---

## Why It Matters

A common misconception is that rendering directly mutates the browser DOM. In reality, React's render cycle is a three-step process: a pure JavaScript calculation phase, a comparison phase, and finally a selective DOM mutation phase. Confusing these phases leads to styling layout shifts, infinite render cascades, and uncoordinated visual updates.

---

## The Rendering Lifecycle: Trigger, Render, Commit

React processes updates in three distinct sequential phases:

```
  1. TRIGGER  →  2. RENDER  →  3. COMMIT  →  4. BROWSER PAINT
  (State Change) (JSX Build) (DOM Mutate) (Reflow + Repaint)
```

### Phase 1: Triggering a Render

A component render cycle is initiated by exactly three possible triggers:

1. **Initial Mount**: The application mounts and bootstrap-renders its root node(s).
2. **State Update**: An existing component's local state changes (via `setState` or action dispatch).
3. **Props Change**: Parent component passes new prop values to a child.

### Phase 2: The Render Phase (Pure Computation)

React calls your component function to determine the target UI structure.

- **Function Execution**: React executes the component function, capturing the returned JSX structure, which represents a Virtual DOM tree.
- **Virtual DOM Diffing**: For updates, React compares the new tree structure with the previous version, identifying every node and attribute that changed.
- **Purity Requirement**: This phase must be **completely pure**. React may pause, discard, or execute rendering logic multiple times. Side-effects (DOM mutations, network calls, variable mutations) inside the component body will cause silent, unpredictable bugs.

**Example of Impure Render**:

```javascript
// ❌ Anti-Pattern: Side-effect during render
function BadComponent() {
  localStorage.setItem('key', 'value'); // Side-effect!
  return <div>...</div>;
}

// ✅ Correct: Move side-effect to useEffect
function GoodComponent() {
  useEffect(() => {
    localStorage.setItem('key', 'value');
  }, []);
  return <div>...</div>;
}
```

### Phase 3: The Commit Phase (DOM Mutation)

React applies the calculated changes to the physical browser layout.

- **Selective Updates**: React only mutates the exact DOM nodes that changed (identified during Render phase). Unchanged nodes are left untouched.
- **Lifecycle Callbacks**: Effects and lifecycle methods run after the DOM has been mutated.
- **Layout Recalculation**: Once React finishes committing, the browser executes its rendering pipeline—recalculating layout geometries, repainting pixels, and compositing layers.

### Phase 4: Browser Paint & Compositing

The browser calculates final pixel positions and renders the content to the screen. This phase is controlled by browser rendering engines, not React.

---

## State Update Batching & Concurrency

React 18+ automatically **batches** multiple state updates into a single render pass, dramatically improving performance.

```javascript
function handleClick() {
  setCount((c) => c + 1); // Queued
  setFlag((f) => !f); // Queued
  setMessage('Updated'); // Queued

  // React batches all three updates → renders ONCE
}
```

Batching applies automatically in:

- Event handlers
- Async callbacks (`fetch`, `setTimeout`)
- Native browser event listeners

**Concurrent Rendering** (React 18+) adds intelligent prioritization:

- High-priority updates (user input, animations) pause lower-priority work (data fetching).
- Rendering can be interrupted and resumed, keeping the UI responsive.

```javascript
const [isPending, startTransition] = useTransition();

function handleSearch(query) {
  // This update is marked as low-priority
  startTransition(() => {
    setResults(expensiveFilter(query));
  });

  // Meanwhile, the input field updates immediately (high-priority)
}
```

---

## Avoiding Infinite Render Loops

An infinite loop occurs when state updates are triggered directly during the Render phase:

```javascript
// ❌ Anti-Pattern: State update during render
function BadComponent() {
  const [data, setData] = useState([]);

  // This runs every single render!
  setData(['item']); // Triggers re-render → runs again → infinite loop

  return <div>Data: {data.length}</div>;
}
```

**Why it fails**:

1. Component renders, calling `setData()`.
2. React schedules a new render.
3. Component renders again, calling `setData()` again.
4. Infinite cycle → `Error: Too many re-renders`

**Solution**: Move state updates into event handlers or effects:

```javascript
// ✅ Correct: Update inside useEffect
function GoodComponent() {
  const [data, setData] = useState([]);

  useEffect(() => {
    setData(['item']); // Only runs on mount
  }, []);

  return <div>Data: {data.length}</div>;
}
```

---

## Render Performance Profiling

### Development vs. Production Overhead

React in **development mode** carries massive debugging overhead:

- Component purity checks
- Prop validation
- Double-rendering (React 18 Strict Mode)
- DevTools instrumentation

This can make renders appear 2-5x slower than production. **Never profile performance in development mode.**

### React DevTools Profiler

The React Profiler is essential for diagnostics:

1. **Flame Chart View**: Shows component tree hierarchy with render durations
   - Wider bars = slower renders
   - Yellow/red = slow; blue/gray = fast
2. **Ranked Chart View**: Lists components sorted by render time
3. **Highlight Updates**: Enable to see which DOM elements update on each render

If the entire page boundary flashes during a single keystroke, you have a render isolation bug.

---

## Real-World Production Pattern: Rendering Optimization

In a real estate listing portal, the properties grid felt laggy while typing in the search filter. Using React DevTools, we discovered:

- 847ms render time per keystroke
- Entire grid re-rendering despite unchanged results

Root cause: Search input state was lifted too high, causing all siblings to re-render.

Solution:

```javascript
// ❌ Before: Input state lifted to parent
function PropertySearch() {
  const [query, setQuery] = useState(''); // Causes all siblings to re-render
  return <input onChange={(e) => setQuery(e.target.value)} />;
}

// ✅ After: Keep search local, debounce before lifting
function PropertySearch() {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch({ type: 'SET_QUERY', query }); // Only lift after debounce
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return <input value={query} onChange={(e) => setQuery(e.target.value)} />;
}
```

Result: Keystroke latency dropped from 847ms to 15ms (input), zero lag.

---

## Related Reading

- [React Fundamentals](../basics.md)
- [Virtual DOM & Reconciliation](./virtual-dom-reconciliation.md)
- [React Hooks Mechanics](../hooks/basics.md)
- [Performance Optimization](../performance/basics.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react/fundamentals.basics.md)
