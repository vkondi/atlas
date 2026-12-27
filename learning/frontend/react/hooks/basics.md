[⬅️ Back to Frontend Engineering](../../README.md)

# React Hooks: Mechanics & Rules

React Hooks are functional entry points that allow engineers to access state and lifecycle features inside functional components. To write stable, predictable components, you must understand how React internally manages hook state and the strict execution constraints required to maintain that state.

---

## Why It Matters

JavaScript functions are ephemeral. When a function executes, local variables are allocated on the call stack and destroyed after the function returns. Because React components are plain JavaScript functions, they have no native instance memory. React solves this using the **Fiber Tree**, which maintains persistent state storage for each component instance. Violating hook execution rules breaks React's internal state mapping, causing state to bind to wrong variables or throwing runtime errors.

---

## The Fiber Tree & Hook Tracking

### Fiber Nodes and memoizedState

For every component instance rendered in the DOM, React maintains a corresponding **Fiber Node**—a JavaScript object tracking that component's:

- Props and state values
- Lifecycle state
- DOM node reference
- Parent and child component links

Attached to each Fiber is a singly-linked list called `memoizedState`, which stores hook records:

```
Fiber Node
  ├─ memoizedState:
  │   ├─ Hook 1: { state: 0, setState: fn }
  │   ├─ Hook 2: { effect: fn, deps: [...] }
  │   └─ Hook 3: { current: null }
  │
  ├─ tag: 'FunctionComponent'
  ├─ type: MyComponent
  └─ child / return / sibling: (other fiber nodes)
```

### Matching Hooks by Call Order

React matches hooks to state values **by traversing the linked list in call order**:

**First Render**:

```javascript
function Counter() {
  const [count, setCount] = useState(0);      // Hook 1: { state: 0 }
  const [name, setName] = useState('Alice');  // Hook 2: { state: 'Alice' }
  useEffect(() => {...}, []);                 // Hook 3: { effect: fn }
}
```

React creates three hook records in order: `[Hook1, Hook2, Hook3]`.

**Second Render**:
React resets a pointer to the head of the hook list and processes hooks in the same order:

- `useState()` call 1 → returns Hook1 state
- `useState()` call 2 → returns Hook2 state
- `useEffect()` call 1 → returns Hook3 effect

**If call order changes**, React returns state from the wrong hook record:

```javascript
// ❌ Anti-Pattern: Conditional hook
function BadComponent({ showDetails }) {
  if (showDetails) {
    const [details, setDetails] = useState(''); // Hook 1? Hook 2?
  }
  const [title, setTitle] = useState('Title'); // Hook 1? Hook 2?
}

// Render 1 (showDetails = true):
// Hooks called: [useState for details, useState for title]
// Fiber: [Hook1=details, Hook2=title]

// Render 2 (showDetails = false):
// Hooks called: [useState for title] only
// Fiber: [Hook1=details, Hook2=title] still there
// React matches: useState() → Hook1 (details state) ← WRONG!
// Error: Too many hooks
```

---

## The Rules of Hooks

### Rule 1: Call Hooks at the Top Level

**Never** call hooks inside:

- Loops
- Conditions or nested `if` blocks
- Try/catch blocks
- Event handlers
- Nested functions

```javascript
// ✅ Correct
function GoodComponent() {
  const [count, setCount] = useState(0); // Top level
  const [name, setName] = useState(''); // Top level

  useEffect(() => {
    // Conditional logic is INSIDE the effect, not around it
    if (count > 0) {
      setName(`Count: ${count}`);
    }
  }, [count]);

  return <div onClick={() => setCount((c) => c + 1)}>...</div>;
}
```

### Rule 2: Call Hooks from React Functions Only

Hooks must be called from:

- Functional components
- Other custom hooks

```javascript
// ✅ Correct
function MyComponent() {
  const [state, setState] = useState(0);
}

function useCustom() {
  const [state, setState] = useState(0);
  return state;
}

// ❌ Wrong
const utilityFunction = () => {
  const [state, setState] = useState(0); // Error: Not a React function
};

setTimeout(() => {
  const [state, setState] = useState(0); // Error: Not a React function
}, 1000);
```

---

## Common Pitfalls & Solutions

### Pitfall 1: Conditional Hooks

```javascript
// ❌ Anti-Pattern
function SearchUser({ query }) {
  if (!query) {
    return <div>Enter a search term</div>;
  }

  // Hook called conditionally!
  useEffect(() => {
    fetchUser(query);
  }, [query]);
}

// ✅ Correct
function SearchUser({ query }) {
  useEffect(() => {
    if (!query) return; // Conditional logic inside
    fetchUser(query);
  }, [query]);
}
```

### Pitfall 2: Hooks in Event Handlers

```javascript
// ❌ Anti-Pattern
function TodoItem({ todo }) {
  function handleDelete() {
    const [confirmDelete, setConfirmDelete] = useState(false);
    if (confirmDelete) deleteTodo(todo.id);
  }
}

// ✅ Correct
function TodoItem({ todo }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  function handleDelete() {
    if (confirmDelete) deleteTodo(todo.id);
  }
}
```

### Pitfall 3: Hooks in Loops

```javascript
// ❌ Anti-Pattern
function SearchResults({ filters }) {
  filters.forEach((filter) => {
    const [filterState, setFilterState] = useState(filter.value);
  });
}

// ✅ Correct
function SearchResults({ filters }) {
  const [filterStates, setFilterStates] = useState(
    filters.reduce((acc, f) => ({ ...acc, [f.id]: f.value }), {}),
  );
}
```

---

## Real-World Production Bug

In a user profile editor, displaying a tab picker component conditionally caused validation states to shift to wrong fields:

```javascript
// ❌ Buggy version
function ProfileEditor({ showTabs }) {
  if (showTabs) {
    const [tabIndex, setTabIndex] = useState(0);
  }
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
}

// When showTabs changed from true → false:
// Hooks list shrank: [tabIndex state, formData, errors]
// But formData expected to be Hook 2, now mapped to Hook 1 (tabIndex)
// Result: formData contained tab index values!
```

**Fix**: Restructure to always call hooks unconditionally:

```javascript
// ✅ Fixed version
function ProfileEditor({ showTabs }) {
  const [tabIndex, setTabIndex] = useState(0);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});

  return (
    <div>
      {showTabs && <TabPicker index={tabIndex} onChange={setTabIndex} />}
      <FormFields data={formData} errors={errors} />
    </div>
  );
}
```

---

## Hook Dependency Arrays

Dependency arrays control when hooks re-run:

```javascript
// No dependencies: Runs once on mount
useEffect(() => { ... }, []);

// With dependencies: Re-runs when any value changes
useEffect(() => { ... }, [userId, sortBy]);

// No array: Runs after EVERY render (usually wrong)
useEffect(() => { ... });
```

**ESLint Rule**: The `exhaustive-deps` rule helps catch missing dependencies:

```javascript
// ⚠️ Warning: userId is used but not in dependencies
useEffect(() => {
  fetchUser(userId);
}, []); // Should include userId!

// ✅ Fixed
useEffect(() => {
  fetchUser(userId);
}, [userId]);
```

---

## Related Reading

- [React Fundamentals](../basics.md)
- [Standard React Hooks](./standard-hooks.md)
- [Custom Hooks Patterns](./custom-hooks-patterns.md)
- [Performance Optimization](../performance/basics.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react/hooks.basics.md)
