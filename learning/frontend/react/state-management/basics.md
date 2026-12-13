[⬅️ Back to Frontend Engineering](../../README.md)

# React State Management Architecture

State management is the discipline of organizing, storing, and distributing data across a React application. Good architecture keeps state as close to where it's used as possible, prevents unnecessary re-renders, and maintains a clear data flow.

---

## Why It Matters

Improperly architected state is a primary cause of performance degradation and spaghetti code:

- **State Too High**: Placing state in a top-level component causes all descendants to re-render on every update, even if unaffected
- **State Too Low**: Duplicating state in multiple components leads to sync bugs and stale data
- **Wrong Tool**: Using global Context for high-frequency updates (like text input) wastes CPU on unnecessary renders

Proper state placement reduces re-renders by 50-90% without additional optimization.

---

## The State Hierarchy: Where to Place State

### Level 1: Local Component State

**Scope**: Single component, doesn't affect siblings or parent

```javascript
function SearchInput() {
  const [query, setQuery] = useState(''); // Local state
  return <input value={query} onChange={(e) => setQuery(e.target.value)} />;
}
```

**Characteristics**:

- Used by only one component
- Lifecycle: Lives and dies with component
- Best tool: `useState` or `useReducer`
- Example states: form input values, toggle flags, temporary UI state

### Level 2: Lifted (Shared) State

**Scope**: Multiple sibling components that need to stay synchronized

```javascript
function FilterPanel() {
  const [filters, setFilters] = useState({ category: 'all', price: 0 });

  return (
    <div>
      <FilterControls filters={filters} onChange={setFilters} />
      <ProductGrid filters={filters} />
    </div>
  );
}
```

**Decision Process**:

1. Which components actually read this state?
2. Which components write/mutate it?
3. Find their nearest common parent → place state there

### Level 3: Global Application State

**Scope**: Accessed by distant, unrelated components across the entire app

```javascript
function App() {
  const [user, setUser] = useState(null); // Global: auth state needed everywhere
  const [theme, setTheme] = useState('light'); // Global: needed by all components

  return (
    <ThemeContext.Provider value={theme}>
      <UserContext.Provider value={user}>
        <Dashboard />
      </UserContext.Provider>
    </ThemeContext.Provider>
  );
}
```

**Use Cases**:

- User authentication status
- Application theme (dark/light mode)
- Internationalization (i18n) locale
- Feature flags

---

## Modern State Placement Patterns (2026)

### Pattern 1: Server State vs. Client State

React 19 and modern frameworks distinguish between two types of state:

**Server State** (cached on server):

- Database records, API responses
- Managed by: TanStack Query, SWR, Server Components
- Example: User list, product details

**Client State** (exists only in browser):

- UI toggles, form input, theme
- Managed by: `useState`, Context, local store
- Example: Sidebar open/closed, dark mode toggle

```javascript
// Server State: Fetched server-side, cached
export default async function ProductPage() {
  const products = await db.query('SELECT * FROM products'); // Cached by RSC
  return <ProductGrid products={products} />;
}

// Client State: Interactive UI state
('use client');
function ProductGrid({ products }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const filtered = products.filter((p) => p.category === selectedCategory);
  return (
    <div>
      <CategoryFilter value={selectedCategory} onChange={setSelectedCategory} />
      <Grid items={filtered} />
    </div>
  );
}
```

### Pattern 2: State Colocation (Keeping State Local)

**Rule**: Keep state as close to where it's used as possible.

