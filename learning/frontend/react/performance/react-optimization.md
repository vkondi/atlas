[⬅️ Back to Frontend Engineering](../../README.md)

# Component Optimization Strategies

React's default behavior cascades state changes downward: when a component updates, all descendants re-render. In complex interfaces, this causes significant performance degradation. The key to optimization is **structural design**—preventing unnecessary renders through state placement and composition before resorting to memoization.

---

## Why It Matters

Memoization (React.memo, useMemo, useCallback) is the last line of defense, not the first. If you misplace state or over-render expensive components, no amount of memoization can save you. The proper sequence is:

1. **Isolate state** (put it where it's used)
2. **Compose components** (use children to skip subtrees)
3. **Memoize as needed** (only expensive components)
4. **Virtualize if necessary** (huge lists/grids)

---

## Strategy 1: State Colocation (Push State Down)

**Rule**: Keep state as close to where it's used as possible. Lifting state high in the tree triggers unnecessary re-renders of unrelated siblings.

### Anti-Pattern: State Too High

```javascript
// ❌ Every keystroke re-renders ExpensiveDataGrid!
function Dashboard() {
  const [filterText, setFilterText] = useState('');
  const [sortBy, setSortBy] = useState('date');

  return (
    <div>
      <SearchPanel
        filterText={filterText}
        onFilterChange={setFilterText}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />
      <ExpensiveDataGrid filter={filterText} sort={sortBy} />
      <Summary itemCount={1000} />
    </div>
  );
}
```

**Problem**: Every keystroke in the search box re-renders DataGrid and Summary, even though Summary doesn't use filterText.

### Solution: Extract to Separate Component

```javascript
// ✅ Optimal: State lives in SearchPanel
function Dashboard() {
  return (
    <div>
      <SearchPanel />
      <ExpensiveDataGrid />
      <Summary />
    </div>
  );
}

function SearchPanel() {
  const [filterText, setFilterText] = useState('');
  const [sortBy, setSortBy] = useState('date');

  return (
    <div>
      <input
        value={filterText}
        onChange={(e) => setFilterText(e.target.value)}
      />
      <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
        <option>Date</option>
        <option>Name</option>
      </select>
    </div>
  );
}
```

**Benefit**: Only SearchPanel re-renders on keystroke. DataGrid and Summary remain untouched.

---

## Strategy 2: Composition Isolation (The Children Prop)

When a parent holds state that updates frequently but also contains expensive children that don't depend on that state, extract the expensive children as `children` prop.

**Key principle**: React compares the `children` prop reference. If a component receives the same `children` reference as the previous render, it skips rendering that subtree.

### Anti-Pattern: State Triggers Child Render

```javascript
// ❌ Scroll state re-renders ExpensiveTree
function ScrollingPanel() {
  const [scrollY, setScrollY] = useState(0);

  return (
    <div
      style={{ overflow: 'scroll', height: '500px' }}
      onScroll={(e) => setScrollY(e.currentTarget.scrollTop)}
    >
      <div>Scroll offset: {scrollY}px</div>
      <ExpensiveTree /> {/* Mounted here, re-renders on scroll */}
    </div>
  );
}
```

Every scroll event updates `scrollY` state → entire ScrollingPanel re-renders → ExpensiveTree re-renders.

### Solution: Use Composition

```javascript
// ✅ Optimal: ExpensiveTree doesn't re-render
function ScrollingPanel({ children }) {
  const [scrollY, setScrollY] = useState(0);

  return (
    <div
      style={{ overflow: 'scroll', height: '500px' }}
      onScroll={(e) => setScrollY(e.currentTarget.scrollTop)}
    >
      <div>Scroll offset: {scrollY}px</div>
      {children} {/* Reuses same reference; skips render */}
    </div>
  );
}

// Usage
function App() {
  return (
    <ScrollingPanel>
      <ExpensiveTree />
    </ScrollingPanel>
  );
}
```

**Why it works**: The `<ExpensiveTree />` JSX is created by App and passed down as `children`. Every time App renders, it's the same reference → React skips rendering ScrollingPanel's children.

---

## Strategy 3: Conditional Rendering (Unmount Hidden Components)

Don't just hide expensive components with `display: none`. Unmount them completely to remove them from the React component tree.

### Anti-Pattern: Hidden but Still Mounted

```javascript
// ❌ Tab 2 is hidden but still mounted and re-renders
function TabbedInterface() {
  const [activeTab, setActiveTab] = useState(1);

  return (
    <div>
      <TabButtons active={activeTab} onChange={setActiveTab} />
      {activeTab === 1 ? <BasicInfo /> : <HiddenExpensiveTab />}
    </div>
  );
}
```

Actually, this one looks correct... Let me revise:

```javascript
// ❌ Tab 2 mounted but invisible—parent state changes still trigger it to re-render
function TabbedInterface() {
  const [activeTab, setActiveTab] = useState(1);
  const [filterText, setFilterText] = useState('');

  return (
    <div>
      <input
        value={filterText}
        onChange={(e) => setFilterText(e.target.value)}
      />
      <TabButtons active={activeTab} onChange={setActiveTab} />
      {/* When filterText changes, both tabs re-render even though only active tab is visible */}
      {activeTab === 1 ? <BasicInfo /> : <ExpensiveGridTab />}
    </div>
  );
}
```

### Solution: Extract Tabs to Separate Components

```javascript
// ✅ Tab state isolated
function TabbedInterface() {
  const [activeTab, setActiveTab] = useState(1);

  return (
    <div>
      <TabButtons active={activeTab} onChange={setActiveTab} />
      {activeTab === 1 ? <BasicInfoPanel /> : <GridPanel />}
    </div>
  );
}

function BasicInfoPanel() {
  const [filterText, setFilterText] = useState('');
  return (
    <input value={filterText} onChange={(e) => setFilterText(e.target.value)} />
  );
}

function GridPanel() {
  return <ExpensiveGrid />;
}
```

**Benefit**: When in BasicInfoPanel, the ExpensiveGrid is unmounted entirely. No re-renders.

---

## Strategy 4: List Virtualization (Rendering Only Visible Items)

When rendering lists with 100+ items, standard React mapping inserts thousands of DOM nodes, which browsers struggle to layout and paint. **Virtualization** renders only the visible subset plus a small buffer for smooth scrolling.

### Without Virtualization: Performance Cliff

```javascript
// ❌ Renders all 10,000 items in DOM even if only 20 visible
function UserList({ users }) {
  return (
    <div style={{ height: '500px', overflow: 'scroll' }}>
      {users.map((user) => (
        <div key={user.id} style={{ height: '40px' }}>
          {user.name}
        </div>
      ))}
    </div>
  );
}

// At 10,000 items: Scroll is choppy, interaction is laggy
```

### With Virtualization: Constant Performance

```javascript
// ✅ Renders only ~25 items visible at any time
import { FixedSizeList } from 'react-window';

function UserList({ users }) {
  return (
    <FixedSizeList
      height={500}
      itemCount={users.length}
      itemSize={40}
      width="100%"
    >
      {({ index, style }) => <div style={style}>{users[index].name}</div>}
    </FixedSizeList>
  );
}

// At 10,000 items: Smooth 60fps scrolling
```

**Concept**: Only items in the viewport are rendered. As the user scrolls, old items unmount and new ones mount. DOM node count stays constant (~25 items) regardless of list size.

**Libraries**:

- `react-window`: Lightweight, for uniform item heights
- `react-virtualized`: More features, variable heights

---

## Real-World Production Case Study

**Problem**: CRM application displayed a tabbed profile page. Toggling a checkbox on the "Basic Info" tab suffered 180ms of lag.

**Root Cause**: The "Transactions" tab contained a virtualized grid of 1,200 rows. Even though it was hidden visually, the conditional rendering wasn't truly unmounting it.

**Initial Investigation**:

```javascript
function ProfilePage() {
  const [activeTab, setActiveTab] = useState('info');
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div>
      <BasicInfoPanel
        confirmDelete={confirmDelete}
        setConfirmDelete={setConfirmDelete}
      />
      {activeTab === 'transactions' && <TransactionsGrid />}
    </div>
  );
}
```

**Problem Code**: Despite the conditional, state lived at the page level. When `confirmDelete` changed, the entire ProfilePage re-rendered.

**Solution**:

```javascript
function ProfilePage() {
  const [activeTab, setActiveTab] = useState('info');

  return (
    <div>
      <TabButtons active={activeTab} onChange={setActiveTab} />
      {activeTab === 'info' && <BasicInfoPanel />}
      {activeTab === 'transactions' && <TransactionsGrid />}
    </div>
  );
}

function BasicInfoPanel() {
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <form>
      <input
        type="checkbox"
        value={confirmDelete}
        onChange={(e) => setConfirmDelete(e.target.checked)}
      />
    </form>
  );
}
```

**Result**: Checkbox interaction dropped from 180ms to 2.1ms. Smooth user experience.

---

## Optimization Checklist

**Before Memoizing**:

- ✅ Is the state at the lowest component that uses it?
- ✅ Are expensive children passed as `children` prop to isolate them?
- ✅ Are hidden components truly unmounted with conditionals?
- ✅ For large lists, is virtualization implemented?

**Then Apply Memoization If Needed**:

- ✅ Wrap expensive components in `React.memo`
- ✅ Memoize parent props with `useMemo` and `useCallback`
- ✅ Profile with DevTools to verify improvements

---

## Related Reading

- [Performance Fundamentals](./basics.md)
- [Memoization Patterns](./memoization.md)
- [Virtual DOM & Reconciliation](../fundamentals/virtual-dom-reconciliation.md)
- [State Management Architecture](../state-management/basics.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react/performance.react-optimization.md)
