# Task: Create Card component

Create the following files for the OfferPath project:
- `apps/web/src/shared/ui/Card/Card.tsx`
- `apps/web/src/shared/ui/Card/Card.module.css`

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

interface CardProps {
  children: ReactNode
  className?: string
  padding?: 'none' | 'sm' | 'md' | 'lg'  // default 'md'
  hoverable?: boolean
  as?: React.ElementType                   // default 'div'
}
```

## Implementation
- Polymorphic: `const Tag = as ?? 'div'; return <Tag className={...} {...props}>`
- Glassmorphism recipe:
  ```css
  background: var(--surface);
  border: 1px solid var(--border-glass);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: var(--radius-md);
  ```
- `hoverable`: on `:hover` → `transform: translateY(-2px)` + `border-color: rgba(255,255,255,0.2)`
- Transition: `transform var(--duration) var(--ease), border-color var(--duration) var(--ease)`

## Padding CSS
```css
.paddingNone { padding: 0; }
.paddingSm   { padding: var(--space-4); }
.paddingMd   { padding: var(--space-6); }
.paddingLg   { padding: var(--space-8); }
```

## CSS variables available
--bg-deep, --bg-base, --bg-elevated, --surface, --surface-hover,
--border, --border-glass, --text-primary, --text-muted, --accent, --accent-glow,
--space-1 through --space-16, --radius-sm/md/lg, --ease, --duration

After creating the files run: `cd apps/web && npx tsc --noEmit`
