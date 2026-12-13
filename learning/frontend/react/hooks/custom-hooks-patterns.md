[⬅️ Back to Frontend Engineering](../../README.md)

# Custom Hooks & Composition Patterns

Custom Hooks are reusable, testable, composable logic extracted from components into hook functions. By convention, custom hooks are named with a `use` prefix (e.g., `useAuth`, `useLocalStorage`, `usePagination`) and can compose other standard React hooks internally.

---

## Why It Matters

As components grow in complexity, they accumulate state setters, lifecycle effects, event handlers, and business logic, becoming monolithic and hard to test. Custom hooks decouple presentation (JSX markup) from behavior (state management, side effects), enabling:

- **Reusability**: The same hook logic can be used in multiple components
- **Testability**: Hook logic can be tested without mounting components
- **Maintainability**: Related state and effects are grouped logically
- **Composability**: Hooks can combine other hooks into sophisticated patterns

---

## Hook Composition Rules

### Key Principle: Distinct State Instances

A common misconception is that calling the same custom hook shares state across components. Each call to a custom hook creates an **independent state instance**:

```javascript
function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue);
  return { count, increment: () => setCount((c) => c + 1) };
}

// Component A
function ComponentA() {
  const counter = useCounter(0); // Separate state instance
  return <button>{counter.count}</button>;
}

// Component B
function ComponentB() {
  const counter = useCounter(0); // Completely independent state
  return <button>{counter.count}</button>;
}

// Click button in ComponentA: increments only ComponentA's counter
// Click button in ComponentB: increments only ComponentB's counter
```

---

## Hook Design Patterns

### Pattern 1: Tuple Return (Array Destructuring)

Ideal for hooks managing a **single primary state** where consumers benefit from renaming variables:

```javascript
function useToggle(initialValue = false) {
  const [isOpen, setIsOpen] = useState(initialValue);
  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);
  return [isOpen, toggle];
}

// Consumer has flexibility to rename
const [isMenuOpen, toggleMenu] = useToggle();
const [isModalVisible, toggleModal] = useToggle();
const [isDarkMode, toggleTheme] = useToggle(true);
```

### Pattern 2: Object Return (Named Properties)

Preferred for hooks with **multiple states, options, or derived values** to prevent confusing tuple positions:

```javascript
function useFormField(initialValue = '') {
  const [value, setValue] = useState(initialValue);
  const [isDirty, setIsDirty] = useState(false);
  const [error, setError] = useState('');

  return {
    value,
    setValue,
    isDirty,
    setIsDirty,
    error,
    setError,
    bind: {
      value,
      onChange: (e) => {
        setValue(e.target.value);
        setIsDirty(true);
      },
    },
  };
}

// Usage: Clear naming prevents confusion
const email = useFormField('');
const password = useFormField('');

return (
  <>
    <input {...email.bind} />
    {email.isDirty && email.error && <span>{email.error}</span>}
  </>
);
```

### Pattern 3: Render Callback (Function as Child)

For hooks with complex control flow, pass a render function as a parameter:

```javascript
function useAsync(asyncFn, immediate = true) {
  const [status, setStatus] = useState('idle');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const execute = useCallback(async () => {
    setStatus('pending');
    try {
      const result = await asyncFn();
      setData(result);
      setStatus('success');
    } catch (err) {
      setError(err);
      setStatus('error');
    }
  }, [asyncFn]);

  useEffect(() => {
    if (immediate) execute();
  }, [execute, immediate]);

  return { status, data, error, execute };
}

// Usage
function DataList() {
  const { status, data, error, execute } = useAsync(fetchData);

  if (status === 'pending') return <Spinner />;
  if (status === 'error') return <Error msg={error.message} />;
  if (status === 'success') return <List items={data} />;
}
```

---

## Common Custom Hooks

### `useLocalStorage`: Persist State to Browser Storage

