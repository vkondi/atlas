[⬅️ Back to React Native](README.md)

# React Native Fundamentals

React Native is a cross-platform framework that enables developers to build native applications for iOS, Android, and other platforms using JavaScript and React principles. Instead of platform-specific languages like Swift or Kotlin, you write in JavaScript, and React Native translates that code into platform-native components and APIs.

The core principle is: **Learn once, write anywhere**. You leverage your React knowledge to build truly native applications without compromising user experience.

---

## Why It Matters

Building separate native applications for each platform (iOS, Android, Windows, macOS) historically required learning distinct technologies:

- **iOS**: Swift/Objective-C, UIKit/SwiftUI
- **Android**: Kotlin/Java, Android Framework
- **Desktop**: Platform-specific frameworks

This fragmentation created:

- **Code duplication**: Business logic implemented separately for each platform
- **Skill multiplicity**: Teams needed expertise across multiple languages and ecosystems
- **Maintenance burden**: Bug fixes and feature additions required coordinated efforts across codebases
- **Slower time-to-market**: Releasing cross-platform features took significantly longer

React Native reduces these friction points by allowing a single JavaScript codebase to target multiple platforms. Shared business logic, state management, and UI patterns accelerate development while native platform APIs ensure performance parity with platform-native apps.

---

## Core Concepts

### 1. The "Learn Once, Write Anywhere" Philosophy

React Native doesn't aim for "write once, run everywhere" (like web). Instead, it recognizes that **platforms have different UX patterns and capabilities**:

- An iOS app shouldn't replicate Android navigation patterns
- Touch behaviors differ between platforms
- Some native APIs are platform-specific

The philosophy means: Learn React principles once, then apply them across platforms while respecting platform conventions.

### 2. Native Components, Not DOM

Unlike React for web (which renders to the DOM), React Native renders to **native platform components**:

```
React Native Code (JavaScript)
         ↓
  Compiled to Native Calls
         ↓
  ┌──────────────┐    ┌──────────────┐
  │ iOS Native   │    │ Android Native
  │  Components  │    │  Components
  │ (UIView,     │    │ (android.view
  │  UIText)     │    │  .View, etc)
  └──────────────┘    └──────────────┘
         ↓                    ↓
  ┌──────────────────────────────────┐
  │   User Sees Native App UI        │
  │  (Performance ≈ Pure Swift/Kotlin)
  └──────────────────────────────────┘
```

This architecture means your app feels like a native app—because it is. No web view wrapper, no JavaScript UI rendering bridge. Performance and user experience match apps built in platform-native languages.

### 3. The React Native Bridge

React Native applications run JavaScript in a background thread while the UI renders natively. Communication between the JavaScript layer and native code happens via the **React Native Bridge**:

```
  ┌─────────────────┐
  │  JavaScript     │
  │  (Your Code)    │
  └────────┬────────┘
           │ Bridge
           ↓
  ┌─────────────────┐
  │  Native Code    │
  │  (Swift/Kotlin) │
  └────────┬────────┘
           ↓
  ┌─────────────────┐
  │  Device APIs    │
  │  Camera, GPS    │
  │  Contacts, etc  │
  └─────────────────┘
```

This separation allows:

- **Independent execution**: JavaScript doesn't block native UI rendering
- **Platform access**: Call native APIs for camera, geolocation, etc.
- **Custom native code**: Write Kotlin/Java or Swift modules when needed

### 4. Framework vs. Library

React Native is a **framework**, not just a library. It provides:

- **Components**: `View`, `Text`, `ScrollView`, `FlatList` (map to native components)
- **APIs**: Device APIs for camera, geolocation, storage, permissions
- **Navigation**: Ecosystem libraries like React Navigation
- **State management**: Works with Redux, Context API, Zustand, etc.
- **Development tooling**: Expo (recommended entry point), Metro bundler, debugging tools

The framework handles the complexity of:

- Platform abstraction (Android/iOS differences)
- Performance optimization (list virtualization, rendering)
- Native module bridging
- Hot reloading and fast refresh

### 5. Expo vs. Bare React Native

**Expo** (recommended for most projects):

- Managed service providing pre-built native code and development tools
- Quick setup with Expo Go or expo-dev-client
- 50+ pre-integrated modules (camera, notifications, storage, etc.)
- Abstracted native complexity

**Bare React Native**:

- More control, write custom native modules
- Required when Expo doesn't support your use case
- Higher setup complexity and maintenance burden

---

## Development Environment

### Prerequisites

- **Node.js** (v18+): JavaScript runtime
- **npm or Yarn**: Package manager
- **Platform-specific tools**:
  - **iOS**: Xcode (macOS only), iOS Simulator
  - **Android**: Android Studio, Android Emulator or physical device

### Getting Started (with Expo)

```bash
# Install Expo CLI
npm install -g expo-cli

# Create a new project
expo init MyApp

# Navigate and start development
cd MyApp
npm start
```

For more complex projects requiring native modules:

```bash
# Bare React Native setup
npx react-native init MyApp
npx react-native run-ios      # or run-android
```

---

## Application Structure

A typical React Native app structure mirrors web React apps:

```
MyApp/
├── app/                    # Application entry point (Expo Router or custom)
├── components/             # Reusable UI components
├── screens/               # Screen/page components
├── navigation/            # Navigation configuration
├── services/              # API calls, business logic
├── state/                 # State management (Redux, Context, etc.)
├── utils/                 # Helper functions
├── assets/                # Images, fonts, static files
├── package.json
└── app.json              # Expo/RN configuration
```

---

## Key Differences from Web React

| Aspect            | Web React                     | React Native                         |
| ----------------- | ----------------------------- | ------------------------------------ |
| **Rendering**     | HTML/CSS to DOM               | Native components to platform UI     |
| **Styling**       | CSS, inline styles, CSS-in-JS | StyleSheet API, inline styles        |
| **Navigation**    | URL routing (React Router)    | Native navigation (React Navigation) |
| **Layout**        | CSS Flexbox, Grid             | Flexbox only (no CSS Grid)           |
| **Text Input**    | `<input>` HTML element        | `<TextInput>` component              |
| **Scroll View**   | Native browser scrolling      | `<ScrollView>` explicit component    |
| **Performance**   | JavaScript UI rendering       | Native UI rendering                  |
| **Platform APIs** | Browser APIs (Fetch, Storage) | Native APIs (Camera, Contacts)       |

---

## Why React Native Matters in 2026

1. **Adoption at Scale**: Used by Meta, Microsoft (Outlook, Teams), Amazon, Discord, Tesla—proven in production
2. **Developer Productivity**: JavaScript developers can build native apps without learning Swift/Kotlin
3. **Cost Efficiency**: Shared codebase reduces development and maintenance costs
4. **Performance**: Modern React Native with Fabric renderer approaches native app performance
5. **Rich Ecosystem**: Thousands of open-source libraries and Native Modules

---

## Next Steps

- Explore [Core Concepts](./fundamentals/basics.md) to understand native bridges and platform differences
- Dive into [Built-in Components](./components-and-apis/basics.md) to learn available UI building blocks
- Master [Navigation](./navigation/basics.md) for multi-screen app architecture
- Understand [Platform-Specific Development](./platform-specific/basics.md) for native integration

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react-native/basics.md)
