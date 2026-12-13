[⬅️ Back to React Native](../../README.md)

# Core Concepts & Architecture

React Native's architecture is fundamentally different from web React. Understanding how JavaScript communicates with native code, how platforms differ, and how the rendering pipeline works is essential for building effective cross-platform applications.

---

## Why It Matters

Many developers approaching React Native from web backgrounds make incorrect assumptions:

- **Assumption**: "It's like web React, just on mobile"
- **Reality**: The bridge between JavaScript and native code introduces distinct architectural patterns and performance considerations

Understanding the bridge, platform differences, and threading model prevents:

- Performance bottlenecks from excessive bridge calls
- Platform-specific bugs that only appear in production
- Incorrect mental models when debugging
- Inefficient state management patterns

---

## Core Architecture: The Three Layers

React Native operates across three distinct layers:

```
┌────────────────────────────────────────┐
│  Layer 1: JavaScript (Your Code)       │
│  - React components                    │
│  - Business logic                      │
│  - State management                    │
└────────────────┬───────────────────────┘
                 │
        ┌────────▼────────┐
        │  React Native   │
        │  Bridge         │
        │  (Serialization)│
        └────────┬────────┘
                 │
┌────────────────▼───────────────────────┐
│  Layer 2: Native Runtime               │
│  - Fabric Renderer                     │
│  - Layout Engine (Yoga)                │
│  - Native Module Implementations       │
└────────────────┬───────────────────────┘
                 │
┌────────────────▼───────────────────────┐
│  Layer 3: Platform APIs                │
│  - iOS: UIKit/SwiftUI                  │
│  - Android: Android Framework          │
│  - Device APIs: Camera, GPS, etc.      │
└────────────────────────────────────────┘
```

### Layer 1: JavaScript Layer

Your React components, business logic, and state management run in a JavaScript engine (Hermes or JavaScriptCore):

- Executes in a **background thread** (not blocking UI)
- Uses familiar React hooks, components, and patterns
- Communicates with native code via the bridge
- Cannot directly manipulate native views

### Layer 2: Native Runtime

The bridge marshals data between JavaScript and native code:

- **Fabric Renderer**: Responsible for rendering native UI components
- **Yoga Layout Engine**: Calculates layouts based on Flexbox rules
- **Native Module Host**: Manages communication with platform-specific code
- **Thread Coordination**: Ensures UI thread safety

### Layer 3: Platform APIs

Actual platform-specific implementations:

- iOS uses UIView/SwiftUI primitives
- Android uses android.view.View primitives
- Device APIs (camera, geolocation, contacts) are platform-specific

---

## Threading Model

React Native uses multiple threads strategically:

| Thread                | Purpose              | Responsibilities                                                             |
| --------------------- | -------------------- | ---------------------------------------------------------------------------- |
| **UI Thread**         | Main platform thread | Rendering native components, layout calculations, handling user interactions |
| **JavaScript Thread** | App logic execution  | Running your React components, state changes, event callbacks                |
| **Native Thread**     | Async operations     | Network requests, file I/O, expensive computations                           |

**Critical Rule**: The UI thread is sacred. Never block it.

```
User Interaction (tap, scroll)
         │
         ├──> UI Thread: Detect touch, start animation
         │
         ├──> JS Thread: Call onPress callback
         │
         ├──> JS Thread: Update state (setState)
         │
         ├──> Bridge: Send update to native
         │
         └──> UI Thread: Render new layout
```

This threading model means:

- **Smooth UI**: Platform animations and touch handling happen on the UI thread independently
- **Responsiveness**: JavaScript work doesn't freeze the UI
- **Challenge**: Coordinating state across threads requires care

---

## The Bridge: Serialization & Async Communication

The React Native Bridge converts data between JavaScript objects and platform-native representations:

```javascript
// JavaScript side
NativeModules.MyModule.fetchUserData({
  userId: 123,
  includeDetails: true,
});
```

The bridge:

1. **Serializes** JavaScript object → JSON/platform format
2. **Sends** data to native thread
3. **Executes** native code (Kotlin/Swift)
4. **Serializes** result → JSON/platform format
5. **Sends** back to JavaScript thread
6. **Calls** promise callback with deserialized result

```javascript
// JavaScript receives callback
NativeModules.MyModule.fetchUserData({...})
  .then(userData => {
    // userData is deserialized native result
    setUser(userData)
  })
```

**Performance Implications**:

- Bridge calls have overhead (serialization, threading)
- Excessive bridge calls = janky UI
- Batching updates reduces overhead
- Async-by-default: Bridge calls are always asynchronous

---

## Rendering Pipeline

React Native follows React's rendering model with native-specific optimizations:

```
1. TRIGGER
   └─> State change, props change, or component update

2. RENDER (JavaScript Thread)
   └─> Component function executes
   └─> Returns JSX describing desired UI

3. DIFFING (JavaScript Thread)
   └─> Compare new JSX with previous render
   └─> Identify changed views and properties

4. BRIDGE
   └─> Send layout changes to native thread

5. FABRIC RENDERER (Native Thread)
   └─> Calculate native component layout
   └─> Create/update native view instances

6. COMMIT (UI Thread)
   └─> Apply changes to screen
   └─> Trigger animations
   └─> User sees update
```

**Optimization Strategies**:

- **Memoization**: Prevent unnecessary re-renders
- **Virtualization**: Render only visible items in lists
- **Layout flattening**: Remove unnecessary view hierarchy
- **Platform-specific rendering**: Use `Platform.select()` to optimize per platform

---

## Next Steps

- Learn about [The React Native Bridge in Depth](./native-bridge.md)
- Understand [Platform Differences & Considerations](./platform-differences.md)
- Explore [Performance Optimization](../performance/basics.md) for rendering efficiency

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react-native.fundamentals/basics.md)
