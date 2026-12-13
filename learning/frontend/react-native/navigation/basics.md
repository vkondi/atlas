[⬅️ Back to React Native](../../README.md)

# Navigation Fundamentals

Navigation is how users move through your app. React Native doesn't prescribe a navigation solution (unlike web with React Router), so you must choose a navigation library. React Navigation is the community standard and handles iOS/Android differences elegantly.

---

## Why It Matters

Poor navigation architecture leads to:

- **State loss**: Going back loses UI state
- **Deep link failures**: Can't share specific app screens
- **Platform inconsistencies**: Back button behaves differently on iOS/Android
- **Memory issues**: Previous screens never cleaned up
- **Bad UX**: Users confused about navigation flow

React Navigation abstracts platform differences and provides performant navigation with minimal boilerplate.

---

## Navigation Patterns

### Stack Navigation

Linear navigation where each screen pushes onto a stack:

```
Home → Details → Options (back goes: Options → Details → Home)
```

**Common use**: Main app flow with hierarchical screens

```javascript
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Details" component={DetailsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

### Tab Navigation

Bottom tabs for different sections:

```
┌─────────────────────┐
│   Home Content      │
│                     │
├─────────────────────┤
│ Home │ Search │ Me   │
```

**Common use**: Main sections (Home, Search, Profile)

```javascript
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

const Tab = createBottomTabNavigator();

function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="Home" component={HomeStack} />
        <Tab.Screen name="Search" component={SearchScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
```

### Drawer Navigation

Slide-out menu (common on Android):

```
☰ Menu
├─ Home
├─ Settings
└─ Help
```

```javascript
import { createDrawerNavigator } from '@react-navigation/drawer';

const Drawer = createDrawerNavigator();

function App() {
  return (
    <NavigationContainer>
      <Drawer.Navigator>
        <Drawer.Screen name="Home" component={HomeStack} />
        <Drawer.Screen name="Settings" component={SettingsScreen} />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}
```

### Modal Navigation

Full-screen modal presentation (platform-specific animation):

```javascript
function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Group>
        <Stack.Screen name="Home" component={HomeScreen} />
      </Stack.Group>

      <Stack.Group screenOptions={{ presentation: 'modal' }}>
        <Stack.Screen name="Signup" component={SignupScreen} />
      </Stack.Group>
    </Stack.Navigator>
  );
}
```

---

## Navigation Concepts

### Route Parameters

Pass data between screens:

```javascript
// Push to Details with parameters
navigation.navigate('Details', {
  userId: 123,
  userName: 'John',
});

// In Details screen, access parameters
function DetailsScreen({ route }) {
  const { userId, userName } = route.params;
  return <Text>{userName}</Text>;
}
```

### Deep Linking

Navigate directly to screen via URL:

```javascript
const linking = {
  prefixes: ['https://myapp.com', 'myapp://'],
  config: {
    screens: {
      Home: '',
      Details: 'details/:id',
      Signup: 'auth/signup',
    },
  },
};

function App() {
  return (
    <NavigationContainer linking={linking}>{/* ... */}</NavigationContainer>
  );
}

// Now can navigate via:
// https://myapp.com/details/123
// myapp://details/123
```

### Navigation Events

Listen for navigation lifecycle events:

```javascript
useEffect(() => {
  const unsubscribe = navigation.addListener('focus', () => {
    // Screen came into focus (e.g., returned from another screen)
    refreshData();
  });

  return unsubscribe;
}, [navigation]);
```

---

## Stack Navigation Best Practices

1. **Keep screens in Stack**: Each screen is an independent component
2. **Manage header carefully**: Customize for each screen
3. **Handle back navigation**: Respect platform conventions
4. **Use goBack() for navigation**: Returns to previous screen
5. **Clear stack when needed**: After logout, reset to initial screen

---

## Common Navigation Patterns

| Pattern                | Use Case                          | Example                            |
| ---------------------- | --------------------------------- | ---------------------------------- |
| **Auth Flow**          | Login → Home after authentication | Conditional navigator              |
| **Tab + Stack**        | Tabs with navigable screens       | Each tab is a Stack                |
| **Modal Overlay**      | Dialog/signup form                | Modal in Stack                     |
| **Deep Links**         | Share specific screens            | URL scheme handling                |
| **Conditional Routes** | Show different flows              | isLoggedIn ? HomeStack : AuthStack |

---

## Handling Platform Differences

React Navigation abstracts most platform differences:

```javascript
// iOS: Slide animation, swipe-to-go-back
// Android: Fade animation, hardware back button
// Both handled automatically by React Navigation

const Stack = createNativeStackNavigator()

<Stack.Navigator
  screenOptions={{
    // Platform-specific customization if needed
    headerShown: !Platform.isTV,
    animationEnabled: Platform.OS !== 'android'
  }}
>
  {/* ... */}
</Stack.Navigator>
```

---

## State Persistence

Save and restore navigation state:

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

function App() {
  const [initialState, setInitialState] = useState();

  useEffect(() => {
    // Restore navigation state from storage
    AsyncStorage.getItem('navigationState').then((state) => {
      setInitialState(state ? JSON.parse(state) : undefined);
    });
  }, []);

  if (initialState === undefined) return null;

  return (
    <NavigationContainer
      initialState={initialState}
      onStateChange={(state) => {
        // Save navigation state
        AsyncStorage.setItem('navigationState', JSON.stringify(state));
      }}
    >
      {/* ... */}
    </NavigationContainer>
  );
}
```

---

## Next Steps

- Master [Navigation patterns in depth](./basics.md)
- Explore [Platform-Specific Navigation](../platform-specific/basics.md)
- Learn [State Management](../state-management/basics.md) with navigation

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react-native.navigation/basics.md)
