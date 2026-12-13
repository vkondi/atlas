[⬅️ Back to React Native](../../README.md)

# Platform-Specific Development

React Native enables code sharing through JavaScript, but iOS and Android are fundamentally different platforms. Some features are platform-unique, some require custom native code, and some need platform-specific implementations.

---

## Why It Matters

Ignoring platform-specific development needs leads to:

- **Features not working**: Platform APIs not exposed by React Native
- **Poor native integration**: App doesn't use platform-native patterns
- **Performance problems**: Generic solution slower than native
- **Rejected app store submissions**: Apps violating platform requirements
- **Maintenance burden**: Workarounds instead of proper native code

Building professional apps requires understanding and leveraging platform-specific capabilities.

---

## When to Write Custom Native Code

**Use React Native APIs**: Most common use cases (UI, navigation, storage)

**Use Custom Native Code when**:

1. Feature not exposed by React Native (platform-specific APIs)
2. Performance-critical code (better in native)
3. Integrating third-party native libraries (SDKs)
4. Platform conventions require native implementation
5. Existing native codebase to integrate

---

## Bridge Architecture for Native Modules

Custom native code communicates via the bridge:

```
Your React Native Code
       ↓
  Bridge (Serialization)
       ↓
  Native Module (Kotlin/Swift)
       ↓
  Platform APIs / Integrations
```

### Native Module Structure

**JavaScript Side**:

```javascript
import { NativeModules } from 'react-native';

const { MyNativeModule } = NativeModules;

// Call native code
MyNativeModule.fetchData()
  .then((result) => console.log(result))
  .catch((error) => console.error(error));
```

**Native Side** (Kotlin/Swift):

- Implements JavaScript-exposed methods
- Communicates back via promises or callbacks
- Must serialize/deserialize data for bridge

---

## iOS Development

Building iOS-specific features:

### Swift Integration

```swift
// MyNativeModule.swift
import React

@objc(MyNativeModule)
class MyNativeModule: NSObject {

  @objc(fetchData:withResolver:withRejecter:)
  func fetchData(
    _ options: NSDictionary,
    resolver: @escaping RCTPromiseResolveBlock,
    rejecter: @escaping RCTPromiseRejectBlock
  ) {
    // Perform native operation
    let result = ["data": "Hello from iOS"]
    resolver(result)
  }
}
```

### Common iOS Use Cases

| Feature                | Library              | Complexity |
| ---------------------- | -------------------- | ---------- |
| **Camera**             | Vision, AVFoundation | Medium     |
| **Location**           | CoreLocation         | Medium     |
| **Calendar**           | EventKit             | Low        |
| **Contacts**           | Contacts             | Low        |
| **Background Fetch**   | BackgroundTasks      | High       |
| **Push Notifications** | UserNotifications    | Medium     |
| **Health Data**        | HealthKit            | High       |
| **Biometric Auth**     | LocalAuthentication  | Medium     |

### Platform Considerations

- **Safe Area**: Account for notches (iPhone X+), Dynamic Island
- **Keyboard**: Different behavior than Android
- **Accessibility**: VoiceOver support
- **Background Execution**: Limited capabilities
- **Privacy**: Strict permission model

---

## Android Development

Building Android-specific features:

### Kotlin Integration

```kotlin
// MyNativeModule.kt
import com.facebook.react.bridge.*

class MyNativeModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

  override fun getName() = "MyNativeModule"

  @ReactMethod
  fun fetchData(options: ReadableMap, promise: Promise) {
    try {
      // Perform native operation
      val result = Arguments.createMap()
      result.putString("data", "Hello from Android")
      promise.resolve(result)
    } catch (e: Exception) {
      promise.reject("ERROR", e.message)
    }
  }
}
```

### Common Android Use Cases

