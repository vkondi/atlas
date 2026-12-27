[⬅️ Back to Frontend Engineering](../README.md)

# React: Building Modern User Interfaces

React is a JavaScript library for building interactive, component-based user interfaces using declarative patterns. Rather than manually scripting DOM mutations, engineers describe what the UI should look like for each application state, and React efficiently synchronizes the DOM with that description.

---

## Why It Matters

Maintaining UI consistency in response to state changes, server events, and user interactions is fundamentally complex. Without React's abstraction, engineers must manually track:

- Which data has changed
- Which DOM nodes correspond to which data
- How to safely mutate those nodes without breaking user interactions
- How to prevent rendering cascades and memory leaks

React eliminates this cognitive burden by providing predictable lifecycle guarantees, automatic state synchronization, and performance optimizations built into the rendering pipeline.

---

## The Modern React Mental Model (2026)

### Core Principle: State → UI

React applications follow this unidirectional pattern:

$$\text{UI} = f(\text{State})$$

Given a specific application state (user authentication, form values, filtered data), there is exactly **one correct UI representation**. React's job is to efficiently render that representation and keep it synchronized as state changes.

```
  ┌────────────────────────────────────────────┐
  │         Application State                   │
  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
  │  │ User     │  │ Theme    │  │ FormData │  │
  │  │ Auth     │  │ Dark/    │  │ Errors   │  │
  │  │ Status   │  │ Light    │  │          │  │
  │  └──────────┘  └──────────┘  └──────────┘  │
  └────────────────────┬───────────────────────┘
                       │
                       ▼
           React Rendering Engine
        (Components + Reconciliation)
                       │
                       ▼
  ┌────────────────────────────────────────────┐
  │      Browser DOM (Synchronized)             │
  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
  │  │ <nav>    │  │ <main>   │  │ <footer> │  │
  │  │ User     │  │ Dark     │  │          │  │
  │  │ Menu     │  │ Theme    │  │          │  │
  │  └──────────┘  └──────────┘  └──────────┘  │
  └────────────────────────────────────────────┘
```

### Declarative vs. Imperative

- **Imperative (jQuery-style)**: "Find the button, add a loading class, disable the input, start a spinner animation, fetch data..."
- **Declarative (React)**: "If `isLoading` is true, render a spinner and disable the input. If false, render the button and enable the input."

Declarative code is easier to reason about because it directly mirrors the state-to-UI relationship.

### Unidirectional Data Flow

Data flows strictly downward through the component tree:

1. Parent components own state and pass it down as **Props**.
2. Child components are **immutable consumers** of props.
3. When children need to change state, they invoke callback functions passed down by parents.
4. This one-way flow makes debugging straightforward—data changes only flow upward through callbacks.

```
  Parent (owns state)
    │
    ├─ state.count = 0
    ├─ state.onIncrement = () => setCount(c => c + 1)
    │
    ▼
  Child (receives props)
    ├─ props.count = 0
    ├─ props.onIncrement = fn
    │
    └─> user clicks button
        └─> calls props.onIncrement()
            └─> calls parent's callback
                └─> parent state changes
                    └─> re-render flows down
```

---

## Components: The Building Blocks

### What Is a Component?

A React component is a JavaScript function that returns JSX describing a piece of the user interface. Components are:

- **Composable**: Large interfaces are built by combining smaller components.
- **Reusable**: The same component logic can render multiple times with different data.
- **Isolated**: Each component manages its own local state and lifecycle.

### Functional Components & JSX Syntax

```javascript
function WelcomeCard({ name, onClose }) {
  return (
    <div className="card">
      <h2>Welcome, {name}!</h2>
      <button onClick={onClose}>Close</button>
    </div>
  );
}

// Usage
<WelcomeCard name="Alice" onClose={() => setShowCard(false)} />;
```

**JSX** is syntactic sugar for `React.createElement()`. It allows writing component templates inline with JavaScript, making component structure visually clear.

### Props vs State

**Props** are read-only configuration passed from parent to child:

```javascript
function Badge({ icon, label, variant }) {
  // Props are immutable; never modify them directly
  return <span className={`badge badge-${variant}`}>{label}</span>;
}
```

**State** is local, mutable data managed within a component:

