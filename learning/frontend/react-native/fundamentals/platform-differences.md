[⬅️ Back to React Native](../../README.md)

# Platform Differences & Considerations

React Native's "Learn once, write anywhere" philosophy doesn't mean "Write once, run everywhere." iOS and Android have distinct design patterns, capabilities, and behaviors. Building excellent cross-platform apps requires understanding these differences.

---

## Why It Matters

Ignoring platform differences leads to:

- **Poor UX**: Apps that feel awkward or violate platform conventions
- **Unexpected bugs**: Features working perfectly on iOS but failing on Android
- **Performance issues**: Platform-specific limitations not accounted for
- **Rejected app store submissions**: Apps violating platform guidelines

Understanding and respecting platform differences is what separates amateur cross-platform apps from professional ones.

---

## Design Patterns

### iOS: Hierarchical Navigation

iOS favors **stack-based navigation** with clear hierarchy:

```
┌────────────────────┐
│   Home Screen      │◄─── Root
│  [Go to Details]   │
└────────────────────┘
         │ Tap "Go to Details"
         ↓
┌────────────────────┐
│  Details Screen    │
│  [< Back]          │◄─── Pushed onto stack
│  [Show Options]    │
└────────────────────┘
         │ Tap "Show Options"
         ↓
┌────────────────────┐
│  Options Modal     │
│  [Cancel] [Save]   │◄─── Modal presentation
└────────────────────┘
```

**iOS Conventions**:

- Back button at top-left (auto-generated)
- Swipe gesture to go back (supported by default)
- Modal sheets slide up from bottom
- Safe area accounting (notches, Dynamic Island)

### Android: Drawer & Tab Navigation

Android favors **drawer menus and bottom tab navigation**:

```
┌────────────────────┐
│☰ Home Screen       │◄─── Hamburger menu
│  [Go to Details]   │     (drawer icon)
└────────────────────┘
         │ Tap "Go to Details"
         ↓
┌────────────────────┐
│← Details Screen    │◄─── Back button at top-left
│  [Show Options]    │     (hardware back also works)
└────────────────────┘
         │ Tap "Show Options"
         ↓
┌────────────────────┐
│← Options Screen    │◄─── Full-screen navigation
│  Content here      │     (no modal)
└────────────────────┘

[Tab 1] [Tab 2] [Tab 3]◄─── Bottom tab bar
```

**Android Conventions**:

- Menu drawer (hamburger icon) or bottom tab navigation
- Hardware back button navigates back
- Full-screen modal behavior (sheets less common)
- System gesture areas (bottom navigation)

---

## Component Differences

| Feature             | iOS                                         | Android                              | Notes                                 |
| ------------------- | ------------------------------------------- | ------------------------------------ | ------------------------------------- |
| **Back Button**     | Swipe gesture + visual back button          | Hardware back button + visual button | Use `BackHandler` for custom behavior |
| **Status Bar**      | SafeArea accounting (notch, Dynamic Island) | Native status bar, gesture nav       | Use `useSafeAreaInsets()` hook        |
| **Modals**          | Sheet-style modals (swipe to close)         | Full-screen dialogs                  | Animate differently per platform      |
| **Text Input**      | iOS keyboard appearance predictable         | Android shows/hides keyboard         | Use `Keyboard.dismiss()` to control   |
| **Scroll Behavior** | Momentum scrolling (bouncy)                 | Snap to position (less bouncy)       | Configure `decelerationRate`          |
| **Shadows**         | `shadowColor`, `shadowOpacity` etc.         | `elevation` property only            | Use `Platform.select()`               |
| **Fonts**           | System fonts (SF Pro)                       | Roboto, Material Design fonts        | Load custom fonts carefully           |

---

## Detecting Platform

Use `Platform` module to conditionally render or style:

