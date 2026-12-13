[⬅️ Back to Frontend Engineering](../README.md)

# Utility Types: Type Transformations

Utility types are built-in TypeScript tools that transform existing types into new shapes. They prevent manual duplication and keep type definitions in sync.

---

## Why It Matters

Duplicating interfaces for similar shapes (create form vs. update form, API request vs. response) leads to type drift. Utility types derive specialized types from a single source of truth.

---

## Object Mutation Utilities

### Partial<T>

Makes all properties optional:

```typescript
interface User {
  id: number;
  name: string;
  email: string;
}

type UserUpdate = Partial<User>;
// { id?: number; name?: string; email?: string; }

const update: UserUpdate = { name: 'Alice' }; // ✅ Only updating name
```

### Required<T>

Removes all optional modifiers (makes everything mandatory):

```typescript
interface Config {
  host?: string;
  port?: number;
  timeout?: number;
}

type StrictConfig = Required<Config>;
// { host: string; port: number; timeout: number; }

const config: StrictConfig = { host: 'localhost', port: 3000, timeout: 5000 };
```

### Readonly<T>

Makes all properties read-only:

```typescript
interface Point {
  x: number;
  y: number;
}

type ImmutablePoint = Readonly<Point>;

const point: ImmutablePoint = { x: 10, y: 20 };
// point.x = 30; // ❌ Error: cannot assign to readonly property
```

---

## Property Selection Utilities

### Pick<T, K>

Extract specific properties from a type:

```typescript
type User = {
  id: number;
  name: string;
  email: string;
  password: string;
};

type UserPublicInfo = Pick<User, 'id' | 'name' | 'email'>;
// { id: number; name: string; email: string; }

const user: UserPublicInfo = {
  id: 1,
  name: 'Alice',
  email: 'alice@example.com',
};
```

### Omit<T, K>

Exclude specific properties from a type:

```typescript
type UserWithoutPassword = Omit<User, 'password'>;
// { id: number; name: string; email: string; }

type UserWithoutIdAndPassword = Omit<User, 'id' | 'password'>;
// { name: string; email: string; }
```

### Record<K, T>

Create an object with specific keys all having the same value type:

```typescript
type Status = 'pending' | 'active' | 'inactive';

type StatusMessages = Record<Status, string>;
// {
//   pending: string;
//   active: string;
//   inactive: string;
// }

const messages: StatusMessages = {
  pending: 'Processing...',
  active: 'Live',
  inactive: 'Archived',
};
```

---

## Function Type Utilities

### ReturnType<T>

Extract the return type of a function:

```typescript
function fetchUser(id: number) {
  return { id, name: 'Alice', email: 'alice@example.com' };
}

type UserResponse = ReturnType<typeof fetchUser>;
// { id: number; name: string; email: string; }

async function fetchUserAsync(id: number) {
  return { id, name: 'Bob' };
}

type UserAsyncResponse = ReturnType<typeof fetchUserAsync>;
// Promise<{ id: number; name: string; }>
```

### Parameters<T>

Extract parameter types as a tuple:

```typescript
function updateUser(id: number, name: string, email: string) {}

type UpdateArgs = Parameters<typeof updateUser>;
// [number, string, string]

function invokeUpdate(...args: UpdateArgs) {
  updateUser(...args);
}
```

### ConstructorParameters<T>

Extract constructor parameter types:

```typescript
class User {
  constructor(id: number, name: string) {}
}

type UserConstructorArgs = ConstructorParameters<typeof User>;
// [number, string]
```

### ThisParameterType<T>

Extract the `this` type of a function (rarely used):

```typescript
function greet(this: User) {
  console.log(this.name);
}

type UserContext = ThisParameterType<typeof greet>; // User
```

---

## Union & Value Utilities

### Exclude<T, U>

Remove types from a union:

```typescript
type Status = 'pending' | 'active' | 'inactive' | 'deleted';

type VisibleStatus = Exclude<Status, 'deleted'>;
// 'pending' | 'active' | 'inactive'
```

### Extract<T, U>

Keep only matching types from a union:

```typescript
type VisibleStatus = Extract<Status, 'active' | 'inactive'>;
// 'active' | 'inactive'
```

### NonNullable<T>

Remove `null` and `undefined`:

```typescript
type Value = string | null | undefined;

type SafeValue = NonNullable<Value>;
// string
```

### Awaited<T>

Extract type from a Promise (recursively unwraps nested Promises):

```typescript
type PromiseUser = Promise<{ id: number; name: string }>;
type User = Awaited<PromiseUser>;
// { id: number; name: string }

type NestedPromise = Promise<Promise<number>>;
type Unwrapped = Awaited<NestedPromise>;
// number
```

---

## Real-World Example: API Payloads

```typescript
// Source of truth for user entity
interface User {
  id: number;
  username: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

// Registration form: no id, password in plain text
type RegisterPayload = Omit<
  User,
  'id' | 'passwordHash' | 'createdAt' | 'updatedAt'
> & {
  password: string;
};

// Update profile: only optional fields except id
type UpdatePayload = Pick<User, 'id'> &
  Partial<Omit<User, 'id' | 'passwordHash' | 'createdAt' | 'updatedAt'>>;

// API response: no password fields
type UserResponse = Omit<User, 'passwordHash'>;

// All roles and their permissions
type Role = 'admin' | 'user' | 'guest';
type Permissions = Record<Role, string[]>;

const permissions: Permissions = {
  admin: ['read', 'write', 'delete'],
  user: ['read', 'write'],
  guest: ['read'],
};
```

---

## Composition Pattern: Reusable Type Recipes

```typescript
// Generic type recipes for common patterns
type Identifiable = { id: number };
type Timestamped = { createdAt: Date; updatedAt: Date };
type Authored = { authorId: number };

// Compose larger types from recipes
interface BlogPost extends Identifiable, Timestamped, Authored {
  title: string;
  content: string;
}

// Create response type (remove internals, use public fields)
type BlogPostResponse = Omit<BlogPost, 'authorId'>;

// Create input type (no id, timestamps, or author)
type CreateBlogPost = Omit<
  BlogPost,
  'id' | 'createdAt' | 'updatedAt' | 'authorId'
>;
```

---

## Common Pitfalls

```typescript
// ❌ Over-using utility types (reduces readability)
type VeryComplex = Partial<Readonly<Omit<Pick<User, 'id' | 'name'>, 'name'>>>;

// ✅ Break it down
type UserIdOnly = Pick<User, 'id'>;
type ReadOnlyUserId = Readonly<UserIdOnly>;

// ❌ Using Partial for required fields
type UserUpdate = Partial<User>;
// Problem: could be empty, losing required id

// ✅ Make id required, other fields optional
type UserUpdate = Pick<User, 'id'> & Partial<Omit<User, 'id'>>;
```

---

## Best Practices

- ✅ Use utility types to maintain DRY principle
- ✅ Compose types from base definitions
- ✅ Use `Pick<T, K>` and `Omit<T, K>` for field selection
- ✅ Use `Partial` and `Required` for conditional fields
- ✅ Use `Record<K, V>` for key-value maps
- ❌ Don't nest utility types excessively
- ❌ Don't manually duplicate types when utilities can generate them
- ❌ Don't use `any` as a shortcut when utilities can express intent

---

## Related Reading

- [TypeScript Basics](./basics.md)
- [Advanced Types](./advanced-types.md)
- [Generics](./generics.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.typescript.utility-types.md)
