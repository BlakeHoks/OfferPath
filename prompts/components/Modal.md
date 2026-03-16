# Task: Create Modal component

Create the following files for the OfferPath project:
- `apps/web/src/shared/ui/Modal/Modal.tsx`
- `apps/web/src/shared/ui/Modal/Modal.module.css`

## Rules
- Named export only — NO `export default`
- CSS Modules only — NO inline styles
- No `any` types
- Use `clsx` for class names
- Use CSS variables — never hardcode colors/sizes
- Lucide React for icons (`X`)
- `prefers-reduced-motion` block at the bottom of `.module.css`
- CSS section comments: `/* ─── Section ─── */`

## Props interface
```ts
import { type ReactNode } from 'react'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  size?: 'sm' | 'md' | 'lg'      // default 'md' → 480 / 600 / 800px max-width
  closeOnOverlayClick?: boolean   // default true
  footer?: ReactNode
}
```

## Implementation

### Render
- If `!isOpen` return `null`
- Use `ReactDOM.createPortal(content, document.body)`

### Focus trap
- `useRef<HTMLDivElement>` on the panel
- `useEffect` when `isOpen`: move focus to panel with `panelRef.current?.focus()`
- `onKeyDown` on panel: intercept Tab to cycle within focusable elements
  ```ts
  const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  ```

### Keyboard & scroll
- `useEffect` for Escape key: `document.addEventListener('keydown', onKeyDown)`
- `useEffect` for scroll lock: `document.body.style.overflow = 'hidden'` on open, restore on cleanup

### Overlay click
- Overlay `onClick`: if `closeOnOverlayClick && e.target === e.currentTarget` → call `onClose`

### Accessibility
- Panel: `role="dialog" aria-modal="true" aria-labelledby={titleId}` + optional `aria-describedby={descId}`
- `useId()` for `titleId`, `descId`
- Title: `<h2 id={titleId}>` — always h2 inside dialog
- Close button: `aria-label="Закрыть диалог"`
- Panel: `tabIndex={-1}` to allow programmatic focus

### Structure
```tsx
ReactDOM.createPortal(
  <div className={styles.overlay} onClick={handleOverlayClick}>
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      tabIndex={-1}
      className={clsx(styles.panel, styles[size])}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.header}>
        <div>
          <h2 id={titleId} className={styles.title}>{title}</h2>
          {description && <p id={descId} className={styles.descriptionText}>{description}</p>}
        </div>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Закрыть диалог">
          <X size={18} />
        </button>
      </div>
      <div className={styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  </div>,
  document.body
)
```

## CSS
```css
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(2, 2, 3, 0.75);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9000;
  padding: var(--space-4);
  animation: fadeIn var(--duration) var(--ease);
}

.panel {
  background: var(--bg-elevated);
  border: 1px solid var(--border-glass);
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - var(--space-8));
  overflow: hidden;
  animation: scaleIn var(--duration) var(--ease);
  width: 100%;
  outline: none;
}

.sm { max-width: 480px; }
.md { max-width: 600px; }
.lg { max-width: 800px; }

.header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-6);
  border-bottom: 1px solid var(--border);
}

.title {
  font-size: var(--text-xl);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.descriptionText {
  font-size: var(--text-sm);
  color: var(--text-muted);
  margin: var(--space-1) 0 0;
}

.closeBtn {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  color: var(--text-muted);
  transition: color var(--duration) var(--ease), background var(--duration) var(--ease);
}

.closeBtn:hover { color: var(--text-primary); background: var(--surface-hover); }
.closeBtn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

.body {
  padding: var(--space-6);
  overflow-y: auto;
  flex: 1;
}

.footer {
  padding: var(--space-4) var(--space-6);
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
}

@keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
@keyframes fadeIn  { from { opacity: 0; } to { opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
  .overlay, .panel { animation: none; }
}
```

After creating the files run: `cd apps/web && npx tsc --noEmit`
