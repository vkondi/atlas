[⬅️ Back to Frontend Engineering](../../README.md)

# External State Managers: Beyond Context

When Context becomes insufficient—too many re-renders, complex business logic, real-time updates—external state managers (Redux, Zustand, Jotai) provide granular subscriptions, middleware support, and specialized tooling. Each paradigm optimizes for different use cases.

---

## Why It Matters

Context forces all consumers to re-render when **any** property changes. If you have:

- 10,000 items updating 10x per second (trading dashboard)
- Complex state with interdependent values (form validation)
- State logic that spans multiple actions (checkout flow)
- Need for time-travel debugging (Redux DevTools)

...then external state managers become necessary.

**Rule**: Only introduce after Context proves insufficient. Most applications need only React's built-in tools.

---

## Paradigm 1: Centralized Stores (Redux & Redux Toolkit)

Follows a strict unidirectional data flow: Dispatch Action → Reducer → Store → Subscribed Components Re-render.

### Redux Toolkit (Modern Standard)

```javascript
import { createSlice, configureStore } from '@reduxjs/toolkit';
import { useSelector, useDispatch } from 'react-redux';

// Define state slice
const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    increment: (state) => {
      state.value += 1;
    },
    decrement: (state) => {
      state.value -= 1;
    },
  },
});

// Create store
const store = configureStore({
  reducer: counterSlice.reducer,
});

// Usage in component
function Counter() {
  const count = useSelector((state) => state.value); // Subscribe to specific slice
  const dispatch = useDispatch();

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => dispatch(counterSlice.actions.increment())}>
        +
      </button>
    </div>
  );
}
```

### Characteristics

- **Benefits**:
  - Centralized, predictable state tree
  - Time-travel debugging (Redux DevTools)
  - Middleware for side effects (redux-thunk, redux-saga)
  - Works well for large, complex applications

- **Drawbacks**:
  - Boilerplate overhead (even with Toolkit)
  - Steeper learning curve
  - Overkill for simple features

- **Best For**:
  - Large applications (100+ interconnected state pieces)
  - Complex business logic requiring time-travel debugging
  - Teams that benefit from strict structure

---

## Paradigm 2: Lightweight Publish-Subscribe (Zustand)

Minimal boilerplate, hook-first API, no Provider required.

```javascript
import { create } from 'zustand';

const useUserStore = create((set) => ({
  user: null,
  token: null,

  login: async (email, password) => {
    const response = await api.login(email, password);
    set({ user: response.user, token: response.token });
  },

  logout: () => {
    set({ user: null, token: null });
  },
}));

// Usage
function LoginPage() {
  const { user, token, login } = useUserStore();

  return <div>{user ? <div>Welcome {user.name}</div> : <LoginForm />}</div>;
}

// Selective subscription (prevents unnecessary re-renders)
function UserMenu() {
  const user = useUserStore((state) => state.user); // Only re-render if user changes
  const logout = useUserStore((state) => state.logout);

  return <button onClick={logout}>Logout</button>;
}
```

### Characteristics

- **Benefits**:
  - Minimal boilerplate (no actions, reducers, slices)
  - No Provider wrapper required
  - Selective subscriptions built-in
  - Simple, intuitive API
  - Excellent for mid-sized applications

- **Drawbacks**:
  - Less structured than Redux (requires discipline)
  - Smaller ecosystem
  - No built-in time-travel debugging

- **Best For**:
  - Small to medium applications
  - Teams that prefer simplicity over structure
  - Feature-specific state managers

---

## Paradigm 3: Atomic State (Jotai & Recoil)

Splits state into isolated atoms. Components subscribe only to atoms they use.

```javascript
import { atom, useAtom } from 'jotai';

// Define atoms
const userAtom = atom(null);
const themeAtom = atom('light');
const cartCountAtom = atom(0);

function UserProfile() {
  const [user, setUser] = useAtom(userAtom); // Subscribes only to userAtom
  return <div>{user?.name}</div>;
}

function ThemeToggle() {
  const [theme, setTheme] = useAtom(themeAtom); // Subscribes only to themeAtom
  return (
    <button onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}>
      Toggle: {theme}
    </button>
  );
}

function CartBadge() {
  const [count] = useAtom(cartCountAtom); // Subscribes only to cartCountAtom
  return <span>{count}</span>;
}
```

### Derived/Computed Atoms

```javascript
const firstNameAtom = atom('John');
const lastNameAtom = atom('Doe');

// Derived atom: Recomputes only when dependencies change
const fullNameAtom = atom((get) => {
  return `${get(firstNameAtom)} ${get(lastNameAtom)}`;
});

function FullName() {
  const [name] = useAtom(fullNameAtom);
  return <div>{name}</div>;
}
```

### Characteristics

- **Benefits**:
  - Granular subscriptions (only atoms used cause re-renders)
  - Composable state (derive new atoms from existing ones)
  - No Provider boilerplate
  - Excellent for complex, multi-faceted state

- **Drawbacks**:
  - Requires new mental model (atoms vs. properties)
  - Harder to debug global state flow
  - Overkill for simple use cases

- **Best For**:
  - Complex applications with many independent state pieces
  - Applications where different parts rarely interact
  - Teams comfortable with functional reactive patterns

---

## Performance: Selector Pattern

All external managers require **selectors** to prevent cascading re-renders:

```javascript
// ❌ Anti-Pattern: Subscribe to entire store
const state = useUserStore(); // Re-renders if ANY property changes

// ✅ Correct: Selector for specific field
const username = useUserStore((state) => state.username); // Re-renders only if username changes
const email = useUserStore((state) => state.email); // Independent subscription
```

### Real-World Impact

In a trading dashboard updating 100x per second:

- Without selectors: All components re-render every update (CPU: 95%)
- With selectors: Only affected component re-renders (CPU: 12%)

---

## Decision Tree: Which to Use?

```
Do you need global state?
        /            \
       No            Yes
       |              |
    Use Context   Complex interdependencies?
                     /            \
                    No            Yes
                    |              |
               Zustand       Redux Toolkit
             (simplicity)   (complexity)

             Many independent
             state pieces?
                 /      \
                Yes      No
                |        |
             Jotai    Zustand
```

---

## Migration Path: Context → External Manager

If your Context is causing performance issues:

```javascript
// Step 1: Identify bottleneck (too many re-renders)
// Step 2: Try optimization first:
// - Split Context (state vs. dispatch)
// - Memoize provider value
// - Use composition patterns

// Step 3: If optimization insufficient, migrate to Zustand
const useAppStore = create((set) => ({
  // Move Context state here
  user: initialUser,
  theme: 'light',
  setUser: (user) => set({ user }),
  setTheme: (theme) => set({ theme }),
}));

// Replace Context.Provider with Zustand in root
// No provider wrapper needed!
```

---

## Best Practices

- ✅ Start with `useState`, then Context, then external managers
- ✅ Use selectors to subscribe to only needed state
- ✅ Colocate state mutations with their triggers
- ✅ Document state shape and update flow
- ✅ Profile before and after migrations
- ❌ Don't use external managers for local component state
- ❌ Don't share simple state via global stores
- ❌ Don't forget about Server Components (better for read-only data)

---

## Related Reading

- [State Management Architecture](./basics.md)
- [React Context API](./context-api.md)
- [Component Optimization](../performance/react-optimization.md)
- [Performance Memoization](../performance/memoization.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react/state-management.external-state-managers.md)
