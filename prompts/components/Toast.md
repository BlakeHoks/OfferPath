# Task: Create Toast notification system

Create the following files for the OfferPath project:
- `apps/web/src/shared/ui/Toast/toastStore.ts`
- `apps/web/src/shared/ui/Toast/useToast.ts`
- `apps/web/src/shared/ui/Toast/Toast.tsx`
- `apps/web/src/shared/ui/Toast/ToastProvider.tsx`
- `apps/web/src/shared/ui/Toast/Toast.module.css`

Also update `apps/web/src/app/App.tsx` to include `<ToastProvider />`.

## Rules
- Named exports only — NO `export default`
- CSS Modules only — NO inline styles
- No `any` types
- Use `clsx` for class names
- Use CSS variables — never hardcode colors/sizes
- Lucide React for icons
- `prefers-reduced-motion` block at the bottom of `.module.css`
- CSS section comments: `/* ─── Section ─── */`

## toastStore.ts (Zustand store)
```ts
import { create } from 'zustand'

type ToastVariant = 'success' | 'error' | 'warning' | 'info'

interface ToastItem {
  id: string
  variant: ToastVariant
  title: string
  description?: string
  duration?: number  // ms, default 4000; 0 = persistent
}

interface ToastStore {
  toasts: ToastItem[]
  push: (toast: Omit<ToastItem, 'id'>) => void
  dismiss: (id: string) => void
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  push: (toast) => set((state) => ({
    toasts: [...state.toasts, { ...toast, id: crypto.randomUUID() }],
  })),
  dismiss: (id) => set((state) => ({
    toasts: state.toasts.filter((t) => t.id !== id),
  })),
}))
```

## useToast.ts
```ts
import { useToastStore } from './toastStore'

export const useToast = () => {
  const { push, dismiss } = useToastStore()
  return {
    success: (title: string, description?: string) => push({ variant: 'success', title, description }),
    error:   (title: string, description?: string) => push({ variant: 'error',   title, description }),
    warning: (title: string, description?: string) => push({ variant: 'warning', title, description }),
    info:    (title: string, description?: string) => push({ variant: 'info',    title, description }),
    dismiss,
  }
}
```

## Toast.tsx (single toast item)
Props:
```ts
interface ToastProps {
  id: string
  variant: 'success' | 'error' | 'warning' | 'info'
  title: string
  description?: string
  duration?: number
  onDismiss: (id: string) => void
}
```

- Lucide icons per variant: `CheckCircle2` (success), `XCircle` (error), `AlertTriangle` (warning), `Info` (info)
- `role="alert"` for error, `role="status"` for others
- `useEffect` to auto-dismiss: `setTimeout(() => onDismiss(id), duration ?? 4000)` — skip if `duration === 0`
- Local `isExiting` state for exit animation: set to true when close button clicked, then `setTimeout(() => onDismiss(id), 200)` after animation
- Close button: `<button aria-label="Закрыть">` with `X` icon from lucide-react

## ToastProvider.tsx
- Reads toasts from `useToastStore`
- Renders via `ReactDOM.createPortal` into `document.body`
- Portal container: `<div className={styles.container} role="region" aria-label="Уведомления">`
- Maps toasts → `<Toast>` components with `key={toast.id}`

## Toast.module.css
```css
.container {
  position: fixed;
  bottom: var(--space-6);
  right: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  z-index: 9999;
  pointer-events: none;
}

.toast {
  pointer-events: all;
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--bg-elevated);
  border: 1px solid var(--border-glass);
  border-radius: var(--radius-md);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  min-width: 300px;
  max-width: 420px;
  animation: slideIn var(--duration) var(--ease) forwards;
}

.exiting { animation: slideOut var(--duration) var(--ease) forwards; }

.success { border-left: 3px solid var(--status-success); }
.error   { border-left: 3px solid var(--status-danger); }
.warning { border-left: 3px solid var(--status-warning); }
.info    { border-left: 3px solid var(--status-info); }

.icon { flex-shrink: 0; margin-top: 1px; }
.iconSuccess { color: var(--status-success); }
.iconError   { color: var(--status-danger); }
.iconWarning { color: var(--status-warning); }
.iconInfo    { color: var(--status-info); }

.content { flex: 1; min-width: 0; }
.title { font-size: var(--text-sm); font-weight: 600; color: var(--text-primary); }
.description { font-size: var(--text-sm); color: var(--text-muted); margin-top: var(--space-1); }

.closeBtn {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-muted);
  border-radius: var(--radius-sm);
  transition: color var(--duration) var(--ease);
}
.closeBtn:hover { color: var(--text-primary); }
.closeBtn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

@keyframes slideIn { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: translateX(0); } }
@keyframes slideOut { from { opacity: 1; transform: translateX(0); } to { opacity: 0; transform: translateX(16px); } }

@media (prefers-reduced-motion: reduce) {
  .toast, .exiting { animation: none; }
}
```

## App.tsx update
Add `<ToastProvider />` inside the providers in `apps/web/src/app/App.tsx`. Read the file first, then add the import and component.

After creating all files run: `cd apps/web && npx tsc --noEmit`
