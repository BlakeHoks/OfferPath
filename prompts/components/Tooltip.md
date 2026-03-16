# Task: Create Tooltip component

Create the following files for the OfferPath project:
- `apps/web/src/shared/ui/Tooltip/Tooltip.tsx`
- `apps/web/src/shared/ui/Tooltip/Tooltip.module.css`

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
import { type ReactElement } from 'react'

type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right'

interface TooltipProps {
  content: string
  placement?: TooltipPlacement  // default 'top'
  delay?: number                 // ms before show, default 400
  children: ReactElement
}
```

## Implementation
- `useId()` for `tooltipId`
- `useState<boolean>(false)` for `isVisible`
- `useRef<ReturnType<typeof setTimeout> | null>(null)` for delay timer
- Wrap children in `<span className={styles.trigger}>` — do NOT mutate children with cloneElement
- On trigger: `onMouseEnter`/`onFocus` → start timer → `setIsVisible(true)`
- On hide: `onMouseLeave`/`onBlur` → clear timer → `setIsVisible(false)`
- Trigger span gets `aria-describedby={tooltipId}`
- Tooltip div: `role="tooltip" id={tooltipId}` — always in DOM, visibility via CSS opacity/pointer-events

## Structure
```tsx
<span
  className={styles.trigger}
  onMouseEnter={handleShow}
  onMouseLeave={handleHide}
  onFocus={handleShow}
  onBlur={handleHide}
  aria-describedby={tooltipId}
>
  {children}
  <div
    id={tooltipId}
    role="tooltip"
    className={clsx(styles.content, styles[placement], isVisible && styles.visible)}
  >
    {content}
  </div>
</span>
```

## CSS
```css
.trigger {
  position: relative;
  display: inline-flex;
}

.content {
  position: absolute;
  z-index: 1000;
  padding: var(--space-2) var(--space-3);
  background: var(--bg-elevated);
  border: 1px solid var(--border-glass);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  color: var(--text-primary);
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity var(--duration) var(--ease);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  line-height: 1.4;
}

.visible { opacity: 1; }

/* Placements */
.top    { bottom: calc(100% + var(--space-2)); left: 50%; transform: translateX(-50%); }
.bottom { top: calc(100% + var(--space-2));    left: 50%; transform: translateX(-50%); }
.left   { right: calc(100% + var(--space-2));  top: 50%;  transform: translateY(-50%); }
.right  { left: calc(100% + var(--space-2));   top: 50%;  transform: translateY(-50%); }

@media (prefers-reduced-motion: reduce) {
  .content { transition: none; }
}
```

## CSS variables available
--bg-elevated, --border-glass, --text-primary, --text-muted, --accent,
--font-base, --text-xs through --text-md,
--space-1 through --space-16, --radius-sm/md/lg, --ease, --duration

After creating the files run: `cd apps/web && npx tsc --noEmit`
