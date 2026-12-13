[⬅️ Back to React Native](../../README.md)

# Styling Fundamentals

React Native styling uses a Flexbox-based layout system that shares concepts with web CSS but operates quite differently. Mastering styling is essential for creating responsive, professional-looking mobile interfaces.

---

## Why It Matters

Styling mistakes lead to:

- **Unresponsive layouts**: Apps that look broken on different screen sizes
- **Excessive re-renders**: Performance issues from inefficient style computation
- **Platform inconsistencies**: Styles working on iOS but broken on Android
- **Inflexible designs**: Hard to adapt to new devices or orientations

React Native's stylesheet approach (compile-time optimization, platform-specific resolution) differs fundamentally from web CSS.

---

## StyleSheet API

React Native provides `StyleSheet.create()` for performance:

```javascript
import { StyleSheet } from 'react-native'

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: '#fff'
  },
  text: {
    fontSize: 16,
    color: '#333'
  }
})

// Use with components
<View style={styles.container}>
  <Text style={styles.text}>Hello</Text>
</View>
```

**Benefits**:

- **Compile-time validation**: Type checking for property names
- **Performance**: Styles sent to native code once, reused
- **Organization**: Centralized style definitions

---

## Flexbox Layout

React Native uses Flexbox for layout (similar to web, but no Grid):

```javascript
const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  column: {
    flexDirection: 'column',
    flex: 1,
  },
});
```

**Core Properties**:

- `flex`: Proportional space distribution
- `flexDirection`: 'row' or 'column' (default: column)
- `justifyContent`: Main axis alignment (flex-start, center, space-between, etc.)
- `alignItems`: Cross axis alignment
- `flexWrap`: Wrap behavior
- `gap`: Space between children

---

## Responsive Design

Handle different screen sizes with:

```javascript
import { useWindowDimensions, Platform } from 'react-native';

function MyComponent() {
  const { width, height } = useWindowDimensions();

  const isMobile = width < 500;

  return (
    <View
      style={{
        padding: isMobile ? 10 : 20,
        flex: isMobile ? 1 : 0.5,
      }}
    >
      {/* Content */}
    </View>
  );
}
```

**Responsive Strategies**:

1. **Percentage widths**: `width: '50%'` (responsive)
2. **Flex**: `flex: 1` (proportional distribution)
3. **Platform detection**: `Platform.select()` for platform-specific layouts
4. **Screen dimensions**: `useWindowDimensions()` hook for adaptation

---

## Styling Patterns & Best Practices

| Pattern                 | Use Case                  | Example                                              |
| ----------------------- | ------------------------- | ---------------------------------------------------- |
| **Inline styles**       | Quick one-off styles      | `<View style={{ padding: 10 }} />`                   |
| **StyleSheet.create()** | Reusable component styles | Centralized definitions (most common)                |
| **Dynamic styles**      | Conditional styling       | `style={isActive ? styles.active : styles.inactive}` |
| **Platform.select()**   | Platform-specific styles  | Different padding for iOS/Android                    |
| **Style composition**   | Multiple style objects    | `[styles.base, styles.variant]`                      |

---

## Dimension Constraints

Unlike web CSS, React Native requires explicit dimensions for some components:

```javascript
// Images MUST have width/height
<Image
  source={{ uri: '...' }}
  style={{ width: 200, height: 200 }}
/>

// Scrollable containers need constraints
<ScrollView style={{ flex: 1 }}>
  {/* Content */}
</ScrollView>

// Text doesn't need explicit sizing
<Text>Auto-sizes based on content</Text>
```

---

## Color & Appearance

```javascript
const styles = StyleSheet.create({
  box: {
    backgroundColor: '#ff0000', // Hex
    borderColor: 'rgba(0,0,0,0.5)', // RGBA
    color: 'blue', // Named colors
    opacity: 0.8,
  },
});
```

**Supported formats**:

- Hex: `'#fff'`, `'#ffffff'`
- RGB/RGBA: `'rgb(255,0,0)'`, `'rgba(0,0,0,0.5)'`
- Named: `'red'`, `'blue'` (limited set)

---

## Transform & Animations

```javascript
const styles = StyleSheet.create({
  rotated: {
    transform: [{ rotate: '45deg' }, { scaleX: 1.5 }],
  },
});
```

**Common transforms**: rotate, scaleX, scaleY, translateX, translateY, skewX, skewY

---

## Safe Area Considerations

```javascript
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function MyScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
    >
      {/* Content */}
    </View>
  );
}
```

Always account for notches, home indicators, and gesture navigation bars.

---

## Next Steps

- Explore [Component Development](../components-and-apis/basics.md) with styling patterns
- Master [Performance Optimization](../performance/basics.md) for efficient styling

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react-native.styling/basics.md)
