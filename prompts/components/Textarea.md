# Task: Create Textarea component

Create the following files for the OfferPath project:
- `apps/web/src/shared/ui/Textarea/Textarea.tsx`
- `apps/web/src/shared/ui/Textarea/Textarea.module.css`

## Rules
- Named export only — NO `export default`
- CSS Modules only — NO inline styles
- No `any` types
- Use `clsx` for class names
- Use CSS variables — never hardcode colors/sizes
- `prefers-reduced-motion` block at the bottom of `.module.css`
- CSS section comments: `/* ─── Section ─── */`

## Reference
Read `apps/web/src/shared/ui/Input/Input.tsx` and `Input.module.css` first — Textarea follows the same pattern exactly.

## Props interface
```ts
import { type TextareaHTMLAttributes } from 'react'

interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string
  error?: string
  hint?: string
  required?: boolean
  resize?: 'none' | 'vertical' | 'both'  // default 'vertical'
}
```

## Implementation
- Use `useId()` for id/aria linkages
- Same wrapper/label/error/hint structure as Input
- `aria-invalid={!!error}`, `aria-describedby` linking to error and hint
- `role="alert"` on error `<p>`
- Required: `<span aria-hidden="true">*</span>` in label with danger color
- Glassmorphism wrapper (same `.inputWrapper` as Input):
  ```css
  background: var(--surface);
  border: 1px solid var(--border-glass);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: var(--radius-sm);
  ```
- `focus-within`: `border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-glow)`
- Error state on wrapper: `border-color: var(--status-danger)`
- Textarea element: no border, no outline, transparent background, full width
- `resize` prop → CSS `resize` property on textarea
- `min-height: 88px`
- Autofill override (same as Input):
  ```css
  textarea:-webkit-autofill { -webkit-box-shadow: 0 0 0 100px var(--bg-elevated) inset; -webkit-text-fill-color: var(--text-primary); }
  ```

## CSS variables available
--bg-elevated, --surface, --surface-hover, --border, --border-glass,
--text-primary, --text-muted, --accent, --accent-glow,
--status-danger, --font-base, --text-xs through --text-xl,
--space-1 through --space-16, --radius-sm/md/lg, --ease, --duration

After creating the files run: `cd apps/web && npx tsc --noEmit`
