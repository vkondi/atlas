[⬅️ Back to Frontend Engineering](../README.md)

# Advanced Types: Computed Type Systems

Advanced TypeScript patterns build self-documenting APIs by computing types dynamically. Discriminated unions, conditional types, and mapped types eliminate manual type duplication.

---

## Why It Matters

Large codebases suffer from type drift: type definitions fall out of sync with runtime values. Computed types (conditional, mapped) are single sources of truth, automatically adapting when base types change. This prevents silent bugs in state managers, API wrappers, and event emitters.

---

## Discriminated Unions (Tagged Unions)

A union with a shared literal property (discriminant) enables exhaustive type checking:

```typescript
interface Loading {
  status: 'loading';
}

interface Success {
  status: 'success';
  data: string[];
}

interface Error {
  status: 'error';
  message: string;
}

type RequestState = Loading | Success | Error;

function render(state: RequestState) {
  switch (state.status) {
    case 'loading':
      // ✅ state narrowed to Loading (no access to data/message)
      return <Spinner />;
    case 'success':
      // ✅ state narrowed to Success (data is accessible)
      return <List items={state.data} />;
    case 'error':
      // ✅ state narrowed to Error (message is accessible)
      return <Alert message={state.message} />;
    // ❌ Missing case? TypeScript error (exhaustiveness check)
  }
}
```

**Benefit**: TypeScript enforces handling all union variants. Add a new state? TypeScript highlights all places needing updates.

---

## Conditional Types

Conditional types enable compile-time type calculations:

```typescript
type IsString<T> = T extends string ? true : false;

type A = IsString<'hello'>; // true
type B = IsString<number>; // false
type C = IsString<string | 42>; // boolean (union distributes)
```

### Extracting Nested Types with `infer`

```typescript
type GetReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

type FuncReturn = GetReturnType<(x: number) => string>; // string
type NoReturn = GetReturnType<number>; // never

// Extract first array element type
type FirstElement<T> = T extends [infer First, ...any[]] ? First : never;

type First = FirstElement<[string, number]>; // string
```

---

## Mapped Types

Mapped types iterate over object keys to create new type shapes:

```typescript
// Make all properties readonly
type Readonly<T> = {
  readonly [K in keyof T]: T[K];
};

// Make all properties optional
type Partial<T> = {
  [K in keyof T]?: T[K];
};

// Create getter for each property
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

type User = { id: number; name: string };
type UserGetters = Getters<User>;
// Result: { getId: () => number; getName: () => string }
```

### Filtering Keys

```typescript
// Extract only method properties
type MethodsOnly<T> = {
  [K in keyof T as T[K] extends (...args: any[]) => any ? K : never]: T[K];
};

type Obj = {
  name: string;
  greet: () => void;
  age: number;
  walk: (distance: number) => void;
};

type Methods = MethodsOnly<Obj>;
// Result: { greet: () => void; walk: (distance: number) => void }
```

---

## Template Literal Types

Build string types from other types:

```typescript
type Event = 'click' | 'focus' | 'blur';
type Handler = `on${Capitalize<Event>}`;
// Result: 'onClick' | 'onFocus' | 'onBlur'

// API endpoint builder
type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';
type Endpoint = '/users' | '/posts' | '/comments';
type ApiRoute = `${Method} ${Endpoint}`;
// Result: 'GET /users' | 'GET /posts' | ... (8 total combinations)

// Database column getters
type Column = 'id' | 'email' | 'createdAt';
type QueryBuilder = {
  [K in Column as `get${Capitalize<K>}`]: () => string;
};
```

---

## Index Access Types

Access property types by key:

```typescript
type User = {
  id: number;
  name: string;
  email: string;
};

type UserID = User['id']; // number
type UserEmail = User['email']; // string
type AllProperties = User[keyof User]; // number | string

// API response
type ApiResponse = {
  users: { id: number; name: string }[];
  posts: { id: number; title: string }[];
};

type UsersArray = ApiResponse['users']; // { id: number; name: string }[]
type User = ApiResponse['users'][number]; // { id: number; name: string }
```

---

## Utility Types (TypeScript Built-ins)

