[⬅️ Back to React Native](../../README.md)

# The React Native Bridge

The React Native Bridge is the communication layer between your JavaScript code and native platform code (iOS/Android). Understanding how it works is crucial for performance optimization and debugging.

---

## Why It Matters

Improper bridge usage leads to:
- **Janky animations**: Excessive bridge calls freeze the UI thread
- **Memory leaks**: Keeping references across bridge boundaries without cleanup
- **Race conditions**: Async bridge calls arriving out of order
- **Unexpected platform behaviors**: Assumptions about timing that don't hold

Developers who master the bridge write more efficient, responsive apps.

---

## Bridge Architecture

The bridge is essentially a **serialized message queue** between threads:

```
JavaScript Layer          Bridge                Native Layer
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Component A               ┌─────────────┐
  calls method  ════════>│  Serialize  │
                         │  & Queue    │
Component B               │             │
  fires event  ════════>│             │
                         └──────┬──────┘
                                │
                         Batched every
                         ~5ms (configurable)
                                │
                         ┌──────▼──────┐
                         │  Transmit   │
                         │  to Native  │
                         └──────┬──────┘
                                │
                         ┌──────▼──────────────┐
                         │  Deserialize in    │
                         │  Native Thread     │
                         │                    │
                         │  Execute native    │
                         │  method/callback   │
                         └──────┬─────────────┘
                                │
                         Result sent back
                         via bridge
```

---

## Synchronous vs. Asynchronous Bridge Calls

### Asynchronous (Recommended)

Most bridge calls are **asynchronous**:

```javascript
// JavaScript
NativeModules.MyModule.heavyComputation(100)
  .then(result => console.log('Result:', result))
  .catch(error => console.error('Error:', error))

// Native (Swift example)
@objc(heavyComputation:withResolver:withRejecter:)
func heavyComputation(_ num: NSNumber, resolver: RCTPromiseResolveBlock, rejecter: RCTPromiseRejectBlock) {
  let result = expensiveCalculation(num.intValue)
  resolver(result)
}
```

**Advantages**:
- Doesn't block UI thread
- Allows batching multiple calls
- Native work happens asynchronously

**Trade-offs**:
- Cannot guarantee execution order
- Must handle race conditions (call B completes before call A, though A was called first)

### Synchronous (Rare)

Some calls must be **synchronous** (mostly for critical initialization):

```javascript
// JavaScript
const result = NativeModules.DeviceInfo.getDeviceId()

// Native (Kotlin example)
@ReactMethod
fun getDeviceId(promise: Promise) {
  val id = Settings.Secure.getString(context.contentResolver, Settings.Secure.ANDROID_ID)
  promise.resolve(id)
}
```

**When to use**:
- Reading device identifiers
- Accessing system information
- Critical initialization

**Avoid for**:
- File I/O, network calls, computation
- Anything that could block

---

## Bridge Batching

React Native batches multiple bridge messages into a single transmission every ~5ms:

```javascript
// These calls get batched together
state = 1 ──┐
state = 2  ─┼─> Single bridge message
state = 3  ─┘    sent to native

// Without batching: 3 separate messages (slower)
// With batching: 1 message (efficient)
```

**Batching Details**:
- Automatic in React Native core
- Occurs on both JS→Native and Native→JS directions
- Improves performance by reducing serialization overhead

---

## Commonly Used Bridge APIs

### Native Modules

Call native code from JavaScript:

```javascript
import { NativeModules } from 'react-native'
const { MyNativeModule } = NativeModules

// Method call
MyNativeModule.doSomething(params)
  .then(result => console.log(result))

// Event listener
const { MyNativeEventEmitter } = NativeModules
const subscription = MyNativeEventEmitter.addListener('MyEvent', (data) => {
  console.log('Event received:', data)
})

subscription.remove() // Clean up
```

### Native Events

Listen for native events (device rotation, app state, etc.):

```javascript
import { AppState, DeviceEventEmitter } from 'react-native'

// App lifecycle events
const subscription = AppState.addEventListener('change', handleAppStateChange)

// Custom native events
DeviceEventEmitter.addListener('CustomEvent', (data) => {
  console.log(data)
})
```

---

## Performance Optimization: Minimizing Bridge Traffic

**❌ Anti-pattern: Excessive bridge calls**

```javascript
// BAD: Calls bridge 100 times
for (let i = 0; i < 100; i++) {
  NativeModules.Logger.log(`Item ${i}`)
}
```

**✅ Pattern: Batch operations**

```javascript
// GOOD: Single bridge call
const logs = []
for (let i = 0; i < 100; i++) {
  logs.push(`Item ${i}`)
}
NativeModules.Logger.logBatch(logs)
```

---

## Bridge Debugging

### React Native DevTools

Built-in debugger shows bridge message flow:

```bash
# In development
# Press 'd' or open debugger menu
# Navigate to Network/Bridge tab to see serialized messages
```

### Manual Logging

```javascript
import { NativeModules } from 'react-native'

console.log('Calling bridge...')
NativeModules.MyModule.doSomething()
  .then(result => console.log('Bridge returned:', result))
  .catch(error => console.error('Bridge error:', error))
```

---

## Threading Best Practices

1. **Keep JavaScript work minimal**: Complex calculations should happen in native code
2. **Avoid blocking calls**: Never use synchronous bridge calls for heavy operations
3. **Batch updates**: Let React handle component updates, not individual bridge calls
4. **Handle race conditions**: Don't assume bridge calls complete in order
5. **Clean up listeners**: Unsubscribe from native events when components unmount

---

## Next Steps

- Understand [Platform Differences & Considerations](./platform-differences.md)
- Explore [Native Modules](../components-and-apis/native-modules.md) to write custom native code
- Master [Performance Optimization](../performance/basics.md) for efficient bridge usage

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react-native.fundamentals/native-bridge.md)
