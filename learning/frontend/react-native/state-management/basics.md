[⬅️ Back to React Native](../../README.md)

# State Management Patterns

State management in React Native follows React principles but with important mobile-specific considerations: persistent storage, offline support, app lifecycle events, and limited memory constraints.

---

## Why It Matters

Poor state management in mobile apps leads to:

- **Memory leaks**: Subscriptions persisting after app backgrounding
- **Data loss**: State evaporating when app closes
- **Synchronization issues**: UI out of sync with persistent storage
- **Performance problems**: Unnecessary re-renders when data changes
- **Offline failures**: Apps breaking when network is unavailable

Effective state management balances **in-memory performance** with **persistent reliability**.

---

## Local Component State

For simple, component-scoped state:

```javascript
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <>
      <Text>{count}</Text>
      <Button title="Increment" onPress={() => setCount(count + 1)} />
    </>
  );
}
```

**When to use**: Form fields, UI toggles, temporary state

**Limitations**: Not shared across components, lost on unmount

---

## Context API

Share state across component tree:

```javascript
import { createContext, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// Use in components
function Profile() {
  const { user } = useContext(AuthContext);
  return <Text>{user?.name}</Text>;
}
```

**Use cases**: Authentication, theme selection, user preferences

**Drawbacks**: Can cause unnecessary re-renders if structure not optimized

---

## External State Libraries

For complex apps, use libraries like Redux, Zustand, or MobX:

```javascript
// Zustand example (simpler than Redux)
import { create } from 'zustand';

const useAuthStore = create((set) => ({
  user: null,
  login: (userData) => set({ user: userData }),
  logout: () => set({ user: null }),
}));

// Use in components
function Profile() {
  const user = useAuthStore((state) => state.user);
  return <Text>{user?.name}</Text>;
}
```

**Benefits**:

- Centralized state management
- Predictable state updates
- Time-travel debugging
- Performance optimizations built-in

---

## Persistent Storage

React Native state doesn't survive app restart. Use `AsyncStorage` for persistence:

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

async function saveUser(user) {
  try {
    await AsyncStorage.setItem('user', JSON.stringify(user));
  } catch (error) {
    console.error('Storage error:', error);
  }
}

async function loadUser() {
  try {
    const user = await AsyncStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Storage error:', error);
  }
}
```

**Common pattern** (with Zustand):

```javascript
const useAuthStore = create((set) => ({
  user: null,

  loadUser: async () => {
    const user = await loadUser();
    set({ user });
  },

  loginUser: async (credentials) => {
    const user = await api.login(credentials);
    await saveUser(user);
    set({ user });
  },

  logout: async () => {
    await AsyncStorage.removeItem('user');
    set({ user: null });
  },
}));

// Load persisted state on app start
useEffect(() => {
  useAuthStore.getState().loadUser();
}, []);
```

---

## App Lifecycle Events

Handle state during app backgrounding/termination:

```javascript
import { useEffect } from 'react';
import { AppState } from 'react-native';

function MyComponent() {
  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );

    return () => subscription.remove();
  }, []);

  const handleAppStateChange = (nextAppState) => {
    if (nextAppState === 'background') {
      // Save state before backgrounding
      saveAppState();
    } else if (nextAppState === 'active') {
      // Refresh state when returning to foreground
      loadAppState();
    }
  };
}
```

**App states**:

- `'active'`: App is running in foreground
- `'background'`: App is backgrounded but not terminated
- `'inactive'`: App is transitioning between states

---

## Offline State Management

Handle network unavailability gracefully:

```javascript
import { useNetInfo } from '@react-native-community/netinfo';

function MyComponent() {
  const netInfo = useNetInfo();

  if (netInfo.isConnected === false) {
    return <Text>You are offline</Text>;
  }

  return <View>{/* Show data, with indicators for sync status */}</View>;
}
```

**Pattern**: Store pending changes locally, sync when online

---

## State Architecture Best Practices

1. **Keep state close**: Local state for component-specific data
2. **Normalize deeply nested data**: Flatten structure for updates
3. **Separate concerns**: UI state ≠ server state ≠ cache
4. **Memoize selectors**: Prevent unnecessary re-renders
5. **Handle errors explicitly**: Network failures, permission denials
6. **Clean up subscriptions**: Prevent memory leaks
7. **Persist strategically**: Only critical state to AsyncStorage

---

## Common State Patterns

| Pattern                       | Purpose                             | Example                                  |
| ----------------------------- | ----------------------------------- | ---------------------------------------- |
| **Optimistic Updates**        | Show change immediately, sync later | Like button, quick feedback              |
| **Pagination**                | Load more data on scroll            | Load next 20 items on demand             |
| **Caching**                   | Avoid re-fetching                   | Cache API responses with TTL             |
| **Queue Management**          | Handle offline changes              | Store pending requests, sync when online |
| **Race Condition Prevention** | Cancel old requests                 | Use AbortController for fetch            |

---

## Next Steps

- Master [Performance implications](../performance/basics.md) of different state solutions
- Explore [Navigation with state management](../navigation/basics.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react-native.state-management/basics.md)