```javascript
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>;
}
```

---

## Server Components vs. Client Components (React 19 Paradigm)

React 19 introduced **Server Components**, fundamentally changing how applications are architected.

### Client Components (The Traditional Model)

Client Components are interactive components that run in the browser. They have access to browser APIs, can use hooks, and handle user interactions.

```javascript
'use client'; // Marks this as a client component

import { useState } from 'react';

export default function SearchFilter() {
  const [query, setQuery] = useState('');

  return (
    <input
      type="text"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Search..."
    />
  );
}
```

### Server Components (New in React 19)

Server Components execute only on the server. They can:

- Access databases and APIs directly without exposing credentials
- Keep sensitive logic on the server
- Reduce JavaScript sent to the browser
- Render asynchronously without blocking the browser

```javascript
// No 'use client' - this is a server component by default

export default async function ProductList() {
  // Can query database directly
  const products = await db.query('SELECT * FROM products');

  return (
    <ul>
      {products.map((product) => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  );
}
```

### When to Use Each

| Characteristic    | Server Components              | Client Components                 |
| ----------------- | ------------------------------ | --------------------------------- |
| **Runs On**       | Server                         | Browser                           |
| **Can Access**    | Databases, APIs, secrets       | Browser APIs, hooks               |
| **State**         | None (async data only)         | useState, useReducer, etc.        |
| **Interactivity** | None directly                  | Event handlers, real-time updates |
| **Bundle Size**   | Zero contribution              | Fully included                    |
| **Ideal For**     | Fetching data, rendering lists | Forms, filters, real-time updates |

**Modern Architecture**: Most applications now use Server Components as the default, strategically wrapping interactive sections with Client Components.

```javascript
// Server Component
export default async function ProductPage() {
  const products = await fetchProducts();

  return (
    <div>
      <h1>Products</h1>
      <ProductList products={products} /> {/* Can mix server & client */}
      <ClientFilter /> {/* Only this needs to be interactive */}
    </div>
  );
}

// Client Component (islands of interactivity)
('use client');
function ClientFilter() {
  const [category, setCategory] = useState('all');
  // Interactive logic here
}
```

---

## Hooks: Managing State & Side Effects

### Core Hooks

**`useState`**: Manage local component state.

```javascript
const [count, setCount] = useState(0);

// Can also use a function to compute initial state
const [items, setItems] = useState(() => expensiveInitialization());
```

**`useRef`**: Create a mutable container that persists across renders without triggering re-renders.

```javascript
const inputRef = useRef(null);

function focusInput() {
  inputRef.current?.focus(); // Directly access DOM node
}
```

**`useEffect`**: Run side effects (data fetching, subscriptions, logging) after renders.

```javascript
useEffect(() => {
  const unsubscribe = subscribe(onDataChange);

  // Cleanup function runs before effect re-runs or component unmounts
  return () => unsubscribe();
}, [dependencies]); // Only re-run if dependencies change
```

### React 19 New Hooks

**`useTransition`**: Mark state updates as non-urgent, allowing React to prioritize more important updates.

```javascript
const [isPending, startTransition] = useTransition();

function handleSearch(query) {
  startTransition(() => {
    setSearchResults(filterResults(query));
  });
}

// isPending is true while the transition is running
{
  isPending && <Spinner />;
}
{
  searchResults;
}
```

**`useDeferredValue`**: Defer updating a UI value until more urgent updates finish.

```javascript
function SearchPage({ searchInput }) {
  const deferredSearchInput = useDeferredValue(searchInput);

  // Complex filtering runs with the deferred value
  const results = useMemo(() => {
    return filteredData.filter((item) =>
      item.name.includes(deferredSearchInput),
    );
  }, [deferredSearchInput]);

  return <SearchResultsList results={results} />;
}
```

**`useOptimistic`**: Update the UI optimistically while async operations are in flight.

```javascript
const [optimisticTodos, addOptimisticTodo] = useOptimistic(todos);

async function handleAddTodo(formData) {
  const newTodo = { id: Date.now(), text: formData.get('todo') };
  addOptimisticTodo(newTodo); // Show immediately

  // Actual server call in background
  const result = await createTodo(newTodo);
  if (!result.success) {
    // Revert on error
  }
}
```

