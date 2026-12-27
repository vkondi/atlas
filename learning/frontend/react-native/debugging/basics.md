[⬅️ Back to React Native](../../README.md)

# Debugging Fundamentals

React Native debugging differs significantly from web development. You're dealing with asynchronous bridge communication, native crashes, platform-specific quirks, and limited visibility into what the native layer is doing.

---

## Why It Matters

Debugging React Native effectively prevents:

- **Hidden state**: Confusion about what's happening in the bridge
- **Platform-specific crashes**: Bugs only visible on certain devices
- **Network issues**: Hard to diagnose without proper tools
- **Memory leaks**: Silent failures from leaked resources
- **Race conditions**: Async operations completing in unexpected order
- **Wild goose chases**: Hours debugging wrong component

Knowing the right debugging tools saves enormous development time.

---

## React Native DevTools

The built-in debugger for React Native:

```bash
# Start your app
npm start

# In development, press:
# d (iOS Simulator or Android Emulator)
# or shake device

# Select "Open DevTools"
```

**Features**:

- **Console**: View logs, run JavaScript commands
- **React Components Inspector**: Inspect component hierarchy, props, state
- **Profiler**: Measure component render times
- **Network**: View API calls and responses

---

## Logging Strategies

### Console Logging

```javascript
console.log('Simple message');
console.warn('Warning message');
console.error('Error message');
```

**Visible in**: DevTools console, Xcode console (iOS), Android Studio logcat

### Conditional Logging

```javascript
const DEBUG = __DEV__; // true in development, false in production

if (DEBUG) {
  console.log('Debug info:', state);
}

// Or use a debug library
import Debug from 'debug';
const debug = Debug('app:auth');

debug('User logged in:', user);
```

### Structured Logging

```javascript
console.log(
  JSON.stringify(
    {
      level: 'info',
      event: 'user_login',
      userId: 123,
      timestamp: new Date().toISOString(),
    },
    null,
    2,
  ),
);
```

---

## Dev Menu

Access platform-specific debugging:

```
Dev Menu Options:
├─ Reload
├─ Open DevTools
├─ Enable Fast Refresh
├─ Show Perf Monitor
├─ Show Frame Rates
├─ Debug Remote JS
└─ Show Inspector
```

**Useful options**:

- **Reload**: Restart app without losing state
- **Show Perf Monitor**: Monitor FPS, RAM, bridge messages
- **Show Inspector**: Tap elements to inspect

---

## Common Debugging Techniques

### Breakpoint Debugging

```javascript
// Set breakpoint by opening DevTools and clicking line number
function handlePress() {
  debugger; // Execution pauses here when DevTools open
  console.log('User pressed button');
}
```

**Limitations**: Can't set breakpoints directly in debugger UI; use `debugger` keyword instead

### React DevTools Extensions

Inspect React component tree:

```javascript
// Use React DevTools to:
// 1. View component hierarchy
// 2. Inspect props and state
// 3. Track re-renders
// 4. Modify props/state at runtime
```

### Performance Monitoring

```javascript
import { PerformanceObserver, performance } from 'perf_hooks';

function measureOperation() {
  performance.mark('operation-start');

  // ... operation ...

  performance.mark('operation-end');
  performance.measure('operation', 'operation-start', 'operation-end');

  const measure = performance.getEntriesByName('operation')[0];
  console.log(`Operation took ${measure.duration}ms`);
}
```

---

## Platform-Specific Debugging

### iOS Debugging (Xcode)

```
Xcode Console shows:
├─ React Native logs (console.log)
├─ Native crashes (Objective-C/Swift errors)
├─ Memory warnings
└─ Performance issues
```

**Access**: Xcode → View → Debug Area or Cmd+Shift+Y

### Android Debugging (Android Studio)

```bash
# View Android logs
adb logcat | grep "ReactNative"

# Or in Android Studio: Logcat tab
```

---

## Network Debugging

### Inspect Network Calls

```javascript
// Use Flipper (desktop app) for network inspection
import Flipper from 'react-native-flipper';

if (__DEV__) {
  const initFlipper = async () => {
    await require('react-native-flipper').initClient();
  };

  initFlipper();
}
```

### Manual Network Logging

```javascript
const originalFetch = fetch;
global.fetch = function (...args) {
  console.log('FETCH:', args[0]);
  return originalFetch
    .apply(this, args)
    .then((response) => {
      console.log('RESPONSE:', response.status);
      return response;
    })
    .catch((error) => {
      console.error('FETCH ERROR:', error);
      throw error;
    });
};
```

---

## Common Debugging Scenarios

### Scenario: Component not rendering

**Check**:

1. Is component mounted? Use DevTools Inspector
2. Are props correct? Log props in component
3. Is JSX valid? Check console for syntax errors
4. Is condition evaluating correctly? Log conditional values

```javascript
function MyComponent({ visible, data }) {
  console.log('MyComponent render:', { visible, data });

  if (!visible) {
    console.log('Not rendering: visible is false');
    return null;
  }

  if (!data) {
    console.log('Not rendering: data is falsy');
    return null;
  }

  return <Text>{data.name}</Text>;
}
```

### Scenario: State not updating

**Check**:

1. Is setState being called? Add log before setState
2. Is dependency array correct? Check useEffect dependencies
3. Is state being mutated directly? (Causes setState to skip)
4. Is render triggered? Add log at component start

```javascript
const [state, setState] = useState(0);

useEffect(() => {
  console.log('useEffect running, dependencies: []');
  setState((prev) => {
    console.log('setState called, new value:', prev + 1);
    return prev + 1;
  });
}, []); // Check this!

console.log('Render: state =', state);
```

### Scenario: Infinite loop

**Check**:

1. Missing dependency array? useEffect runs every render
2. Setting parent state from child? Causes parent re-render, child re-render, infinite cycle
3. Event handler triggering state? Creates update loop

```javascript
// ❌ Infinite loop: useEffect has no dependency array
useEffect(() => {
  setState((prev) => prev + 1);
}); // Runs after every render!

// ✅ Fixed: Dependency array prevents loop
useEffect(() => {
  setState((prev) => prev + 1);
}, []); // Runs once on mount
```

---

## Remote Debugging

Debug on physical devices:

```bash
# iOS
# 1. Physical device must be on same WiFi as development machine
# 2. In Dev Menu: Enable "Debug Remote JS"
# 3. Opens web debugger in browser

# Android
# 1. Run: adb reverse tcp:8081 tcp:8081
# 2. In Dev Menu: Enable "Debug Remote JS"
```

---

## Debugging Tools

| Tool                      | Purpose                  | Platform     |
| ------------------------- | ------------------------ | ------------ |
| **React DevTools**        | Component inspection     | All          |
| **Flipper**               | Network, logs, database  | All          |
| **Xcode**                 | Native iOS debugging     | iOS only     |
| **Android Studio**        | Native Android debugging | Android only |
| **react-native-debugger** | Standalone debugger      | All          |

---

## Debugging Best Practices

1. **Use meaningful logs**: Log the why, not just the what
2. **Reduce log verbosity**: Too much noise obscures issues
3. **Remove debug code**: Don't commit `console.log()` statements
4. **Use error boundaries**: Catch component render errors
5. **Test both platforms**: Bugs hidden on one platform
6. **Monitor production**: Use error tracking service (Sentry, Bugsnag)

---

## Next Steps

- Explore [Navigation debugging](../navigation/basics.md) techniques
- Learn [Performance monitoring](../performance/basics.md) strategies

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react-native.debugging/basics.md)
