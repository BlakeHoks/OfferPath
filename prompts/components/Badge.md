# Task: Create Badge component

Create the following files for the OfferPath project:
- `apps/web/src/shared/ui/Badge/Badge.tsx`
- `apps/web/src/shared/ui/Badge/Badge.module.css`

## Rules
- Named export only — NO `export default`
- CSS Modules only — NO inline styles
- No `any` types
- Use `clsx` for class names
- Use CSS variables — never hardcode colors/sizes
- `prefers-reduced-motion` block at the bottom of `.module.css`
- CSS section comments: `/* ─── Section ─── */`

## Props interface
```ts
import { type ReactNode } from 'react'

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

interface BadgeProps {
  variant?: BadgeVariant   // default 'neutral'
  size?: 'sm' | 'md'       // default 'md'
  dot?: boolean            // show colored leading dot
  children: ReactNode
  className?: string
}
```

## Implementation
- Renders as `<span>`
- Pill shape: `border-radius: 999px`
- `dot`: small `<span aria-hidden="true">` circle with `background: currentColor`
- No interactive states needed

## Variant CSS
```css
.success { color: var(--status-success); background: rgba(34, 197, 94, 0.12); }
.warning { color: var(--status-warning); background: rgba(245, 158, 11, 0.12); }
.danger  { color: var(--status-danger);  background: rgba(239, 68, 68, 0.12); }
.info    { color: var(--status-info);    background: rgba(59, 130, 246, 0.12); }
.neutral { color: var(--text-muted);     background: var(--surface); }
```

## Size CSS
```css
.sm { padding: 2px var(--space-2); font-size: var(--text-xs); }
.md { padding: var(--space-1) var(--space-3); font-size: var(--text-xs); font-weight: 500; }
```

## Dot CSS
```css
.dotEl { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; }
```

## CSS variables available
--surface, --surface-hover, --border, --border-glass, --text-primary, --text-muted,
--accent, --status-success, --status-warning, --status-danger, --status-info,
--font-base, --text-xs through --text-4xl, --space-1 through --space-16,
--radius-sm/md/lg, --ease, --duration

After creating the files run: `cd apps/web && npx tsc --noEmit`