### Hook Rules

1. **Call at Top Level**: Never call hooks inside loops, conditions, or nested functions.
2. **Call from React Functions**: Only call hooks from functional components or custom hooks.

Breaking these rules causes React's internal hook tracking (a linked list of hook values) to become misaligned.

---

## Rendering Pipeline & Performance

### Three-Phase Render Cycle

React processes updates in three sequential phases:

```
  Trigger → Render → Commit → Browser Paints
```

1. **Trigger**: State update requested (via setState, prop change, or action).
2. **Render**: React calls your component function and builds a Virtual DOM tree.
3. **Commit**: React mutates the actual browser DOM based on differences.
4. **Paint**: Browser reflows layout and paints pixels to screen.

### Batching & Concurrency

React 18+ automatically batches state updates within event handlers and async callbacks, grouping multiple updates into a single render pass:

```javascript
function handleClick() {
  setCount((c) => c + 1);
  setFlag((f) => !f);
  setName('Alice');
  // All three updates batched → renders ONCE
}
```

Concurrent features allow React to pause, prioritize, and resume rendering, ensuring critical updates (like user input) are processed before non-urgent updates (like data fetching).

### Optimization Hooks

**`useMemo`**: Cache expensive calculations.

```javascript
const sortedUsers = useMemo(() => {
  return users.sort((a, b) => a.name.localeCompare(b.name));
}, [users]); // Only re-sort when users changes
```

**`useCallback`**: Stabilize function references to prevent unnecessary child re-renders.

```javascript
const handleDelete = useCallback(
  (id) => {
    setItems(items.filter((item) => item.id !== id));
  },
  [items],
);

// Pass to memoized child
<DeleteButton onClick={handleDelete} />;
```

---

## Immutability & State Updates

React relies on **reference equality** to detect changes. Always treat state as immutable:

```javascript
// ❌ Anti-Pattern: Mutates the existing reference
items.push(newItem);
setItems(items); // React won't detect change

// ✅ Correct: Creates new reference
setItems([...items, newItem]);

// ❌ Anti-Pattern: Mutates nested object
user.profile.name = 'Alice';
setUser(user); // React won't detect change

// ✅ Correct: Spreads to create new object
setUser({ ...user, profile: { ...user.profile, name: 'Alice' } });
```

For deeply nested updates, consider using libraries like **Immer**, which allows writing mutable code that produces immutable updates:

```javascript
import produce from 'immer';

setUser(
  produce((draft) => {
    draft.profile.name = 'Alice'; // Looks mutable but produces immutable result
  }),
);
```

---

## Real-World Production Pattern: Reusable UI State

In a multi-step checkout flow, we needed to persist form data, error states, and progress across URL navigation. Rather than lifting all state to a global store, we created a custom hook combining `useReducer` for complex state logic with `useEffect` for browser storage synchronization:

```javascript
function useCheckoutState() {
  const [state, dispatch] = useReducer(checkoutReducer, initialState);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('checkout', JSON.stringify(state));
  }, [state]);

  // Restore from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('checkout');
    if (saved) dispatch({ type: 'RESTORE', payload: JSON.parse(saved) });
  }, []);

  return [state, dispatch];
}
```

This pattern provides reusability, testability, and clean separation of concerns without requiring a global state manager.

---

## Best Practices Checklist

- ✅ Keep components small and focused on a single responsibility
- ✅ Lift state only as high as necessary (colocation principle)
- ✅ Use Server Components by default; add Client Components for interactivity
- ✅ Always use unique, stable `key` props in lists (never array indices for dynamic lists)
- ✅ Treat state as immutable; always create new references for updates
- ✅ Use TypeScript for components receiving external props (interface contracts)
- ✅ Profile performance in production mode, not development
- ✅ Lazy-load components and code-split for large applications

---

## Related Reading

- [Core Rendering Mechanics](./fundamentals/basics.md)
- [Virtual DOM & Reconciliation](./fundamentals/virtual-dom-reconciliation.md)
- [React Hooks Mechanics](./hooks/basics.md)
- [State Management Architecture](./state-management/basics.md)
- [Performance Optimization](./performance/basics.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react.basics.md)
