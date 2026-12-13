[⬅️ Back to Frontend Engineering](../../README.md)

# React Context API: Dependency Injection Patterns

The React Context API provides a dependency injection system for passing values down the component tree without manual prop threading. While Context solves "prop drilling", misuse causes severe performance issues. Context is **not** a state management library—it's a transport mechanism.

---

## Why It Matters

When a Context value changes, **every component consuming that context re-renders**, bypassing `React.memo` checks. If you wrap an entire application in a single unoptimized Context, minor updates trigger global rendering cascades, destroying performance.

Proper Context usage requires understanding these two constraints:

1. Context is for **rarely-changing values** (theme, auth, i18n)
2. Render performance depends on **memoizing context values**

---

## Core Pattern: Memoized Context Values

### The Reference Equality Pitfall

```javascript
// ❌ Anti-Pattern: Creates new object on every render
function AppProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const [locale, setLocale] = useState('en');

  return (
    <SettingsContext.Provider value={{ theme, setTheme, locale, setLocale }}>
      {children}
    </SettingsContext.Provider>
  );
}
// PROBLEM: Every render creates new object reference → all consumers re-render!
```

React compares context values using **reference equality** (`Object.is`). An inline object is a new reference on every render, even if contents are identical.

### Solution: Memoize the Context Value

```javascript
// ✅ Correct: Memoized value
function AppProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const [locale, setLocale] = useState('en');

  // Only changes if theme or locale actually change
  const value = useMemo(
    () => ({ theme, setTheme, locale, setLocale }),
    [theme, locale],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}
```

---

## Performance Pattern: Split Context (State vs. Dispatch)

A single context containing both state and updaters causes unnecessary re-renders. Components that only dispatch actions (e.g., buttons) will re-render when state changes.

**Solution**: Create separate contexts for state and dispatch:

```javascript
const AppStateContext = createContext();
const AppDispatchContext = createContext();

function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // State context: Changes frequently
  const stateValue = useMemo(() => state, [state]);

  // Dispatch context: Never changes (dispatch is stable)
  const dispatchValue = useMemo(() => dispatch, []);

  return (
    <AppStateContext.Provider value={stateValue}>
      <AppDispatchContext.Provider value={dispatchValue}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}

// Usage
function ViewComponent() {
  const state = useContext(AppStateContext); // Re-renders when state changes
  return <div>{state.value}</div>;
}

function ActionButton() {
  const dispatch = useContext(AppDispatchContext); // NEVER re-renders
  return <button onClick={() => dispatch({ type: 'ACTION' })}>Click</button>;
}
```

**Benefit**: Action buttons don't re-render on every state change.

---

## Common Context Patterns

### Pattern 1: Theme Context

```javascript
const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);

  const value = useMemo(() => ({ isDark, setIsDark }), [isDark]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be inside ThemeProvider');
  return ctx;
}
```

### Pattern 2: Authentication Context

```javascript
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const user = await api.login(email, password);
      setUser(user);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, logout }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
```

---

## Anti-Pattern: High-Frequency Updates in Context

```javascript
// ❌ NEVER DO THIS: Real-time values in context
function FormProvider({ children }) {
  const [formValues, setFormValues] = useState({ name: '', email: '' });

  const handleChange = (e) => {
    setFormValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    // Every keystroke re-renders all form children!
    <FormContext.Provider value={{ formValues, handleChange }}>
      {children}
    </FormContext.Provider>
  );
}
```

Form inputs change on every keystroke. If passed through Context, all siblings re-render. **Solution**: Keep form state local to the input component.

---

## Best Practices

- ✅ **Memoize context values** using `useMemo`
- ✅ **Split state and dispatch** into separate contexts
- ✅ **Use custom hooks** to wrap Context usage (useTheme, useAuth, etc.)
- ✅ **Keep contexts focused**: ThemeProvider, AuthProvider, not AppProvider
- ✅ **For high-frequency updates**: Use external libraries (Redux, Zustand) or local state
- ❌ Don't pass complex objects inline to Provider
- ❌ Don't use Context for form inputs or mouse tracking
- ❌ Don't nest too many contexts (keep DX simple)

---

## Real-World Production Fix

**Problem**: In an interactive data grid, scrolling caused severe lag. Each scroll event adjusted layout state, forcing all 500+ visible table cells to re-render.

**Root Cause**: Grid layout config and column-resize callbacks were passed in an unmemoized object to Context.

**Solution**: Split Context and memoized value:

```javascript
const stateValue = useMemo(() => gridState, [gridState]);
const dispatchValue = useMemo(() => ({ onResize, onScroll }), []);
```

**Result**: Layout updates no longer trigger cell re-renders. Smooth 60fps scrolling restored.

---

## Related Reading

- [State Management Architecture](./basics.md)
- [External State Managers](./external-state-managers.md)
- [Component Optimization](../performance/react-optimization.md)
- [Performance Memoization](../performance/memoization.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react/state-management.context-api.md)
