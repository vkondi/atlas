[⬅️ Back to Frontend Engineering](../README.md)

# Generics: Reusable Type-Safe Components

Generics enable you to write reusable functions and types that work with any data type while maintaining type safety. They are the foundation of building composable, decoupled systems.

---

## Why It Matters

Without generics, you'd duplicate code for each type or resort to `any`, losing type safety. Generics allow functions and components to accept type parameters, automatically adapting to the caller's input while catching type errors.

---

## Basic Generics

### Generic Functions

```typescript
// Without generics: loses type information
function getFirstElement(arr: any[]): any {
  return arr[0];
}
const firstNum = getFirstElement([1, 2, 3]); // Type is 'any' (lost!)

// With generics: type-safe, preserves information
function getFirstElement<T>(arr: T[]): T {
  return arr[0];
}
const firstNum = getFirstElement([1, 2, 3]); // Type is 'number' ✅
const firstStr = getFirstElement(['a', 'b']); // Type is 'string' ✅
```

### Generic Types (Interfaces & Type Aliases)

```typescript
// Generic interface
interface Container<T> {
  value: T;
  get(): T;
  set(value: T): void;
}

const stringBox: Container<string> = {
  value: 'hello',
  get() {
    return this.value;
  },
  set(value) {
    this.value = value;
  },
};

// Generic type alias
type Response<T> = {
  status: number;
  data: T;
  error?: string;
};

type UserResponse = Response<{ id: number; name: string }>;
type PostsResponse = Response<{ id: number; title: string }[]>;
```

### Generic Classes

```typescript
class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}

const numStack = new Stack<number>();
numStack.push(10);
numStack.push(20);
console.log(numStack.pop()); // 20 (correctly typed as number | undefined)
```

---

## Constraints: Limiting Generic Types

Constraints restrict what types can be passed to a generic:

```typescript
// Without constraint: T could be anything
function logLength<T>(item: T) {
  // ❌ Error: T might not have .length
  console.log(item.length);
}

// With constraint: T must have a .length property
interface HasLength {
  length: number;
}

function logLength<T extends HasLength>(item: T) {
  console.log(item.length); // ✅ T guaranteed to have .length
}

logLength('hello'); // ✅ Works (string has .length)
logLength([1, 2, 3]); // ✅ Works (array has .length)
logLength(42); // ❌ Error (number has no .length)
```

### Constraining to Object Keys

```typescript
// Extract value from object by key (type-safe)
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { id: 1, name: 'Alice' };
const name = getProperty(user, 'name'); // ✅ 'name' is valid key
// const age = getProperty(user, 'age'); // ❌ 'age' is not a key on user
```

---

## Multiple Generic Parameters

```typescript
// Map function: transform array of T into array of U
function map<T, U>(items: T[], transform: (item: T) => U): U[] {
  return items.map(transform);
}

const numbers = [1, 2, 3];
const strings = map(numbers, (n) => n.toString());
// strings: string[] ✅

// Dictionary/Map type
type Pair<K, V> = {
  key: K;
  value: V;
};

type UserMap = Pair<number, { name: string }>;
// userMap: { key: number; value: { name: string } }
```

---

## Default Generic Parameters

```typescript
type Container<T = string> = {
  value: T;
};

type StringContainer = Container; // T defaults to string
type NumberContainer = Container<number>;
```

---

## Conditional Types with Generics

```typescript
// If T is a string, return true; otherwise return the type itself
type StringOrType<T> = T extends string ? true : T;

type A = StringOrType<'hello'>; // true
type B = StringOrType<number>; // number

// Extract type from Promise
type Unwrap<T> = T extends Promise<infer U> ? U : T;

type NumPromise = Unwrap<Promise<number>>; // number
type Str = Unwrap<string>; // string
```

---

## Real-World Example: Type-Safe API Client

```typescript
// Generic API request handler
interface ApiResponse<T> {
  status: number;
  data: T;
}

async function fetchData<T>(url: string): Promise<T> {
  const response = await fetch(url);
  const data: ApiResponse<T> = await response.json();
  return data.data;
}

// Define specific types
interface User {
  id: number;
  name: string;
  email: string;
}

interface Post {
  id: number;
  title: string;
  content: string;
}

// Usage: TypeScript infers return types
const user = await fetchData<User>('/api/users/1');
// user: User, can safely access user.id, user.name, etc.

const posts = await fetchData<Post[]>('/api/posts');
// posts: Post[], can safely iterate and access post.title
```

---

## Advanced: Generic Constraints & Defaults

```typescript
// Generic with constraint and default
function createArray<T = string>(length: number, fill: T): T[] {
  return new Array(length).fill(fill);
}

createArray(3, 'x'); // string[] = ['x', 'x', 'x']
createArray<number>(3, 5); // number[] = [5, 5, 5]

// Generic class with constraint
class Database<T extends { id: number }> {
  private items: T[] = [];

  add(item: T): void {
    this.items.push(item);
  }

  findById(id: number): T | undefined {
    return this.items.find((item) => item.id === id);
  }
}

type User = { id: number; name: string };
const userDb = new Database<User>();
userDb.add({ id: 1, name: 'Alice' }); // ✅
```

---

## Production Tips

```typescript
// ❌ Generic misuse: Too generic, loses readability
function process<T, U, V, W>(a: T, b: U, c: V): W {
  // What does this actually do?
  return undefined as any;
}

// ✅ Explicit constraints: Clear intent
function findById<T extends { id: number }>(
  items: T[],
  id: number,
): T | undefined {
  return items.find((item) => item.id === id);
}

// ✅ Document complex generics
/**
 * @template T - The type of items in the collection
 * @template R - The return type after transformation
 */
function transform<T, R>(items: T[], fn: (item: T) => R): R[] {
  return items.map(fn);
}
```

---

## Common Pitfalls

```typescript
// ❌ Over-generic: loses type information
function identity<T>(x: T): T {
  return x; // Fine for demonstration, but typically too generic
}

// ✅ Specific: clear intent
function getUserById<T extends User = User>(id: number): T {
  // Retrieves and returns a user (or subtype)
  return {} as T;
}

// ❌ Forgetting constraints leads to errors
function concat<T>(a: T[], b: T[]): T[] {
  // ❌ Error: T might not support + operator
  return [...a, ...b]; // Actually, spread works, but conceptually wrong
}

// ✅ Clear constraint
function concat<T>(a: T[], b: T[]): T[] {
  return [...a, ...b]; // ✅ Clear: concatenating arrays
}
```

---

## Best Practices

- ✅ Use generics to avoid code duplication and `any`
- ✅ Add constraints to limit generic types
- ✅ Name generic parameters meaningfully (`T`, `U` ok for simple cases; `TResponse`, `TPayload` for complex)
- ✅ Use default parameters for common cases
- ✅ Combine with conditional types for computed types
- ❌ Don't use generics if concrete types suffice
- ❌ Don't nest generics excessively (reduces readability)
- ❌ Don't forget to pass type arguments when needed

---

## Related Reading

- [Advanced Types](./advanced-types.md)
- [TypeScript Basics](./basics.md)
- [Utility Types](./utility-types.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.typescript.generics.md)
