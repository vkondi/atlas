[⬅️ Back to Frontend Engineering](../../README.md)

# Code Splitting: Dynamic Loading & Lazy Components

Code splitting breaks a monolithic JavaScript bundle into smaller chunks loaded on-demand. This reduces initial page load time by deferring code for routes, features, and libraries not immediately needed.

---

## Why It Matters

As applications grow, so does bundle size. A 5MB JavaScript file delays **Time to Interactive (TTI)** by 5+ seconds on slow networks. Users see a blank screen while the browser downloads, parses, and executes everything before rendering. Code splitting shifts from "load everything" to "load what's needed now, fetch the rest on-demand".

**Impact**:

- Initial bundle: 2MB → 500KB (4x faster initial load)
- Route chunks: 300-500KB each (lazy-loaded on navigation)
- Library chunks: Loaded on first use (export PDF, charts, etc.)

---

## Strategy 1: Dynamic Imports (ES Modules)

The JavaScript standard `import()` function loads modules at runtime, returning a Promise.

```javascript
// Static import: Bundled upfront
import { formatCurrency } from './utils';

// Dynamic import: Split into separate chunk, loaded on use
button.addEventListener('click', async () => {
  try {
    const { formatCurrency } = await import('./utils');
    console.log(formatCurrency(100)); // Output: $100.00
  } catch (err) {
    console.error('Failed to load utils chunk', err);
  }
});
```

**Use Cases**:

- Heavy libraries (PDF export, charting, data processing)
- Features hidden behind user interactions (modals, accordions)
- Admin-only functionality

---

## Strategy 2: React.lazy & Suspense

React's `React.lazy` wraps dynamic component imports, paired with `<Suspense>` for loading UI.

```javascript
import { lazy, Suspense } from 'react';

// Lazy-loaded component (split into separate chunk)
const AdminPanel = lazy(() => import('./AdminPanel'));
const Analytics = lazy(() => import('./Analytics'));

function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>
      {/* Loading state while chunk downloads */}
      <Suspense fallback={<div>Loading admin panel...</div>}>
        <AdminPanel />
      </Suspense>

      <Suspense fallback={<div>Loading analytics...</div>}>
        <Analytics />
      </Suspense>
    </div>
  );
}
```

**Key Points**:

- Chunk downloads only when component mounts
- While downloading, `fallback` JSX is rendered
- After chunk loads, component renders normally
- Errors throw into nearest Error Boundary

---

## Strategy 3: Route-Level Splitting

The highest-impact pattern. Split by route so each page is a separate chunk.

```javascript
import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

const Home = lazy(() => import('./pages/Home'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Settings = lazy(() => import('./pages/Settings'));

function App() {
  return (
    <Router>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Suspense>
    </Router>
  );
}
```

**Benefits**:

- Initial load: Only Home chunk (300-500KB)
- Dashboard chunk loads when user navigates to `/dashboard`
- Each route independent of others

---

## Strategy 4: Library & Feature Splitting

Defer loading heavy libraries until needed.

```javascript
function ExportButton() {
  const handleExportPDF = async () => {
    try {
      // Load PDF library only when user clicks export
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      doc.text('Report', 10, 10);
      doc.save('report.pdf');
    } catch (err) {
      console.error('Failed to export', err);
    }
  };

  return <button onClick={handleExportPDF}>Export as PDF</button>;
}
```

**Common Use Cases**:

- PDF/CSV export libraries (file-saver, xlsx)
- Chart libraries (chart.js, d3)
- Rich text editors
- Code editors

---

## Production Patterns: Error Handling & Preloading

### Error Boundary for Chunk Failures

Network errors during chunk load should be handled gracefully:

```javascript
class ChunkErrorBoundary extends React.Component {
  state = { hasError: false, retry: 0 };

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Chunk load failed:', error);
    // Send to error tracking service
    reportErrorToService(error);
  }

  handleRetry = () => {
    // Force re-mount by incrementing key
    this.setState((state) => ({ retry: state.retry + 1, hasError: false }));
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <p>Failed to load this section. Please check your connection.</p>
          <button onClick={this.handleRetry}>Retry</button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Usage
<ChunkErrorBoundary>
  <Suspense fallback={<Spinner />}>
    <HeavyComponent />
  </Suspense>
</ChunkErrorBoundary>;
```

### Preloading on Hover/Focus

Preemptively load chunks before user interaction:

```javascript
const AdminPanel = lazy(() => import('./AdminPanel'));

function AdminLink() {
  const handleMouseEnter = () => {
    // Preload chunk on hover (won't re-import if already loaded)
    import('./AdminPanel');
  };

  return (
    <Link to="/admin" onMouseEnter={handleMouseEnter}>
      Admin Panel
    </Link>
  );
}
```

---

## Measuring Impact

Use browser DevTools to verify code splitting effectiveness:

1. **Network Tab**: Check chunk sizes and load times
2. **Performance Tab**: Measure Time to Interactive (TTI)
3. **Lighthouse**: Run audit to identify optimization opportunities

**Before Code Splitting**:

- Main bundle: 2.5MB
- Initial load: 8s on 3G
- TTI: 12s

**After Code Splitting**:

- Main bundle: 500KB
- Initial load: 1.5s on 3G
- TTI: 3s

---

## Best Practices

- ✅ Split by routes as first priority
- ✅ Lazy-load modals, tabs, hidden sections
- ✅ Lazy-load heavy libraries (PDF, charts, editors)
- ✅ Wrap lazy components in Error Boundaries
- ✅ Provide meaningful loading fallbacks
- ✅ Preload chunks on user hover/focus
- ✅ Monitor chunk load failures in production
- ❌ Don't lazy-load critical above-fold content
- ❌ Don't create too many tiny chunks (overhead)
- ❌ Don't forget to handle errors

---

## Related Reading

- [Performance Fundamentals](./basics.md)
- [Component Optimization](./react-optimization.md)
- [Memoization Patterns](./memoization.md)

Waiting for a chunk to download _after_ clicking a link can feel sluggish. We can preload the chunk when the user hovers over the navigation link, achieving zero latency upon click.

```jsx
const link = document.querySelector('#settings-link');

const preloadSettings = () => {
  // Pre-fetch settings code into browser cache
  import('./routes/Settings');
};

link.addEventListener('mouseenter', preloadSettings, { once: true });
```

---

## Real-World Production Learnings

In a legacy analytics platform, the initial entry bundle reached a massive **3.8MB**, causing the application to take 7.2 seconds to display a loading screen on mobile grids.

We audit-mapped the bundle and discovered that the PDF invoice generation library (`pdfmake`) and the rich-text comments editor (`quill`) were bundled directly into the main entry bundle, even though less than 5% of users generated invoices or edited text.

We implemented three refactoring changes:

1. Converted all sub-routes to lazy components using `React.lazy`.
2. Extracted the rich-text editor into an interactive load gate: the editor module only starts downloading when the user actually focuses the simple input comment box.
3. Extracted `pdfmake` to a dynamic dynamic import inside the action handler.

These optimizations successfully reduced the main bundle size from **3.8MB to 290KB**. Time to Interactive (TTI) plummeted from 7.2 seconds to 1.3 seconds, resolving long-standing user complaints about load lag.

---

## Related Reading

- [React Performance Fundamentals](./basics.md)
- [Component Optimization](./react-optimization.md)
- [Next.js Routing & Bundling](../../meta-frameworks/nextjs/routing-app-router.md)

---

![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.learning.frontend.react/performance.code-splitting.md)