```javascript
import { Platform, View, StyleSheet } from 'react-native';

// Conditional rendering
{
  Platform.OS === 'ios' && <SafeAreaView>{content}</SafeAreaView>;
}

// Platform-specific styles
const styles = StyleSheet.create({
  container: {
    paddingTop: Platform.OS === 'ios' ? 20 : 10,
    backgroundColor: Platform.select({
      ios: '#f5f5f5',
      android: '#fafafa',
      default: '#fff',
    }),
  },
});

// Platform-specific components
const NavigationComponent = Platform.select({
  ios: () => StackNavigator,
  android: () => DrawerNavigator,
  default: () => StackNavigator,
})();
```

---

## Performance Considerations

### iOS Specifics

- **Memory**: Typically more generous (larger device RAM)
- **Battery**: Optimization less critical than Android
- **Background Execution**: Strict (backgrounding limited to specific tasks)
- **Animation Performance**: Smooth 60 FPS on modern devices
- **Jank**: Visible when frame rate drops below 59 FPS

### Android Specifics

- **Memory**: Highly variable (devices from 2GB to 12GB RAM)
- **Battery**: Power consumption monitored closely
- **Background Execution**: Limited by Doze, App Standby
- **Animation Performance**: Frame rate varies by device (60, 90, 120 FPS)
- **Jank**: Frame drops more noticeable on lower-end devices

**Optimization Strategies**:

- Test on **low-end Android devices** (they reveal performance issues first)
- Use `FlatList` for large lists (platform-optimized virtualization)
- Profile using native tools: Instruments (iOS), Android Profiler
- Avoid expensive operations in render cycles

---

## Safe Area & Screen Dimensions

Different platforms have different usable screen areas:

```javascript
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function MyComponent() {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        paddingTop: insets.top, // Accounts for notch, Dynamic Island
        paddingBottom: insets.bottom, // Accounts for home indicator
      }}
    >
      Content here
    </View>
  );
}
```

**Safe Area Needs**:

- **iOS**: Notches (iPhone X+), Dynamic Island, home indicator
- **Android**: Gesture navigation bars, cutouts, foldable devices

---

## Keyboard Handling

Keyboard behavior differs significantly:

```javascript
import { Keyboard, View } from 'react-native';

function MyForm() {
  const handleDismiss = () => {
    Keyboard.dismiss();
  };

  return (
    <View>
      {/* iOS: Keyboard slides up over content
         Android: Keyboard pushes content up (resize) */}
      <TextInput />
      <Button onPress={handleDismiss} title="Dismiss" />
    </View>
  );
}
```

**Configuration**:

- **iOS**: Set `behavior` prop on `KeyboardAvoidingView`
- **Android**: Controlled via `AndroidManifest.xml` → `windowSoftInputMode`

---

## Permission Model Differences

```javascript
// iOS: Request permission when needed
import { request, PERMISSIONS } from 'react-native-permissions';

await request(PERMISSIONS.IOS.CAMERA);

// Android: Declare in manifest + request at runtime
// AndroidManifest.xml: <uses-permission android:name="android.permission.CAMERA" />
// Then use same permission request API
await request(PERMISSIONS.ANDROID.CAMERA);
```

---

## Best Practices for Cross-Platform Development

1. **Test early and often on both platforms**: Bugs can hide until production
2. **Respect platform conventions**: Users expect platform-native behavior
3. **Use `Platform.select()` judiciously**: Only for genuine platform differences
4. **Profile on low-end Android devices**: They reveal performance bottlenecks first
5. **Account for Safe Areas**: Always use safe area insets for edge devices
6. **Test keyboard interactions**: Different on each platform
7. **Use platform-specific navigation patterns**: React Navigation handles this well
8. **Monitor native platform changes**: iOS and Android evolve; stay updated

---

## Next Steps

- Master [Navigation Patterns](../navigation/basics.md) for platform conventions
- Optimize [Performance](../performance/basics.md) for different device capabilities
- Explore [Platform-Specific Development](../platform-specific/basics.md) for native integration

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react-native.fundamentals/platform-differences.md)
