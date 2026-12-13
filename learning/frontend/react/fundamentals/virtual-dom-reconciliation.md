[⬅️ Back to Frontend Engineering](../../README.md)

# Virtual DOM & Reconciliation

Reconciliation is the process and algorithm React uses to efficiently update the browser DOM. By maintaining a lightweight, in-memory representation of the user interface—the **Virtual DOM**—React calculates layout differences and executes minimal target updates, avoiding expensive full-page browser mutations.

---

## Why It Matters

Directly mutating the browser DOM is computationally expensive. For every DOM mutation, the browser recalculates layout geometries and repaints pixels. If React rebuilt the entire DOM tree on every state update, complex interfaces would become unusable. The reconciliation algorithm identifies _only_ the structural changes needed, minimizing DOM operations and keeping applications performant at scale.

---

## The Virtual DOM Concept

### What Is the Virtual DOM?

The Virtual DOM is a tree of plain JavaScript objects that mirrors the actual browser DOM. When a component renders, it returns a tree of Virtual DOM nodes (created via `React.createElement` or JSX):

```javascript
// JSX
const element = <h1 className="title">Hello</h1>;

// Compiled to Virtual DOM object
const virtualNode = {
  type: 'h1',
  props: {
    className: 'title',
    children: 'Hello',
  },
};
```

These objects are cheap to allocate, compare, and discard in memory—orders of magnitude faster than mutating actual browser DOM nodes.

### Why Not Just Update the DOM Directly?

Directly mutating the DOM has cascading costs:

```javascript
// Naive approach: Update DOM directly (BAD)
document.getElementById('status').innerHTML = 'Loading...';
// Browser reflows layout → recalculates every element position
// Browser repaints screen → redraws all pixels

document.getElementById('count').innerHTML = count + 1;
// Another reflow → another repaint
// Cost: 2x layout recalculation + 2x screen paint
```

React bundles all changes into a single batch:

```javascript
// React approach: Calculate all changes, apply once (GOOD)
// Virtual DOM: Calculate all updates (no DOM mutation)
// Reconciliation: Determine minimal changes needed
// Commit: Apply all changes at once
// Browser: Single reflow → single repaint
```

For large component trees, this reduces browser work by orders of magnitude.

---

## The Reconciliation Algorithm

### Theoretical Complexity

Comparing two arbitrary trees has worst-case complexity of $O(N^3)$:

- Given $N$ nodes in each tree
- Must consider each node against every other node
- Plus all possible tree restructurings
- Result: $1,000$ nodes = 1 billion comparisons

React achieves $O(N)$ linear complexity using **heuristic assumptions**:

### Heuristic 1: Type-Based Matching

If two elements have different types, they produce entirely different trees.

```javascript
// Render 1
<div><Card /></div>

// Render 2
<div><List /></div>

// Action: React completely tears down <Card>, builds <List> from scratch
// Reason: Different component types → different internals → safest to restart
```

Benefit: React doesn't attempt costly structural matching between unrelated component types.

### Heuristic 2: Key-Based Sibling Matching

Sibling elements can be matched across renders using stable `key` attributes.

```javascript
// Without keys (BAD)
<ul>
  {items.map((item, index) => (
    <li key={index}>{item.name}</li>  // ❌ Index as key
  ))}
</ul>

// With stable keys (GOOD)
<ul>
  {items.map((item) => (
    <li key={item.id}>{item.name}</li>  // ✅ Stable ID
  ))}
</ul>
```

---

## Diffing Behaviors

### Case 1: Different Element Types

When element types differ, React tears down the old tree entirely:

```javascript
// Render 1
<Alert severity="error" />

// Render 2
<Dialog severity="info" />

// Actions:
// 1. Unmount <Alert> component (call cleanup effects)
// 2. Remove Alert DOM nodes
// 3. Mount <Dialog> component (call setup effects)
// 4. Insert Dialog DOM nodes
```

### Case 2: Same Element Type, Different Props

When types match, React retains the DOM node and updates changed attributes:

