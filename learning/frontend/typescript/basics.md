[⬅️ Back to Frontend Engineering](../README.md)

# TypeScript Essentials: Type System Foundations

TypeScript adds static type checking to JavaScript, catching errors before runtime. Types are stripped during compilation—TypeScript is a development tool, not a runtime.

---

## Why It Matters

Dynamic typing in JavaScript allows runtime errors to reach production. A missing property access, incorrect function parameters, or mismatched API response shapes cause application crashes. TypeScript prevents these at edit time, provides IDE autocompletion, and enables safe refactoring.

---

## Compilation & Type Erasure

TypeScript compilation process:

1. **Parse** source files
2. **Type-check** against type rules
3. **Emit** plain JavaScript (all type info stripped)
4. **Output** runs in browser/Node without TypeScript

**Critical**: TypeScript types don't exist at runtime. You cannot use types for runtime validation.

```typescript
// TypeScript source
interface User {
  id: number;
  name: string;
}

function greet(user: User) {
  console.log(`Hello ${user.name}`);
}

// Compiled JavaScript (types erased)
function greet(user) {
  console.log(`Hello ${user.name}`);
}

// At runtime, greet({}) doesn't error (no type checking)
// Use validation library (Zod, AJV) for runtime validation
```

---

## Structural vs. Nominal Typing

TypeScript uses **structural typing**: compatibility is determined by shape, not name.

```typescript
interface Point {
  x: number;
  y: number;
}

class Coordinate {
  constructor(
    public x: number,
    public y: number,
  ) {}
}

function plot(p: Point) {}

plot(new Coordinate(10, 20)); // ✅ Works (structurally compatible)
// Even though Coordinate doesn't explicitly implement Point
```

Contrast with Java (nominal): requires explicit `implements` declarations.

---

## Type Inference

TypeScript infers types automatically from values and control flow:

```typescript
let x = 42; // Inferred: number
let y = 'hello'; // Inferred: string
let z = [1, 2, 3]; // Inferred: number[]

// Avoid redundant annotations:
// ❌ const age: number = 25;  (inference sufficient)
// ✅ const age = 25;          (let TS infer)

// Use annotations for clarity:
// ✅ function add(a: number, b: number): number { ... }
// ✅ const users: User[] = [];  (empty array needs type)
```

---

## Primitive Types

```typescript
let str: string = 'hello';
let num: number = 42;
let bool: boolean = true;
let undef: undefined = undefined;
let nil: null = null;
let sym: symbol = Symbol('id');
let big: bigint = 100n;

// Never: impossible type (unreachable code)
function throwError(): never {
  throw new Error();
}

// Unknown: type-safe "any" (must narrow before use)
function process(data: unknown) {
  if (typeof data === 'string') {
    console.log(data.toUpperCase()); // ✅ Narrowed to string
  }
}

// Any: unsafe (disables type checking, avoid!)
let anything: any = 'hello';
anything.nonexistentMethod(); // ✅ Allowed (but wrong at runtime)
```

---

## Arrays & Tuples

```typescript
let nums: number[] = [1, 2, 3];
let strs: Array<string> = ['a', 'b', 'c'];

// Tuple: fixed length, specific types at each position
let tuple: [string, number] = ['hello', 42];
let tuple2: [string, number, ...string[]] = ['hello', 42, 'extra', 'items'];

// Readonly variants
let roArray: readonly string[] = ['a', 'b'];
let roTuple: readonly [number, string] = [1, 'one'];
// roArray.push('c'); // ❌ Error
```

---

## Union & Intersection Types

**Union**: Value is one of several types

```typescript
type Status = 'pending' | 'success' | 'error';
type ID = string | number;

function processStatus(status: Status) {
  if (status === 'success') {
    // Type narrowed to literal 'success'
  }
}
```

**Intersection**: Value satisfies all types

```typescript
interface Dog {
  bark(): void;
}

interface Cat {
  meow(): void;
}

type Pet = Dog & Cat;
const pet: Pet = {
  bark() {
    console.log('Woof');
  },
  meow() {
    console.log('Meow');
  },
};
```

---

## Type Guards & Narrowing

Control flow narrows types automatically:

```typescript
function process(value: string | number) {
  if (typeof value === 'string') {
    console.log(value.toUpperCase()); // ✅ Narrowed to string
  } else {
    console.log(value.toFixed(2)); // ✅ Narrowed to number
  }
}

// Custom type guard function
function isUser(obj: unknown): obj is User {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'name' in obj &&
    typeof (obj as any).id === 'number' &&
    typeof (obj as any).name === 'string'
  );
}

function greetUser(data: unknown) {
  if (isUser(data)) {
    console.log(`Hello ${data.name}`); // ✅ Type-safe
  }
}
```

---

## Compiler Configuration (tsconfig.json)

Always enable strict mode:

```json
{
  "compilerOptions": {
    "strict": true, // Enable all strict checks
    "noImplicitAny": true, // Error on implicit any
    "strictNullChecks": true, // null/undefined separate from other types
    "strictFunctionTypes": true, // Strict function parameter checking
    "useUnknownInCatchVariables": true, // catch variables as unknown
    "skipLibCheck": true, // Skip type checking of declaration files
    "resolveJsonModule": true, // Import JSON files
    "moduleResolution": "bundler" // Modern module resolution
  }
}
```

---

## Common Mistakes

```typescript
// ❌ Using any (defeats type safety)
function process(data: any) {
  return data.nonexistent.method(); // No error until runtime!
}

// ✅ Use unknown (requires narrowing)
function process(data: unknown) {
  if (typeof data === 'object' && data !== null) {
    // Safe narrowing
  }
}

// ❌ Type pollution in React
function MyComponent(props: any) {}

// ✅ Explicit props type
interface MyProps {
  title: string;
  onClick: () => void;
}
function MyComponent(props: MyProps) {}
```

---

## Best Practices

- ✅ Enable strict mode in tsconfig
- ✅ Use inference when possible (less verbosity)
- ✅ Annotate function signatures (input/output contracts)
- ✅ Use discriminated unions for state
- ✅ Use type guards for runtime validation
- ✅ Avoid `any` (use `unknown` instead)
- ❌ Don't annotate obvious types
- ❌ Don't rely on types for runtime validation
- ❌ Don't use type assertions (`as`) to suppress errors

---

## Real-World Production Bug

**Problem**: Payment API changed response status from `'success' | 'failed'` to `'success' | 'failed' | 'pending'`. TypeScript types erased at compile time, so runtime code accepted new state silently, breaking UI logic.

**Solution**: Runtime validation with Zod:

```typescript
import { z } from 'zod';

const PaymentSchema = z.object({
  status: z.enum(['success', 'failed', 'pending']),
  amount: z.number(),
});

type Payment = z.infer<typeof PaymentSchema>;

async function processPayment(response: unknown) {
  const payment = PaymentSchema.parse(response); // Validates at runtime!
  // Now safe to use payment.status (TS error if 'pending' not handled)
}
```

---

## Related Reading

- [Advanced Types](./advanced-types.md)
- [Generics](./generics.md)
- [Utility Types](./utility-types.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.typescript.basics.md)
