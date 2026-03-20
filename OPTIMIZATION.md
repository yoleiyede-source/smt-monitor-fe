# Production Optimization Guide

This document outlines performance optimizations and best practices for SMT Monitor in production.

## Build Optimizations

### Code Splitting
The app uses React lazy loading for route-based code splitting, which is already implemented through the component architecture.

### Asset Optimization
- Images are loaded via Unsplash CDN with optimized parameters
- SVG assets are imported directly for minimal overhead
- Figma assets use the virtual `figma:asset` scheme for efficient loading

### Tree Shaking
Vite automatically performs tree shaking to remove unused code. Ensure you:
- Use named imports instead of default imports when possible
- Avoid importing entire libraries (`import _ from 'lodash'` ❌ vs `import { debounce } from 'lodash'` ✅)

## Performance Tips

### 1. Lazy Loading Routes

To further optimize, consider implementing lazy loading:

```tsx
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('./components/Dashboard'));
const AgencyDashboard = lazy(() => import('./components/AgencyDashboard'));

// In your render:
<Suspense fallback={<LoadingSpinner />}>
  <Dashboard />
</Suspense>
```

### 2. Image Optimization

- Use WebP format when possible
- Implement responsive images with `srcset`
- Add loading="lazy" to images below the fold
- Consider using placeholder images

### 3. Bundle Size Analysis

Analyze your bundle:

```bash
# Install the plugin
pnpm add -D rollup-plugin-visualizer

# Add to vite.config.ts
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    visualizer({ open: true })
  ]
});
```

### 4. Caching Strategy

Configure caching headers on your hosting provider:

```
# For Netlify (_headers file)
/*
  Cache-Control: public, max-age=0, must-revalidate

/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

### 5. Compression

Enable compression on your server:
- Gzip: Good compression, widely supported
- Brotli: Better compression, modern browsers

Most hosting providers enable this automatically.

## Runtime Optimizations

### 1. Memoization

Use React.memo for expensive components:

```tsx
import { memo } from 'react';

const ExpensiveComponent = memo(function ExpensiveComponent({ data }) {
  // ...
});
```

### 2. useMemo & useCallback

Optimize re-renders:

```tsx
const expensiveValue = useMemo(() => computeExpensiveValue(data), [data]);
const handleClick = useCallback(() => { /* ... */ }, [dependencies]);
```

### 3. Virtual Scrolling

For large lists (e.g., many monitoring services), consider:
- react-window
- react-virtualized

### 4. Debounce & Throttle

For search inputs and scroll handlers:

```tsx
import { debounce } from 'lodash';

const debouncedSearch = useMemo(
  () => debounce((value) => performSearch(value), 300),
  []
);
```

## Monitoring

### 1. Core Web Vitals

Monitor these metrics:
- **LCP (Largest Contentful Paint)**: < 2.5s
- **FID (First Input Delay)**: < 100ms
- **CLS (Cumulative Layout Shift)**: < 0.1

### 2. Performance Monitoring Tools

- Lighthouse (built into Chrome DevTools)
- WebPageTest
- Google PageSpeed Insights
- Real User Monitoring (RUM) tools

### 3. Error Tracking

Consider integrating:
- Sentry
- LogRocket
- Rollbar

## SEO Optimizations

### 1. Meta Tags

Already implemented in index.html:
```html
<title>SMT Monitor - Media Monitoring & Social Listening</title>
<meta name="description" content="..." />
```

### 2. Open Graph Tags (Optional)

Add to index.html:
```html
<meta property="og:title" content="SMT Monitor" />
<meta property="og:description" content="..." />
<meta property="og:image" content="https://yoursite.com/og-image.jpg" />
<meta property="og:url" content="https://yoursite.com" />
```

### 3. Structured Data

Consider adding JSON-LD for rich snippets:
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "SMT Monitor",
  "description": "..."
}
</script>
```

## Accessibility

### 1. Semantic HTML
- Use proper heading hierarchy (h1 → h2 → h3)
- Add ARIA labels where needed
- Ensure keyboard navigation works

### 2. Color Contrast
The current design uses:
- Background: #0a1628 (WCAG AA compliant with light text)
- Primary text: #e2e8f0 (high contrast)
- Accent: #0cd4aa (ensure sufficient contrast)

### 3. Focus States
All interactive elements have visible focus states for keyboard navigation.

## Security

### 1. Content Security Policy

Add to your server config:
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https: blob:; font-src 'self' https://fonts.gstatic.com;
```

### 2. Headers

Recommended security headers:
```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=()
```

## Checklist

Before deploying:

- [ ] Run production build locally and test
- [ ] Check bundle size (< 500KB gzipped is ideal)
- [ ] Verify all images load correctly
- [ ] Test on multiple browsers
- [ ] Test on mobile devices
- [ ] Run Lighthouse audit (aim for 90+ scores)
- [ ] Check console for errors
- [ ] Verify all links work
- [ ] Test form submissions
- [ ] Check responsive breakpoints
- [ ] Validate HTML/CSS
- [ ] Test loading states
- [ ] Verify error handling

## Continuous Improvement

1. Monitor analytics and user feedback
2. Regularly update dependencies
3. Keep an eye on bundle size
4. A/B test performance improvements
5. Stay updated with React and Vite best practices

## Resources

- [Vite Production Build Guide](https://vitejs.dev/guide/build.html)
- [React Performance Optimization](https://react.dev/learn/render-and-commit)
- [Web.dev Performance](https://web.dev/performance/)
- [Tailwind CSS Production Optimization](https://tailwindcss.com/docs/optimizing-for-production)

---

Remember: **Measure first, optimize second.** Use browser DevTools and Lighthouse to identify actual bottlenecks before optimizing.