```javascript
// Render 1
<div className="alert-active" role="alert">Warning</div>

// Render 2
<div className="alert-inactive" role="alert">Warning</div>

// Actions:
// 1. Keep the same DOM node
// 2. Update className: "alert-active" → "alert-inactive"
// 3. Leave role unchanged
```

### Case 3: Same Element Type, Same Props (Stable)

When both type and props are identical, React skips updates entirely:

```javascript
// Render 1
<button disabled>Submit</button>

// Render 2 (props unchanged)
<button disabled>Submit</button>

// Action: Skip render completely (memoization benefit)
```

---

## Keys: Enabling Correct List Updates

### Why Keys Matter

Without keys, React matches list items by **array position**:

```javascript
// Initial render
const items = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
];

// Renders as:
// <li key="0">Alice</li>  Position-based
// <li key="1">Bob</li>

// After deletion (remove Alice)
const items = [{ id: 2, name: 'Bob' }];

// React matches by position:
// Position 0: had 'Alice', now has 'Bob' → updates text to 'Bob'
// Position 1: existed, now gone → removes node
// Result: Correct data, but input focus / component state lost!
```

With stable keys, React matches by **identity**:

```javascript
// Initial render
const items = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
];

// Renders as:
// <li key={1}>Alice</li>  ID-based
// <li key={2}>Bob</li>

// After deletion (remove Alice)
const items = [{ id: 2, name: 'Bob' }];

// React matches by identity:
// Key 1: existed, now gone → removes node correctly
// Key 2: moved from position 1 → position 0, text unchanged
// Result: Correct data AND component state preserved!
```

### Anti-Pattern: Index as Key

Never use array indices as keys for dynamic lists:

```javascript
// ❌ Anti-Pattern
{
  todos.map((todo, index) => (
    <TodoItem key={index} todo={todo} /> // Index changes on reorder!
  ));
}

// Problem scenario:
// Initial: [{id: 1, text: 'Buy milk'}, {id: 2, text: 'Pay bills'}]
// Renders: key=0 for id:1, key=1 for id:2
//
// After filter removes first item:
// [{id: 2, text: 'Pay bills'}]
// Renders: key=0 for id:2  ← Key changed!
//
// React thinks id:1 disappeared and id:2 moved to position 0
// If input was focused on id:2, focus is lost
// If id:2 had internal state, it's reset
```

Always use stable, unique identifiers:

```javascript
// ✅ Correct Pattern
{
  todos.map((todo) => (
    <TodoItem key={todo.id} todo={todo} /> // Stable ID
  ));
}
```

---

## Real-World Production Pattern: Preserving Component State

In a data entry form with auto-save, moving items between lists caused input validation states to shift to wrong fields. Using array index keys, React was incorrectly remapping validation state.

Solution:

```javascript
function FormItemsList({ items, onItemChange }) {
  return (
    <div>
      {items.map((item) => (
        // ✅ Use stable item UUID, not array index
        <FormField
          key={item.uuid}
          item={item}
          onChange={(newItem) => onItemChange(item.uuid, newItem)}
        />
      ))}
    </div>
  );
}
```

Result: Validation states now correctly follow items across reorders, with 100% accuracy in auto-save logic.

---

## Performance Implications

### Memoization & Reconciliation

When a parent re-renders, children are diffed even if props haven't changed. Use `React.memo` to skip reconciliation:

```javascript
// Without memoization: Child always re-renders
function Parent() {
  const [count, setCount] = useState(0);
  return <ExpensiveChild data={data} />;
}

// With memoization: Child only re-renders if `data` changes
const MemoizedChild = React.memo(ExpensiveChild);

function Parent() {
  const [count, setCount] = useState(0);
  return <MemoizedChild data={data} />;
}
```

---

## Related Reading

- [React Fundamentals](../basics.md)
- [Core Rendering Mechanics](./basics.md)
- [Performance Optimization](../performance/basics.md)
- [Advanced Rendering Patterns](./rendering-lifecycle.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react/fundamentals.virtual-dom-reconciliation.md)