```javascript
// ❌ Anti-Pattern: State lifted too high
function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false); // Used only in Sidebar!
  const [isDarkMode, setIsDarkMode] = useState(false); // Used everywhere

  return (
    <div>
      <Sidebar isOpen={sidebarOpen} onToggle={setSidebarOpen} />
      <MainContent isDarkMode={isDarkMode} />
    </div>
  );
}

// ✅ Correct: Sidebar state lives in Sidebar
function Sidebar() {
  const [isOpen, setIsOpen] = useState(false); // Local to this component
  return (
    <nav className={isOpen ? 'open' : 'closed'}>
      <button onClick={() => setIsOpen(!isOpen)}>Toggle</button>
    </nav>
  );
}

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false); // Global; used everywhere
  return (
    <ThemeContext.Provider value={isDarkMode}>
      <Sidebar />
      <MainContent />
    </ThemeContext.Provider>
  );
}
```

**Benefit**: Sidebar re-renders independently. MainContent doesn't re-render on sidebar toggle.

### Pattern 3: Composition Over Prop Drilling

When state must be shared but prop drilling becomes tedious, use the composition pattern:

```javascript
// ❌ Prop drilling (ugh)
function App() {
  const [user, setUser] = useState(null);
  return (
    <Layout user={user} onLogout={() => setUser(null)}>
      ...
    </Layout>
  );
}
function Layout({ user, onLogout }) {
  return <Header user={user} onLogout={onLogout} />;
}
function Header({ user, onLogout }) {
  return <UserMenu user={user} onLogout={onLogout} />;
}

// ✅ Composition pattern
function App() {
  const [user, setUser] = useState(null);
  return (
    <UserContext.Provider value={{ user, logout: () => setUser(null) }}>
      <Layout>
        <Header />
        <MainContent />
      </Layout>
    </UserContext.Provider>
  );
}
// Now Header and descendants access user via useContext
```

---

## When to Use Global State Managers

Reach for external libraries (Redux, Zustand, Jotai) only when:

- **High-frequency updates**: State changes 10+ times per second (live chat, real-time data)
- **Deep dispatch**: 5+ levels of component nesting need to trigger same action
- **Complex logic**: State updates depend on previous state, multiple sub-states
- **Time-travel debugging**: Need historical state replay (Redux DevTools)
- **Normalized caching**: Client-side caching of server data (Redux for large apps)

**Don't use** for:

- Form inputs (keep local)
- UI toggles (keep local)
- Authentication (use Context or Server Components)
- Simple shared state (use Context)

---

## Real-World Pattern: Progressive State Lifting

```javascript
// Step 1: Start with local state
function TodoItem({ todo }) {
  const [isEditing, setIsEditing] = useState(false);
  return (
    <li>
      {isEditing ? <EditForm /> : <Display />}
      <button onClick={() => setIsEditing(!isEditing)}>Edit</button>
    </li>
  );
}

// Step 2: Multiple siblings need same state → lift to parent
function TodoList() {
  const [todos, setTodos] = useState([]);
  const [editingId, setEditingId] = useState(null);

  return (
    <ul>
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          isEditing={editingId === todo.id}
          onEdit={() => setEditingId(todo.id)}
        />
      ))}
    </ul>
  );
}

// Step 3: Entire app needs todos → move to Server Component
export default async function AppPage() {
  const todos = await db.query('SELECT * FROM todos');
  // Client Component for interactivity
  return <ClientTodoList initialTodos={todos} />;
}
```

---

## Best Practices Checklist

- ✅ Keep state as local as possible (colocation principle)
- ✅ Use Server Components for read-only data fetching
- ✅ Use Client Components + local state for interactivity
- ✅ Use Context for truly global state (auth, theme, i18n)
- ✅ Split Context providers (state context vs. dispatch context) to prevent cascading renders
- ✅ Use TanStack Query or SWR for server state caching
- ✅ Only introduce global state managers when complexity demands it
- ❌ Avoid lifting state too high
- ❌ Avoid passing deeply-nested props (use composition instead)
- ❌ Avoid mixing server state and client state management

---

## Related Reading

- [React Fundamentals](../basics.md)
- [React Hooks Mechanics](../hooks/basics.md)
- [React Context API](./context-api.md)
- [External State Managers](./external-state-managers.md)
- [Performance Optimization](../performance/basics.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react/state-management.basics.md)
