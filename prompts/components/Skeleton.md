# Task: Create Skeleton component

Create the following files for the OfferPath project:
- `apps/web/src/shared/ui/Skeleton/Skeleton.tsx`
- `apps/web/src/shared/ui/Skeleton/Skeleton.module.css`

## Rules
- Named export only — NO `export default`
- CSS Modules only — NO inline styles (exception: CSS custom properties)
- No `any` types
- Use `clsx` for class names
- Use CSS variables — never hardcode colors/sizes
- `prefers-reduced-motion` block at the bottom of `.module.css`
- CSS section comments: `/* ─── Section ─── */`

## Props interface
```ts
interface SkeletonProps {
  width?: string | number    // CSS value or px number, default '100%'
  height?: string | number   // CSS value or px number, default '1em'
  borderRadius?: string      // CSS value, default undefined (uses CSS default)
  className?: string
  count?: number             // render N stacked skeletons, default 1
}
```

## Implementation
- Dynamic width/height via CSS custom properties (only acceptable inline style use):
  ```tsx
  const w = typeof width === 'number' ? `${width}px` : (width ?? '100%')
  const h = typeof height === 'number' ? `${height}px` : (height ?? '1em')
  const style = { '--sk-w': w, '--sk-h': h, ...(borderRadius ? { '--sk-r': borderRadius } : {}) } as React.CSSProperties
  ```
- Single skeleton: `<span aria-hidden="true" className={clsx(styles.skeleton, className)} style={style} />`
- When `count > 1`: wrap in `<div className={styles.stack}>` containing N skeleton spans (each with same style)
- Root: `aria-hidden="true"` — purely decorative

## CSS
```css
.skeleton {
  display: block;
  background: var(--surface);
  background-image: linear-gradient(
    90deg,
    var(--surface) 25%,
    var(--surface-hover) 50%,
    var(--surface) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
  border-radius: var(--sk-r, var(--radius-sm));
  width: var(--sk-w, 100%);
  height: var(--sk-h, 1em);
}

.stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .skeleton { animation: none; }
}
```

## CSS variables available
--surface, --surface-hover, --space-2, --radius-sm

After creating the files run: `cd apps/web && npx tsc --noEmit`