```typescript
type User = { id: number; name: string; email: string };

// Record: Create object with specific keys
type Roles = Record<'admin' | 'user' | 'guest', boolean>;
// Result: { admin: boolean; user: boolean; guest: boolean }

// Pick: Extract subset of properties
type UserPreview = Pick<User, 'id' | 'name'>;
// Result: { id: number; name: string }

// Omit: Exclude properties
type UserWithoutEmail = Omit<User, 'email'>;
// Result: { id: number; name: string }

// Required: Remove all optional modifiers
type StrictUser = Required<Partial<User>>;

// Readonly: Make all properties readonly
type LockedUser = Readonly<User>;

// ReturnType: Extract function return type
type ApiCall = () => Promise<User>;
type ApiResult = ReturnType<ApiCall>; // Promise<User>
```

---

## Real-World Example: API Response Handler

```typescript
// Define shape of success and error responses
interface ApiSuccess<T> {
  status: 'success';
  data: T;
}

interface ApiError {
  status: 'error';
  message: string;
  code: number;
}

type ApiResponse<T> = ApiSuccess<T> | ApiError;

// Extract the data type from successful response
type ExtractData<T> = T extends ApiSuccess<infer D> ? D : never;

type UserResponse = ApiResponse<{ id: number; name: string }>;
type UserData = ExtractData<UserResponse>; // { id: number; name: string }

// Handler that works with any ApiResponse
function handleResponse<T extends any[]>(response: ApiResponse<T>) {
  if (response.status === 'success') {
    // Type-safe access to data
    return response.data;
  } else {
    throw new Error(`API Error: ${response.message} (${response.code})`);
  }
}
```

---

## Production Pattern: Exhaustiveness Checking

Ensure all union variants are handled:

```typescript
type Status = 'pending' | 'active' | 'inactive' | 'deleted';

// Without exhaustiveness check: easy to miss cases
function handleStatus(status: Status) {
  if (status === 'pending') {
  }
  if (status === 'active') {
  }
  // ❌ Forgot 'inactive' and 'deleted'!
}

// With exhaustiveness check
function handleStatus(status: Status): never {
  switch (status) {
    case 'pending':
      return;
    case 'active':
      return;
    case 'inactive':
      return;
    case 'deleted':
      return;
  }
  // If you forget a case, next line errors
  const _exhaustive: never = status; // ❌ Type error if case missing
}
```

---

## Best Practices

- ✅ Use discriminated unions for state variants
- ✅ Use `keyof` to prevent property name typos
- ✅ Use mapped types to keep types in sync with data shapes
- ✅ Use conditional types to compute dependent types
- ✅ Use exhaustiveness checks (the `never` trap)
- ❌ Don't overuse conditional types (can reduce readability)
- ❌ Don't manually duplicate type variants
- ❌ Don't forget to add new union cases to handlers

---

## Related Reading

- [TypeScript Basics](./basics.md)
- [Generics](./generics.md)
- [Utility Types](./utility-types.md)

---

Template literal types enable dynamic string checks by combining literal types with string formatting expressions:

```typescript
type Direction = 'top' | 'right' | 'bottom' | 'left';
type Padding = `padding-${Direction}`; // "padding-top" | "padding-right" | ...
```

---

## Real-World Production Learnings

In an administrative workspace dashboard, we built an API event coordinator class. It managed dozens of events, each emitting a unique data payload. Originally, developers cast emitted payloads using type assertions (`data as UserProfile`), which caused runtime bugs when payload properties changed without updating target components. We refactored the class using advanced mapped types linked to a single event interface:

```typescript
interface AppEvents {
  'user:login': { userId: string; timestamp: number };
  'chat:message': { text: string; sender: string };
}

class EventCoordinator {
  emit<E extends keyof AppEvents>(event: E, data: AppEvents[E]) {
    // ...
  }
}
```

This change ensured that calling `emit('user:login', ...)` automatically autocompleted and verified the exact payload shape, catching payload structure errors during compile-time.

---

## Related Reading

- [TypeScript Foundations](./basics.md)
- [Generics](./generics.md)
- [Utility Types](./utility-types.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.typescript.advanced-types.md)