```javascript
function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value) => {
      try {
        const valueToStore =
          value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.error(error);
      }
    },
    [key, storedValue],
  );

  return [storedValue, setValue];
}

// Usage
function UserPreferences() {
  const [theme, setTheme] = useLocalStorage('theme', 'light');
  const [sidebarOpen, setSidebarOpen] = useLocalStorage('sidebar', true);

  return (
    <>
      <button
        onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      >
        Toggle Theme: {theme}
      </button>
    </>
  );
}
```

### `useAsync`: Handle Async Operations

```javascript
function useAsync(asyncFunction, immediate = true) {
  const [status, setStatus] = useState('idle');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const execute = useCallback(async () => {
    setStatus('pending');
    setData(null);
    setError(null);
    try {
      const response = await asyncFunction();
      setData(response);
      setStatus('success');
      return response;
    } catch (error) {
      setError(error);
      setStatus('error');
    }
  }, [asyncFunction]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { execute, status, data, error };
}
```

### `usePrevious`: Track Previous Value

```javascript
function usePrevious(value) {
  const ref = useRef();

  useEffect(() => {
    ref.current = value;
  }, [value]);

  return ref.current;
}

// Usage: Detect if value changed
function SearchResults({ query }) {
  const prevQuery = usePrevious(query);

  if (query !== prevQuery) {
    console.log(`Query changed from "${prevQuery}" to "${query}"`);
  }

  return <List items={results} />;
}
```

---

## Hook Composition Example

Building complex hooks by composing simpler ones:

```javascript
function useAuthenticatedUser() {
  // Compose multiple hooks
  const user = useAsync(fetchCurrentUser, true);
  const [isLoggedIn, setIsLoggedIn] = useLocalStorage('isLoggedIn', false);

  const logout = useCallback(() => {
    clearAuthToken();
    setIsLoggedIn(false);
  }, [setIsLoggedIn]);

  return {
    user: user.data,
    loading: user.status === 'pending',
    error: user.error,
    isLoggedIn,
    logout,
  };
}

// Usage in component: Single hook handles all authentication logic
function Dashboard() {
  const auth = useAuthenticatedUser();

  if (auth.loading) return <Spinner />;
  if (!auth.isLoggedIn) return <LoginPage />;
  return <MainDashboard user={auth.user} />;
}
```

---

## Best Practices

- ✅ **Stabilize Callbacks**: Wrap all function handlers returned from custom hooks in `useCallback` to prevent downstream child re-renders
- ✅ **Single Responsibility**: Each custom hook should solve one concern (fetching, storage, validation)
- ✅ **Clear Dependency Arrays**: Follow ESLint's `exhaustive-deps` rule for all effects
- ✅ **Document Return Values**: Use TypeScript interfaces or JSDoc comments to document hook API
- ❌ **Don't Overuse**: Simple state doesn't need a custom hook; keep component code readable
- ❌ **Avoid Global State in Hooks**: Custom hooks with shared state become hard to debug

---

## Real-World Production Pattern

In a multi-step onboarding flow, the main component grew to 400+ lines mixing navigation, validation, caching, and analytics. We refactored into composable hooks:

```javascript
function useOnboarding(userId) {
  // Compose existing hooks
  const form = useFormField();
  const [step, setStep] = useLocalStorage(`onboard-${userId}`, 1);
  const { data: userData, execute: refetch } = useAsync(() =>
    fetchUser(userId),
  );

  const nextStep = useCallback(() => {
    setStep((s) => s + 1);
  }, [setStep]);

  return {
    form,
    step,
    nextStep,
    userData,
    refetch,
  };
}
```

Result: Component shrank to 60 lines of pure JSX, unit testing became trivial, and the hook is reusable in multiple UIs.

---

## Related Reading

- [React Hooks Mechanics](./basics.md)
- [Standard React Hooks](./standard-hooks.md)
- [Effects & Data Fetching](./use-effect-data-fetching.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react/hooks.custom-hooks-patterns.md)
