# Task: Create EmptyState component

Create the following files for the OfferPath project:
- `apps/web/src/shared/ui/EmptyState/EmptyState.tsx`
- `apps/web/src/shared/ui/EmptyState/EmptyState.module.css`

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

interface EmptyStateProps {
  icon?: ReactNode        // lucide-react icon passed by caller, e.g. <Inbox size={28} />
  title: string
  description?: string
  action?: ReactNode      // typically a <Button> passed by caller
  className?: string
}
```

## Implementation
- Structure (flex column, centered):
  ```tsx
  <div className={clsx(styles.root, className)}>
    {icon && (
      <div className={styles.iconWrapper} aria-hidden="true">
        {icon}
      </div>
    )}
    <p className={styles.title}>{title}</p>
    {description && <p className={styles.description}>{description}</p>}
    {action && <div className={styles.action}>{action}</div>}
  </div>
  ```
- Use `<p>` for title, NOT `<h*>` (heading level is context-dependent for callers)
- Icon wrapper: 64px circle, glassmorphism

## CSS
```css
.root {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: var(--space-12) var(--space-6);
  gap: var(--space-4);
}

.iconWrapper {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--surface);
  border: 1px solid var(--border-glass);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
}

.title {
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.description {
  font-size: var(--text-sm);
  color: var(--text-muted);
  max-width: 320px;
  line-height: 1.6;
  margin: 0;
}

.action {
  margin-top: var(--space-2);
}
```

## CSS variables available
--surface, --border-glass, --text-primary, --text-muted, --font-base,
--text-xs through --text-2xl, --space-1 through --space-16, --radius-sm/md/lg

After creating the files run: `cd apps/web && npx tsc --noEmit`
