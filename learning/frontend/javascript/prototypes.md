[⬅️ Back to Frontend Engineering](../README.md)

# Prototypal Inheritance: Delegation & Class Patterns

Prototypal inheritance allows objects to delegate property lookups to other objects. Unlike class-based languages that copy blueprints, JavaScript links objects directly to prototype objects, enabling memory-efficient shared methods.

---

## Why It Matters

Memory efficiency depends on prototype design. Creating methods on each instance instead of the prototype wastes gigabytes in large-scale applications. Understanding prototype chains is essential for debugging property lookups and implementing proper inheritance patterns.

---

## The Prototype Chain

Every JavaScript object has an internal `[[Prototype]]` link pointing to another object (or null):

```javascript
const parent = { greet: () => 'Hello' };
const child = Object.create(parent);

console.log(child.greet()); // 'Hello' (delegated to parent)
console.log(child.hasOwnProperty('greet')); // false (not own property)
console.log(parent.hasOwnProperty('greet')); // true
```

**Property Lookup Process**:

```
child.greet() ?
  ↓
1. Check child's own properties → NOT FOUND
  ↓
2. Check [[Prototype]] (parent object) → FOUND 'greet'
  ↓
3. Execute greet() from parent
```

---

## Object.prototype Chain

All objects delegate to `Object.prototype` at the chain's end:

```javascript
const obj = {};

// obj → Object.prototype → null
console.log(Object.getPrototypeOf(obj) === Object.prototype); // true
console.log(obj.toString); // Inherited from Object.prototype

// Custom object in chain
const parent = { name: 'Parent' };
const child = Object.create(parent);

// child → parent → Object.prototype → null
console.log(Object.getPrototypeOf(child) === parent); // true
console.log(Object.getPrototypeOf(parent) === Object.prototype); // true
```

---

## ES6 Classes: Modern Inheritance

Classes are syntactic sugar over prototypes:

```javascript
// ES6 Class
class Animal {
  constructor(name) {
    this.name = name;
  }

  speak() {
    return `${this.name} makes a sound`;
  }
}

const dog = new Animal('Dog');
console.log(dog.speak()); // 'Dog makes a sound'

// Under the hood:
// dog → Animal.prototype → Object.prototype → null
// Animal.prototype contains: { speak() { ... }, constructor: Animal }
```

### Class Inheritance with `extends` & `super`

```javascript
class Animal {
  constructor(name) {
    this.name = name;
  }

  speak() {
    return `${this.name} makes a sound`;
  }
}

class Dog extends Animal {
  constructor(name, breed) {
    super(name); // Call parent constructor
    this.breed = breed;
  }

  speak() {
    return super.speak() + ' (Woof!)';
  }
}

const dog = new Dog('Buddy', 'Labrador');
console.log(dog.speak()); // 'Buddy makes a sound (Woof!)'

// Prototype chain:
// dog → Dog.prototype → Animal.prototype → Object.prototype → null
```

---

## Instance Methods vs. Prototype Methods

### Anti-Pattern: Instance Methods (Memory Waste)

```javascript
// ❌ Every instance gets its own copy of speak()
class Dog {
  constructor(name) {
    this.name = name;
    this.speak = function () {
      // Instance property!
      return `${this.name} barks`;
    };
  }
}

const dog1 = new Dog('Buddy');
const dog2 = new Dog('Max');

console.log(dog1.speak === dog2.speak); // false (different functions)
// 1000 dogs = 1000 copies of speak() in memory!
```

### Correct: Prototype Methods (Memory Efficient)

```javascript
// ✅ All instances share single speak() method
class Dog {
  constructor(name) {
    this.name = name;
  }

  speak() {
    // Prototype method
    return `${this.name} barks`;
  }
}

const dog1 = new Dog('Buddy');
const dog2 = new Dog('Max');

console.log(dog1.speak === dog2.speak); // true (same method)
// 1000 dogs = 1 method in memory!
```

---

## Property Shadowing

Instance properties shadow (hide) prototype properties:

```javascript
class Counter {
  value = 0; // Instance property (ES2022)

  increment() {
    this.value++;
  }
}

Counter.prototype.value = 100; // Prototype property

const c = new Counter();
console.log(c.value); // 0 (instance property shadows prototype)
c.increment();
console.log(c.value); // 1
console.log(Counter.prototype.value); // 100 (unchanged)
```

---

## Object.create for Prototype Delegation

```javascript
// Manual prototype delegation (pre-ES6 pattern)
const animalProto = {
  speak() {
    return `${this.name} speaks`;
  },
};

const dog = Object.create(animalProto);
dog.name = 'Buddy';
dog.speak(); // 'Buddy speaks'

// Equivalent to class inheritance but more explicit about delegation
```

---

## Production Bug: Shared Mutable Prototype

```javascript
// ❌ DANGEROUS: Shared mutable default value
class User {
  constructor(name) {
    this.name = name;
  }
}

User.prototype.friends = []; // Shared between all instances!

const alice = new User('Alice');
const bob = new User('Bob');

alice.friends.push('Charlie');
console.log(bob.friends); // ['Charlie'] ❌ WRONG!
// All instances share the same array!

// ✅ Correct: Each instance gets its own array
class User {
  constructor(name) {
    this.name = name;
    this.friends = []; // Instance property
  }
}

const alice = new User('Alice');
const bob = new User('Bob');

alice.friends.push('Charlie');
console.log(bob.friends); // [] ✅ CORRECT
```

---

## Best Practices

- ✅ Define methods on prototypes, not instances
- ✅ Use `extends` and `super` for inheritance chains
- ✅ Define instance state in constructors
- ✅ Use `Object.create()` for explicit delegation
- ✅ Avoid mutable default values on prototypes
- ❌ Don't attach large objects to Function.prototype
- ❌ Don't manually modify `[[Prototype]]` after creation
- ❌ Don't confuse instance properties with prototype properties

---

## Related Reading

- [Closures & Scope](./closures.md)
- [JavaScript Basics](./basics.md)
- [TypeScript Classes & Types](../typescript/basics.md)

---

};

````

---

## Memory Optimization: Constructors vs. Prototypes

A common architectural mistake is declaring methods inside constructors instead of on the prototype:

```javascript
// Anti-Pattern: Duplicates function object in memory for EVERY instance
function User(name) {
  this.name = name;
  this.speak = () => console.log(this.name);
}

// Best Practice: Shares a single speak function reference across all instances
function User(name) {
  this.name = name;
}
User.prototype.speak = function () {
  console.log(this.name);
};
````

If you instantiate 10,000 users using the anti-pattern, the heap contains 10,000 duplicate function objects. Using prototype declarations stores the method exactly once in memory.

---

## Real-World Production Learnings

In an interactive chart rendering library displaying over 15,000 coordinate markers, the browser froze due to heap exhaustion. Memory profiling revealed that each marker instance was constructed using a class pattern where all event handlers were assigned inside the constructor context. This allocated thousands of individual closures in memory. Refactoring the markers to use standard prototype class methods reduced the instance footprint from 350MB down to 42MB, completely resolving the browser lag.

---

## Related Reading

- [JavaScript Basics](./basics.md)
- [Advanced Types (TypeScript)](../typescript/basics.md)
- [Unit Testing Mocking Strategies](../../testing/unit-testing/mocking-strategies.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.javascript.prototypes.md)