| Feature                | Library                  | Complexity |
| ---------------------- | ------------------------ | ---------- |
| **Camera**             | CameraX                  | Medium     |
| **Location**           | Google Play Services     | Medium     |
| **Calendar**           | CalendarProvider         | Low        |
| **Contacts**           | ContactsProvider         | Low        |
| **Background Work**    | WorkManager              | High       |
| **Push Notifications** | Firebase Cloud Messaging | Medium     |
| **Biometric Auth**     | BiometricPrompt          | Medium     |
| **NFC**                | NFC Framework            | High       |

### Platform Considerations

- **Gesture Navigation**: Back button, navigation bars
- **Screen Sizes**: Wide range of devices (phones, tablets, foldables)
- **Keyboard**: Usually pushes content up (resizing)
- **Accessibility**: TalkBack support
- **Background Execution**: Doze, App Standby limits
- **Permissions**: Runtime permissions required

---

## Writing Platform-Specific Code

### Method 1: Platform Module

```javascript
import { Platform } from 'react-native';

const getPlatformSpecificComponent = () => {
  if (Platform.OS === 'ios') {
    return require('./components/iOS/CustomPicker').default;
  } else {
    return require('./components/android/CustomPicker').default;
  }
};

export default getPlatformSpecificComponent();
```

### Method 2: File Extensions

```
components/
  Button.ios.js    (Used on iOS)
  Button.android.js (Used on Android)
  Button.js        (Fallback)

import Button from './Button'  // Automatically picks correct file
```

### Method 3: Platform.select()

```javascript
const styles = StyleSheet.create({
  container: {
    paddingTop: Platform.select({
      ios: 20,
      android: 10,
    }),
  },
});
```

---

## Cross-Platform Bridging

Coordinating code across platforms:

```javascript
// utils/platformUtils.js
import { Platform } from 'react-native';

export const getPlatformName = () => {
  return Platform.OS === 'ios' ? 'iOS' : 'Android';
};

export const getVersionCode = async () => {
  const { NativeModules } = require('react-native');
  if (Platform.OS === 'ios') {
    return await NativeModules.DeviceInfo.getIOSVersion();
  } else {
    return await NativeModules.DeviceInfo.getAndroidVersion();
  }
};
```

---

## Common Native Library Integration

Integrating pre-built native libraries:

```bash
# Install library
npm install react-native-maps

# Link native code (usually automatic in modern RN)
npx react-native link react-native-maps

# For iOS, may need to run pod install
cd ios && pod install && cd ..

# For Android, usually auto-linked
```

---

## Testing Platform-Specific Code

```javascript
// Use Platform.OS to skip tests
describe('MyNativeModule', () => {
  if (Platform.OS !== 'ios') {
    it.skip('iOS specific behavior', () => {
      // Test skipped on Android
    });
  }

  it('cross-platform behavior', () => {
    // Runs on all platforms
  });
});
```

---

## Best Practices for Platform-Specific Code

1. **Minimize platform-specific code**: Share as much as possible
2. **Abstract platform differences**: Create platform-agnostic interfaces
3. **Document platform gaps**: Note features only on one platform
4. **Test on both platforms**: Don't assume Android works like iOS
5. **Follow platform conventions**: Users expect platform-native behavior
6. **Use libraries first**: Check if library solves problem before native code
7. **Code review platform code**: Native code is easy to get wrong

---

## Development Environment Setup

### iOS Setup

```bash
# macOS only requirement
# 1. Install Xcode from App Store
# 2. Install command line tools
xcode-select --install

# 3. Install Ruby (for Pods)
brew install ruby

# 4. Install CocoaPods
sudo gem install cocoapods

# 5. Navigate to ios folder and install pods
cd ios && pod install && cd ..
```

### Android Setup

```bash
# 1. Install Android Studio
# 2. Set ANDROID_SDK_ROOT environment variable
export ANDROID_SDK_ROOT=$HOME/Library/Android/sdk

# 3. Accept licenses
sdkmanager --licenses

# 4. Start Android Emulator or connect physical device
emulator -avd Pixel_6_API_30
```

---

## Next Steps

- Explore [Component Development](../components-and-apis/basics.md) patterns
- Master [Performance Considerations](../performance/basics.md) across platforms

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react-native.platform-specific/basics.md)
