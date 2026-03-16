# Task: Create Checkbox component

Create the following files for the OfferPath project:
- `apps/web/src/shared/ui/Checkbox/Checkbox.tsx`
- `apps/web/src/shared/ui/Checkbox/Checkbox.module.css`

## Rules
- Named export only — NO `export default`
- CSS Modules only — NO inline styles
- No `any` types
- Use `clsx` for class names
- Use CSS variables — never hardcode colors/sizes
- Lucide React for icons
- `prefers-reduced-motion` block at the bottom of `.module.css`
- CSS section comments: `/* ─── Section ─── */`

## Props interface
```ts
import { type InputHTMLAttributes } from 'react'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type' | 'size'> {
  label: string
  description?: string
  error?: string
  required?: boolean
  indeterminate?: boolean
}
```

## Implementation
- `useId()` for id linkage
- `useRef<HTMLInputElement>` for the native input
- `useEffect` to set `ref.current.indeterminate = indeterminate ?? false`
- Structure:
  ```tsx
  <div className={styles.root}>
    <label className={styles.row}>
      <input ref={ref} type="checkbox" id={id} className={styles.nativeInput} ... />
      <span className={styles.box}>
        {checked && !indeterminate && <Check size={12} aria-hidden="true" />}
        {indeterminate && <Minus size={12} aria-hidden="true" />}
      </span>
      <span className={styles.labelText}>{label}</span>
    </label>
    {description && <p id={descId} className={styles.description}>{description}</p>}
    {error && <p id={errorId} role="alert" className={styles.error}>{error}</p>}
  </div>
  ```
- Native input: visually hidden but focusable (NOT display:none):
  ```css
  .nativeInput { position: absolute; width: 1px; height: 1px; opacity: 0; margin: 0; }
  ```
- Focus ring via sibling selector:
  ```css
  .nativeInput:focus-visible ~ .box { outline: 2px solid var(--accent); outline-offset: 2px; }
  ```
  Note: since the box is INSIDE the label (not a sibling), use a wrapper approach OR use `:has()`:
  ```css
  .row:has(.nativeInput:focus-visible) .box { outline: 2px solid var(--accent); outline-offset: 2px; }
  ```
- Checked state (use `checked` prop from `...props`):
  ```css
  .checked .box { background: var(--accent); border-color: var(--accent); }
  ```
  OR detect via JS: pass `checked` to className conditionally.
- Box:
  ```css
  .box { width: 18px; height: 18px; flex-shrink: 0; border: 1.5px solid var(--border-glass); border-radius: 4px; background: var(--surface); display: flex; align-items: center; justify-content: center; transition: background var(--duration) var(--ease), border-color var(--duration) var(--ease); margin-top: 2px; color: #fff; }
  ```
- `aria-describedby` linking description and error ids

## CSS variables available
--surface, --border-glass, --accent, --accent-glow, --text-primary, --text-muted,
--status-danger, --font-base, --text-xs through --text-md,
--space-1 through --space-16, --radius-sm/md/lg, --ease, --duration

After creating the files run: `cd apps/web && npx tsc --noEmit`
