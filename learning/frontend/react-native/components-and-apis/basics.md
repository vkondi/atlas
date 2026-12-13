[⬅️ Back to React Native](../../README.md)

# Built-in Components Overview

React Native provides a curated set of core components that map directly to native platform components. These form the foundation of your user interface.

---

## Why It Matters

Understanding the available components and their platform equivalents prevents:

- Attempting to build UI elements from scratch when built-ins exist
- Using wrong components for the job (e.g., using `ScrollView` where `FlatList` is more efficient)
- Cross-platform inconsistencies from improper component usage
- Performance issues from rendering large lists with wrong components

The built-in component set is optimized for performance and follows platform design conventions.

---

## Core Components

### View

The basic building block—a container for layout and styling:

```javascript
import { View } from 'react-native';

<View style={{ flex: 1, padding: 10 }}>{/* Child components go here */}</View>;
```

**Maps to**:

- iOS: `UIView`
- Android: `android.view.ViewGroup`

**Use cases**: Layout containers, grouping related elements, applying styles/transforms

---

### Text

Renders text content:

```javascript
import { Text } from 'react-native';

<Text style={{ fontSize: 16, fontWeight: 'bold' }}>Hello World</Text>;
```

**Maps to**:

- iOS: `UILabel`
- Android: `android.widget.TextView`

**Important**: All text must be wrapped in `<Text>` component (unlike web where you can use string)

---

### Image

Displays images from network, local files, or base64:

```javascript
import { Image } from 'react-native';

<Image
  source={{ uri: 'https://example.com/image.png' }}
  style={{ width: 200, height: 200 }}
/>;
```

**Maps to**:

- iOS: `UIImageView`
- Android: `android.widget.ImageView`

**Features**: Caching, placeholder support, progressive loading

---

### ScrollView

Container for scrollable content:

```javascript
import { ScrollView } from 'react-native';

<ScrollView contentContainerStyle={{ padding: 10 }}>
  {/* Large content goes here, automatically scrollable */}
</ScrollView>;
```

**Use when**: Content height exceeds screen height

**⚠️ Warning**: Don't use `ScrollView` for lists! Use `FlatList` instead (better performance)

---

### FlatList

Optimized list component with virtualization:

```javascript
import { FlatList } from 'react-native';

<FlatList
  data={items}
  renderItem={({ item }) => <ListItem data={item} />}
  keyExtractor={(item) => item.id}
/>;
```

**Maps to**:

- iOS: `UITableView` (optimized)
- Android: `android.widget.ListView` / `RecyclerView` (optimized)

**Performance**: Only renders visible items; scrolling is buttery smooth

---

### TextInput

User text input field:

```javascript
import { TextInput } from 'react-native';

<TextInput placeholder="Enter your name" onChangeText={setText} value={text} />;
```

**Maps to**:

- iOS: `UITextField`
- Android: `android.widget.EditText`

**Features**: Keyboard management, secure input, multiline support

---

### Button

Pressable button component:

```javascript
import { Button } from 'react-native';

<Button title="Press me" onPress={() => console.log('Pressed!')} />;
```

**Maps to**:

- iOS: `UIButton`
- Android: `android.widget.Button`

---

### Pressable / TouchableOpacity

Interactive elements (more flexible than Button):

```javascript
import { Pressable, TouchableOpacity } from 'react-native'

<Pressable onPress={handlePress}>
  <Text>Tap me</Text>
</Pressable>

<TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
  <Text>Fade on press</Text>
</TouchableOpacity>
```

**Use cases**: Custom buttons, interactive cards, gesture handling

---

### Modal

Modal dialog presentation:

```javascript
import { Modal } from 'react-native';

<Modal visible={isVisible} animationType="slide">
  <View>
    <Text>Modal content</Text>
  </View>
</Modal>;
```

**Maps to**:

- iOS: Modal presentation
- Android: Dialog/AlertDialog

---

## Component Reference Table

| Component          | Purpose              | Performance | Platform Notes                          |
| ------------------ | -------------------- | ----------- | --------------------------------------- |
| `View`             | Container, layout    | Excellent   | Base component                          |
| `Text`             | Text content         | Excellent   | Required for all text                   |
| `Image`            | Images               | Good        | Use network images sparingly            |
| `ScrollView`       | Scrollable container | Good        | Avoid for large lists                   |
| `FlatList`         | Large lists          | Excellent   | Virtualization, prefer over ScrollView  |
| `TextInput`        | User input           | Good        | Keyboard management varies by platform  |
| `Button`           | Simple button        | Excellent   | Style limited, use Pressable for custom |
| `Pressable`        | Flexible touchable   | Excellent   | Modern, feature-rich                    |
| `TouchableOpacity` | Fading on press      | Excellent   | Alternative to Pressable                |
| `Modal`            | Dialog/modal         | Excellent   | Platform-specific animation             |

---

## Styling Components

React Native components use **inline styles** similar to React:

```javascript
import { View, Text, StyleSheet } from 'react-native'

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  text: {
    fontSize: 18,
    color: '#333'
  }
})

<View style={styles.container}>
  <Text style={styles.text}>Styled text</Text>
</View>
```

**Key Differences from Web CSS**:

- No cascading (styles don't inherit through component tree)
- No CSS Grid (Flexbox only)
- Property names are camelCase (`backgroundColor` not `background-color`)
- Color values as strings (`'#333'` or `'rgba(0,0,0,0.5)'`)

---

## Common Gotchas

**❌ Forgetting to wrap text**:

```javascript
<View>
  Hello  {/* ERROR: Text must be in <Text> component */}
</View>

<View>
  <Text>Hello</Text>  {/* CORRECT */}
</View>
```

**❌ Using ScrollView for large lists**:

```javascript
// SLOW: Renders all 1000 items immediately
<ScrollView>
  {items.map(item => <Item key={item.id} data={item} />)}
</ScrollView>

// FAST: Renders only visible items
<FlatList data={items} renderItem={...} />
```

**❌ Forgetting dimension constraints**:

```javascript
<Image source={{ uri: '...' }} />  {/* ERROR: Need width/height */}

<Image
  source={{ uri: '...' }}
  style={{ width: 200, height: 200 }}
/>  {/* CORRECT */}
```

---

## Next Steps

- Master [Styling](../styling/basics.md) for professional component appearance
- Explore [Navigation Fundamentals](../navigation/basics.md) to structure your app

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react-native.components-and-apis/basics.md)
