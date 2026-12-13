[⬅️ Back to React Native](../../README.md)

# Performance Fundamentals

React Native apps run on devices with limited CPU, memory, and battery—vastly different from development laptops. Performance optimization is not optional; it's essential for user experience and app store viability.

---

## Why It Matters

Performance problems in React Native manifest as:
- **Jank**: Frame drops during scrolling or animations (< 60 FPS)
- **Slow startup**: App takes 5+ seconds to launch
- **Memory bloat**: App crashes from out-of-memory errors
- **Battery drain**: App consumes significant device battery
- **App store rejection**: Performance violations in review

Performance is a **feature**, not an afterthought.

---

## Rendering Performance

React Native rendering occurs in three phases:

```
1. RENDER (JavaScript Thread)
   └─> Component function executes
   └─> New JSX created
   └─> Diffing with previous render
   └─> Decision: re-render needed?

2. BRIDGE
   └─> Send layout changes to native thread

3. COMMIT (UI Thread)
   └─> Layout calculations (Yoga)
   └─> Native view updates
   └─> Paint pixels to screen
   └─> User sees update
```

**Jank occurs when any phase takes > ~16ms (60 FPS target)**

### Common Rendering Bottlenecks

**❌ Large lists with ScrollView**:
```javascript
// Renders ALL 1000 items immediately—janky!
<ScrollView>
  {items.map(item => <Item data={item} key={item.id} />)}
</ScrollView>
```

**✅ FlatList with virtualization**:
```javascript
// Renders only visible items—smooth scrolling
<FlatList
  data={items}
  renderItem={({ item }) => <Item data={item} />}
  keyExtractor={item => item.id}
/>
```

---

## Memory Management

Mobile devices have limited RAM. Poor memory management leads to:
- Out-of-memory crashes
- Background app termination
- Sluggish overall system performance

### Common Memory Leaks

**❌ Event listener not cleaned up**:
```javascript
useEffect(() => {
  AppState.addEventListener('change', handler)
  // LEAK: Listener never removed
}, [])

useEffect(() => {
  const subscription = AppState.addEventListener('change', handler)
  return () => subscription.remove()  // ✅ Properly cleaned up
}, [])
```

**❌ Large images not released**:
```javascript
// Image cached indefinitely
<Image source={{ uri: 'https://huge-image.com/4k.jpg' }} />

// ✅ Explicit sizing prevents over-caching
<Image
  source={{ uri: '...' }}
  style={{ width: 100, height: 100 }}
  onError={...}
/>
```

---

## JavaScript Thread Performance

The JavaScript thread runs your code. Blocking it = janky UI.

### Optimization Strategies

**1. Memoization: Prevent unnecessary re-renders**

```javascript
// Without memoization: Re-renders on every parent update
function Item({ data, onPress }) {
  return <TouchableOpacity onPress={onPress}>
    <Text>{data.name}</Text>
  </TouchableOpacity>
}

// With memoization: Re-renders only if props change
const Item = memo(function Item({ data, onPress }) {
  return <TouchableOpacity onPress={onPress}>
    <Text>{data.name}</Text>
  </TouchableOpacity>
})
```

**2. useMemo: Memoize expensive computations**

```javascript
const expensiveResult = useMemo(() => {
  // This only runs if dependencies change
  return computeExpensiveValue(data)
}, [data])
```

**3. useCallback: Memoize function references**

```javascript
const handlePress = useCallback(() => {
  // This function reference doesn't change between renders
  doSomething()
}, [])

// Without useCallback, Item would re-render unnecessarily
<Item onPress={handlePress} />
```

---

## List Performance

Lists are the biggest performance culprit. Use best practices:

```javascript
function MyList({ items }) {
  return (
    <FlatList
      data={items}
      renderItem={({ item }) => <ListItem data={item} />}
      keyExtractor={item => item.id}
      
      // Performance optimizations
      initialNumToRender={10}           // Render 10 items initially
      maxToRenderPerBatch={10}          // Batch size for rendering
      updateCellsBatchingPeriod={50}    // Batch update frequency
      onEndReachedThreshold={0.5}       // Load more when 50% from end
      onEndReached={loadMore}
      
      removeClippedSubviews={true}      // Remove off-screen views
      scrollEventThrottle={16}          // Throttle scroll events
    />
  )
}
```

---

## Startup Time

Optimize app launch:

```javascript
// ❌ Heavy initialization in root component
export default function App() {
  const [users, setUsers] = useState([])
  
  useEffect(() => {
    // Loads entire user database on startup—slow!
    loadAllUsers().then(setUsers)
  }, [])
  
  return <MainScreen users={users} />
}

// ✅ Lazy load data as needed
export default function App() {
  return <MainScreen />  // Loads fast
}

function MainScreen() {
  const [users, setUsers] = useState([])
  
  useEffect(() => {
    // Only load users when screen mounts
    loadAllUsers().then(setUsers)
  }, [])
}
```

---

## Profiling & Debugging

Use built-in profiling tools:

```javascript
// React DevTools Profiler (built into React Native DevTools)
// Shows rendering times for components

// Performance API
import { PerformanceObserver, performance } from 'perf_hooks'

performance.mark('operation-start')
// ... operation ...
performance.mark('operation-end')
performance.measure('operation', 'operation-start', 'operation-end')
```

---

## Network Performance

```javascript
// ❌ Fetch data on every render
function MyComponent() {
  const [data, setData] = useState(null)
  
  // Fetches repeatedly!
  fetch('/api/data').then(setData)
  
  return <View>{data}</View>
}

// ✅ Fetch only once
function MyComponent() {
  const [data, setData] = useState(null)
  
  useEffect(() => {
    fetch('/api/data').then(setData)
  }, [])  // Empty dependency array: runs once
  
  return <View>{data}</View>
}
```

---

## Battery Optimization

- Limit location tracking to necessary intervals
- Batch network requests
- Avoid unnecessary animations
- Disable background processing when possible

---

## Performance Checklist

- ✅ Use `FlatList` for large lists (not `ScrollView`)
- ✅ Memoize components that receive complex props
- ✅ Use `useCallback` for event handlers passed to memoized children
- ✅ Clean up subscriptions and listeners
- ✅ Optimize images (resize before upload, use appropriate formats)
- ✅ Profile with native tools (Instruments for iOS, Android Profiler)
- ✅ Test on low-end Android devices
- ✅ Monitor memory usage in production
- ✅ Lazy load non-critical data
- ✅ Avoid deep nesting of components

---

## Next Steps

- Master [Optimization Techniques](./optimization-techniques.md) in depth
- Learn [Memory Management](./memory-management.md) strategies
- Explore [Debugging & Profiling](../debugging/basics.md) tools

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react-native.performance/basics.md)
