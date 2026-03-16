# Task: Create Select component

Create the following files for the OfferPath project:
- `apps/web/src/shared/ui/Select/Select.tsx`
- `apps/web/src/shared/ui/Select/Select.module.css`

## Rules
- Named export only — NO `export default`
- CSS Modules only — NO inline styles
- No `any` types
- Use `clsx` for class names
- Use CSS variables — never hardcode colors/sizes
- Lucide React for icons (`ChevronDown`)
- `prefers-reduced-motion` block at the bottom of `.module.css`
- CSS section comments: `/* ─── Section ─── */`

## Reference
Read `apps/web/src/shared/ui/Input/Input.tsx` — same label/error/hint/useId pattern.

## Props interface
```ts
import { type SelectHTMLAttributes } from 'react'

interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  label: string
  options: SelectOption[]
  error?: string
  hint?: string
  required?: boolean
  placeholder?: string
}
```

## Implementation
- `useId()` for id/aria linkages
- Same wrapper/label/error/hint structure as Input
- `aria-invalid={!!error}`, `aria-describedby`, `role="alert"` on error
- `placeholder` → first `<option value="" disabled>` rendered before mapped options
- Native `<select>` with `appearance: none`
- `ChevronDown` from lucide-react, absolutely positioned on the right, `pointer-events: none`, `aria-hidden="true"`
- Focus ring directly on `<select>`:
  ```css
  .select:focus-visible { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-glow); outline: none; }
  ```
- Error state: `.select.hasError { border-color: var(--status-danger); }`
- Glassmorphism on select:
  ```css
  .select { width: 100%; height: 44px; padding: 0 var(--space-10) 0 var(--space-4); background: var(--surface); border: 1px solid var(--border-glass); border-radius: var(--radius-sm); color: var(--text-primary); font-family: var(--font-base); font-size: var(--text-md); appearance: none; cursor: pointer; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
  ```
- Option dark theme:
  ```css
  .select option { background-color: var(--bg-elevated); color: var(--text-primary); }
  ```
- Disabled state: `opacity: 0.45; cursor: not-allowed`
- Chevron wrapper:
  ```css
  .chevron { position: absolute; right: var(--space-3); top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; display: flex; align-items: center; }
  ```

## CSS variables available
--bg-elevated, --surface, --border, --border-glass, --text-primary, --text-muted,
--accent, --accent-glow, --status-danger, --font-base,
--text-xs through --text-xl, --space-1 through --space-16,
--radius-sm/md/lg, --ease, --duration

After creating the files run: `cd apps/web && npx tsc --noEmit`
