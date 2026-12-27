[⬅️ Back to React Native](../../README.md)

# Testing Overview

Testing is critical for React Native apps: mobile platforms have diverse hardware, OS versions, and network conditions. Automated tests catch bugs before they reach production on thousands of devices.

---

## Why It Matters

Insufficient testing in React Native leads to:

- **Device-specific crashes**: Code works on your device but fails on user devices
- **Network failures**: App breaks in poor connectivity (common on mobile)
- **State inconsistencies**: UI out of sync with data on specific paths
- **Platform inconsistencies**: Feature working on iOS but broken on Android
- **Regressions**: New features break existing functionality

React Native's multi-platform nature makes testing **not optional**—it's mandatory for reliability.

---

## Testing Pyramid

```
       ╱╲
      ╱  ╲      E2E Tests (slow, high confidence)
     ╱────╲     • User flows
    ╱      ╲    • Critical paths
   ╱────────╲
  ╱          ╲   Component Tests (medium speed, medium confidence)
 ╱            ╲  • Rendering
╱──────────────╲ • User interactions
│                │
│  Unit Tests    │  Unit Tests (fast, low-level)
│  (fast,        │  • Functions
│  isolated)     │  • Utilities
└────────────────┘  • Logic
```

---

## Unit Testing

Test individual functions and utilities in isolation:

```javascript
// math-utils.test.js
import { add, multiply } from './math-utils';

describe('Math Utilities', () => {
  it('adds two numbers correctly', () => {
    expect(add(2, 3)).toBe(5);
  });

  it('multiplies two numbers correctly', () => {
    expect(multiply(4, 5)).toBe(20);
  });
});
```

**Tools**: Jest (included with React Native)

**Best practices**:

- Test one thing per test
- Use descriptive test names
- Use arrange-act-assert pattern
- Mock external dependencies

---

## Component Testing

Test React components: rendering and user interactions:

```javascript
// MyButton.test.js
import { render, fireEvent } from '@testing-library/react-native';
import MyButton from './MyButton';

describe('MyButton', () => {
  it('renders correctly', () => {
    const { getByText } = render(<MyButton title="Press me" />);
    expect(getByText('Press me')).toBeTruthy();
  });

  it('calls onPress callback when pressed', () => {
    const mockOnPress = jest.fn();
    const { getByText } = render(
      <MyButton title="Press me" onPress={mockOnPress} />,
    );

    fireEvent.press(getByText('Press me'));
    expect(mockOnPress).toHaveBeenCalled();
  });
});
```

**Tools**: React Native Testing Library (recommended)

**What to test**:

- Component renders correctly
- User interactions trigger callbacks
- Conditional rendering works
- Props affect appearance

---

## Integration Testing

Test multiple components working together:

```javascript
// UserFlow.test.js
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import App from './App';

describe('User Authentication Flow', () => {
  it('user can sign up and see dashboard', async () => {
    const { getByPlaceholderText, getByText } = render(<App />);

    // Type email
    const emailInput = getByPlaceholderText('Email');
    fireEvent.changeText(emailInput, 'user@example.com');

    // Type password
    const passwordInput = getByPlaceholderText('Password');
    fireEvent.changeText(passwordInput, 'secure123');

    // Press signup
    fireEvent.press(getByText('Sign Up'));

    // Wait for dashboard to appear
    await waitFor(() => {
      expect(getByText('Dashboard')).toBeTruthy();
    });
  });
});
```

**Scope**: Multiple components, partial user flows

**When to use**: Complex features, user journey validation

---

## End-to-End (E2E) Testing

Test complete user flows on actual devices/emulators:

```javascript
// signup.e2e.js (using Detox)
describe('Signup Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  it('should complete signup', async () => {
    await element(by.id('emailInput')).typeText('user@example.com');
    await element(by.id('passwordInput')).typeText('secure123');
    await element(by.id('signupButton')).multiTap();

    await expect(element(by.text('Welcome!'))).toBeVisible();
  });
});
```

**Tools**: Detox (React Native optimized), Appium, Maestro

**Use cases**:

- Critical user paths (signup, login, payment)
- Platform-specific features
- Real device behavior

**Trade-offs**:

- Slow to run (emulator/device required)
- Flaky (network, timing issues)
- Expensive (time, infrastructure)

---

## Mocking Strategies

### Mock Native Modules

```javascript
jest.mock('@react-native-community/netinfo', () => ({
  useNetInfo: () => ({
    isConnected: true,
    isInternetReachable: true,
  }),
}));
```

### Mock Async Storage

```javascript
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve('value')),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
}));
```

### Mock API Calls

```javascript
jest.mock('axios', () => ({
  get: jest.fn(() => Promise.resolve({ data: { id: 1, name: 'John' } })),
}));
```

---

## Testing Best Practices

| Practice                              | Benefit                   | Example                                      |
| ------------------------------------- | ------------------------- | -------------------------------------------- |
| **Test behavior, not implementation** | Tests survive refactoring | Query by text, not state                     |
| **Arrange-Act-Assert**                | Clear test structure      | Setup, action, verification                  |
| **One assertion per test**            | Easier debugging          | Each test checks one thing                   |
| **Meaningful test names**             | Self-documenting          | "it should show error when email is invalid" |
| **Mock external dependencies**        | Tests run offline, fast   | Mock API, storage, native modules            |
| **Clean up after tests**              | No side effects           | Unmount components, clear mocks              |

---

## Coverage & Goals

Aim for **reasonable coverage**, not 100%:

```bash
# Generate coverage report
npm test -- --coverage

# Target coverage percentages
# Lines:    80%+ (critical paths)
# Branches: 70%+ (edge cases)
# Functions: 80%+ (utility functions)
# Statements: 80%+
```

---

## Continuous Integration

Run tests automatically on every commit:

```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: npm test
      - run: npm run test:coverage
```

---

## Next Steps

- Explore [Navigation Testing](../navigation/basics.md) strategies
- Explore [Debugging Tools](../debugging/basics.md) for test failures

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react-native.testing/basics.md)
