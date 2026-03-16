# Task: Create Spinner component

Create the following files for the OfferPath project:
- `apps/web/src/shared/ui/Spinner/Spinner.tsx`
- `apps/web/src/shared/ui/Spinner/Spinner.module.css`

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
interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'  // 16px / 24px / 32px, default 'md'
  className?: string
  label?: string              // sr-only text, default 'Загрузка...'
}
```

## Implementation
- Root element: `<span role="status" aria-label={label}`>
- Inner spinning ring: `<span aria-hidden="true">` — border technique
- Border color: `var(--border-glass)`, border-top-color: `var(--accent)`
- Animation: `spin 0.6s linear infinite`
- `prefers-reduced-motion`: `animation: none; opacity: 0.6`

## CSS sizes
```css
.sm { width: 16px; height: 16px; border-width: 2px; }
.md { width: 24px; height: 24px; border-width: 2px; }
.lg { width: 32px; height: 32px; border-width: 3px; }
```

## CSS variables available
--surface, --surface-hover, --border, --border-glass, --text-primary, --text-muted,
--accent, --accent-glow, --font-base, --text-xs through --text-4xl,
--space-1 through --space-16, --radius-sm/md/lg, --ease, --duration

After creating the files run: `cd apps/web && npx tsc --noEmit`
